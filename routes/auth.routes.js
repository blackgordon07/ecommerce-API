const express = require('express')
const { signUp, signUpAdmin, loginUser, refreshToken } = require('../controllers/auth.controller')
const authRouter = express.Router()
const { signupValidation, loginValidation } = require('../middlewares/validation')


authRouter.post('/signup', signupValidation,signUp)
authRouter.post('/signup/admin', signupValidation,signUpAdmin)
authRouter.post('/login', loginValidation,loginUser)
authRouter.post('/token', refreshToken)

module.exports= authRouter