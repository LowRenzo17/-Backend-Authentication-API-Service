import Joi from "joi";
export const signupSchema = Joi.object({
  email: Joi.string()
    .min(6)
    .max(60)
    .required()
    .email({
      tlds: { allow: ["com", "net"] },
    }),
  name: Joi.string().min(2).max(50).required(),
  password: Joi.string()
    .required()
    .pattern(new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*d).{8,}$")),
});
export const signinSchema = Joi.object({
  email: Joi.string()
    .min(6)
    .max(60)
    .required()
    .email({
      tlds: { allow: ["com", "net"] },
    }),
  password: Joi.string()
    .required()
    .pattern(new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*d).{8,}$")),
});

export const acceptCodeSchema = Joi.object({
  email: Joi.string().max(60).min(6).required().email({tlds:{allow: ["com", "net"]}}),
  providedCode: Joi.number().required()
});

export const changePasswordSchema = Joi.object({
  newPassword: Joi.string().required().pattern(new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*d).{8,}$")),
  oldPassword: Joi.string().required().pattern(new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*d).{8,}$"))
})
export const acceptFPCodeSchema = Joi.object({
  email: Joi.string().required().min(6).max(60).email({tlds:{allow: ["net", "com"]}}),
  providedCode: Joi.number().required(),
  newPassword: Joi.string().required().pattern(new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*d).{8,}$"))
})
export const createPostSchema = Joi.object({
  title: Joi.string().required().max(60).min(2),
  description: Joi.string().min(3).max(600).required(),
  userId: Joi.string().required()
})