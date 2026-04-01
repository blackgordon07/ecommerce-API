const express = require('express')
const categoryRouter = express.Router()
const { addCategory, getCategories } = require('../controllers/category.controller')
const { authAdmin, authenticateToken } = require('../middlewares/auth')

categoryRouter.post('/add',authenticateToken,authAdmin,addCategory)
categoryRouter.get('/',authenticateToken, getCategories)

module.exports = categoryRouter