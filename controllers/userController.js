import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import {
  acceptCodeSchema,
  acceptFPCodeSchema,
  changePasswordSchema,
  signinSchema,
  signupSchema,
} from "../middleware/validator.js";
import { hmacProcess } from "../utils/hashing.js";
import transport from "../middleware/sendMail.js";

export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const { error, value } = signupSchema.validate({ name, email, password });
    if (error) {
      return res
        .status(401)
        .json({ success: false, message: error.details[0].message });
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(404)
        .json({ success: false, message: "User already exists" });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    await User.create({ name, email, password: hashedPassword });

    res
      .status(201)
      .json({ success: true, message: "Account created successfully" });
  } catch (error) {
    return res.status(504).json({ error, message: "Server error" });
  }
};

export const signin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const { error, value } = signinSchema.validate({ email, password });
    if (error) {
      return res
        .status(404)
        .json({ success: false, message: error.details[0].message });
    }
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res
        .status(404)
        .json({ success: false, message: "Invalid Password/Email" });
    }
    // generateToken(user._id, res)
    const token = jwt.sign(
      { userId: user._id, email: user.email, verified: user.verified },
      process.env.JWT_SECRET,
      { expiresIn: "8h" },
    );
    res.cookie("Authorization", `Bearer ${token}`, {
      expires: new Date(Date.now() + 8 * 3600000),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      samesite: "strict",
    });

    res
      .status(200)
      .json({ success: true, token, message: "Signin Successfully" });
  } catch (error) {
    res.status(504).json({ message: "Server error" });
  }
};

export const signout = async (req, res) => {
  try {
    res
      .clearCookie("Authorization")
      .status(200)
      .json({ success: true, message: "Signout successfully" });
  } catch (error) {
    res.status(504).json({ message: "Server error" });
  }
};

export const sendVerificationCode = async (req, res) => {
  const { email } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    if (existingUser.verified) {
      return res
        .status(400)
        .json({ success: false, message: "You already verified!" });
    }
    const codeValue = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');

    let info = await transport.sendMail({
      from: process.env.EMAIL_ADDRESS,
      to: existingUser.email,
      subject: "Your Verification Code",
      html: `<p style="font-size:32px; letter-spacing:8px; font-weight:bold;">${codeValue}</p><p>This code expires in 5 minutes.</p>`
    });

    console.log('sendMail info:', info);

    // guard info.accepted
    const accepted = Array.isArray(info.accepted) ? info.accepted : [];
    if (accepted.includes(existingUser.email)) {
      const hashedCodeValue = hmacProcess(codeValue, process.env.HMAC_VERIFICATION_CODE_SECRET);
      existingUser.verificationCode = hashedCodeValue;
      existingUser.verificationCodeValidation = Date.now();
      await existingUser.save();
      return res.status(200).json({ success: true, message: "Code sent!" });
    }

    console.warn('mail not accepted for:', existingUser.email, 'info:', info);
    return res.status(400).json({ success: false, message: "Failed to send the code" });
  } catch (error) {
    console.error('sendVerificationCode error:', error);
    res.status(500).json({ success: false, message: "Code failed to send" });
  }
};
export const verificationCode = async (req, res) => {
  const { email, providedCode } = req.body;
  try {
    const { error } = acceptCodeSchema.validate({ email, providedCode });
    if (error) {
      return res.status(401).json({ success: false, message: error.details[0].message });
    }
    const codeValue = String(providedCode).trim();
    const existingUser = await User.findOne({ email }).select("+verificationCode +verificationCodeValidation");
    if (!existingUser) return res.status(401).json({ success: false, message: "User not found" });

    if (existingUser.verified) return res.status(400).json({ success: false, message: "User already verified" });
    if (!existingUser.verificationCode || !existingUser.verificationCodeValidation) {
      return res.status(400).json({ success: false, message: "Something is missing" });
    }

    if (Date.now() - existingUser.verificationCodeValidation > 5 * 60 * 1000) {
      return res.status(400).json({ success: false, message: "Code has expired!" });
    }

    const hashedCodeValue = hmacProcess(codeValue, process.env.HMAC_VERIFICATION_CODE_SECRET);

    // debug logs to trace failure
    console.log('verification attempt:', { email, providedCode: codeValue, hashedCodeValue, storedHash: existingUser.verificationCode });

    if (hashedCodeValue === existingUser.verificationCode) {
      existingUser.verified = true;
      existingUser.verificationCode = undefined;
      existingUser.verificationCodeValidation = undefined;
      await existingUser.save();
      return res.status(200).json({ success: true, message: "account successfully verified" });
    }

    return res.status(400).json({ success: false, message: "Invalid verification code" });
  } catch (error) {
    console.error('verificationCode error:', error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const changePassword = async (req, res) => {
  const { userId, verified } = req.user || {};
  const { oldPassword, newPassword } = req.body;
  try {
    const { error, value } = changePasswordSchema.validate({
      oldPassword,
      newPassword,
    });
    if (error) {
      return res
        .status(400)
        .json({ success: false, message: error.details[0].message });
    }

    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized" });
    }

    if (!verified) {
      return res
        .status(403)
        .json({ success: false, message: "User is not verified!" });
    }

    if (oldPassword === newPassword) {
      return res
        .status(400)
        .json({ success: false, message: "New password must differ from old password" });
    }

    const existingUser = await User.findOne({ _id: userId }).select(
      "+password",
    );
    if (!existingUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    const isPasswordMatch = await bcrypt.compare(
      oldPassword,
      existingUser.password,
    );
    if (!isPasswordMatch) {
      return res
        .status(400)
        .json({ success: false, message: "Old password does not match" });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    existingUser.password = hashedPassword;
    await existingUser.save();
    return res.status(200).json({ success: true, message: "Password updated" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
export const sendForgotPasswordCode = async (req, res) => {
  const { email } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }

    const codeValue = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
    let info = await transport.sendMail({
      from: process.env.EMAIL_ADDRESS,
      to: existingUser.email,
      subject: "Reset code",
      html: `<h1>${codeValue}</h1>`,
    });

    if (info.accepted[0] === existingUser.email) {
      const hashedCodeValue = hmacProcess(
        codeValue,
        process.env.HMAC_VERIFICATION_CODE_SECRET,
      );
      // store under the names expected by forgotPasswordCodeVerification
      existingUser.forgotPasswordCode = hashedCodeValue;
      existingUser.forgotPasswordCodeValidation = Date.now();
      await existingUser.save();
      return res
        .status(200)
        .json({ success: true, message: "Reset Code Sent!" });
    }
    return res
      .status(400)
      .json({ success: false, message: "Failed to send the code" });
  } catch (error) {
    console.error('sendForgotPasswordCode error:', error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const forgotPasswordCodeVerification = async (req, res) => {
  const { email, providedCode, newPassword } = req.body;
  try {
    const { error } = acceptFPCodeSchema.validate({
      email,
      providedCode,
      newPassword,
    });
    if (error) {
      return res
        .status(400)
        .json({ success: false, message: error.details[0].message });
    }

    const codeValue = String(providedCode).trim();
    const existingUser = await User.findOne({ email }).select(
      "+forgotPasswordCode +forgotPasswordCodeValidation"
    );
    if (!existingUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // ensure correct field names
    if (
      !existingUser.forgotPasswordCode ||
      !existingUser.forgotPasswordCodeValidation
    ) {
      return res
        .status(400)
        .json({ success: false, message: "No reset code found for user" });
    }

    if (Date.now() - existingUser.forgotPasswordCodeValidation > 5 * 60 * 1000) {
      return res
        .status(400)
        .json({ success: false, message: "The provided code has expired" });
    }

    const hashedCodeValue = hmacProcess(
      codeValue,
      process.env.HMAC_VERIFICATION_CODE_SECRET,
    );

    if (hashedCodeValue === existingUser.forgotPasswordCode) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);
      existingUser.password = hashedPassword;
      existingUser.forgotPasswordCode = undefined;
      existingUser.forgotPasswordCodeValidation = Date.now();
      await existingUser.save();
      return res
        .status(200)
        .json({ success: true, message: "Password set successfully" });
    }

    return res
      .status(400)
      .json({ success: false, message: "Invalid reset code" });
  } catch (error) {
    console.error("forgotPasswordCodeVerification error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};










