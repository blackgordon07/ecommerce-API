const { body, param, validationResult } = require('express-validator')

//Helper to check validation results
const validate = (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array().map(err => ({ field: err.param, message: err.msg }))
        })
        }
    next()
}

//auth validation 
const signupValidation = [
    body('username')
    .trim()
    .isLength({ min: 3, max: 30 }).withMessage('Username must be at least 3-30characters long')
    .isAlphanumeric().withMessage('Username must contain only letters and numbers'),

    body('email')
    .trim()
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),

    body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
    .matches(/\d/).withMessage('Password must contain at least one number'),

    validate
]

const loginValidation = [
    body('email')
    .trim()
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),

    body('password')
    .notEmpty().withMessage('Password is required'),

    validate
]

//cart validation
const addToCartValidation = [
    body('productId')
    .isMongoId().withMessage('Invalid product ID'),

    body('quantity')
    .optional()
    .isInt({ min: 1 }).withMessage('Quantity must be at least 1'),

    validate
]   

//product validation(for admin)
const addProductValidation = [  
    body('name')
    .trim()
    .isLength({ min: 3 }).withMessage('Product name must be at least 3 characters long'),
    body('price')
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('category').isMongoId().withMessage('Invalid category ID'),
    validate
]   

module.exports = {
    signupValidation,
    loginValidation,
    addToCartValidation,
    addProductValidation
}   