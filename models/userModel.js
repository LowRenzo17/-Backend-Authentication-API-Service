
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        minLength: 2,
        maxLength:100,
        required: true
    },
    email: {
        required: true,
        unique: true,
        trim: true,
        type: String
    },
    password: {
        type: String,
        trim: true,
        selected: false,
        required: [true, "Password is Required"]
    },
    verified: {
        type: Boolean,
        default:false
    },
    verificationCode: {
        type: String,
        select: false
    },
    verificationCodeValidation: {
        type: Number,
        select: false

    },
    forgotPasswordCode : {
        type: String,
        select: false
    },
    forgotPasswordCodeValidation: {
        type: Number,
        select: false
    }
},{
    timestamps: true
})

const User = mongoose.model("User", userSchema);

export default User;