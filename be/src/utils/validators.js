import { body } from "express-validator";

const registerValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email address")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "Password must contain at least one uppercase letter, one lowercase letter, and one number",
    ),
];

const loginValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email address")
    .normalizeEmail(),

  body("password").notEmpty().withMessage("Password is required"),
];

const profileUpdateValidation = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),

  body("bio")
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage("Bio must be under 300 characters"),

  body("avatar")
    .optional()
    .trim()
    .isURL()
    .withMessage("Avatar must be a valid URL"),
];

const noteValidation = [
  body("title")
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ max: 200 })
    .withMessage("Title must be under 200 characters"),

  body("content")
    .optional()
    .isLength({ max: 5000 })
    .withMessage("Content must be under 5000 characters"),

  body("category")
    .optional()
    .isIn(["PERSONAL", "WORK", "IDEA", "OTHER"])
    .withMessage("Invalid category"),

  body("isPinned")
    .optional()
    .isBoolean()
    .withMessage("isPinned must be a boolean"),

  body("tags").optional().isArray().withMessage("Tags must be an array"),
];

const noteUpdateValidation = [
  body("title")
    .optional()
    .notEmpty()
    .withMessage("Title cannot be empty")
    .isLength({ max: 200 })
    .withMessage("Title must be under 200 characters"),

  body("content")
    .optional({ nullable: true })
    .isLength({ max: 5000 })
    .withMessage("Content must be under 5000 characters"),

  body("category")
    .optional()
    .isIn(["PERSONAL", "WORK", "IDEA", "OTHER"])
    .withMessage("Invalid category"),

  body("isPinned")
    .optional()
    .isBoolean()
    .withMessage("isPinned must be a boolean"),

  body("tags").optional().isArray().withMessage("Tags must be an array"),
];

export {
  loginValidation,
  noteUpdateValidation,
  noteValidation,
  profileUpdateValidation,
  registerValidation,
};
