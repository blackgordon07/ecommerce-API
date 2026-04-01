const express = require('express')
const productRouter = express.Router()
const { getProducts, addProduct, getProductById, updateProduct, removeProduct } = require('../controllers/product.controller')
const {  authAdmin,authenticateToken } = require('../middlewares/auth')
const { addProductValidation } = require('../middlewares/validation')


productRouter.get('/', authenticateToken,getProducts)
productRouter.get('/:id', authenticateToken,getProductById)
productRouter.post('/add',authenticateToken,authAdmin,addProductValidation, addProduct)
productRouter.put('/:id',authenticateToken,authAdmin,addProductValidation ,updateProduct)
productRouter.delete('/:id',authenticateToken,authAdmin, removeProduct)

module.exports= productRouter