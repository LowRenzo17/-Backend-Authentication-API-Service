import express from "express";
const userRouter = express.Router();
import { changePassword, forgotPasswordCodeVerification, sendForgotPasswordCode, sendVerificationCode, signin, signout, signup, verificationCode } from "../controllers/userController.js";
import { identifier } from "../middleware/identification.js";

userRouter.post("/signup", signup)
userRouter.post("/signin", signin)
userRouter.post("/signout", signout)
userRouter.patch("/sendverificationcode", sendVerificationCode)
userRouter.patch("/verificationcode", verificationCode)
userRouter.patch("/changepassword", identifier, changePassword)
userRouter.patch("/forgetpasswordcode", sendForgotPasswordCode)
userRouter.patch("/forgetpasswordverification", forgotPasswordCodeVerification)



export default userRouter;