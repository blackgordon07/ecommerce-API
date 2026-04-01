const express = require('express')
const cartRouter = express.Router()
const { addToCart, getCart, removeFromCart } = require('../controllers/cart.controller')
const { authenticateToken } = require('../middlewares/auth')
const { addToCartValidation } = require('../middlewares/validation')

cartRouter.post('/add',authenticateToken, addToCartValidation,addToCart)
cartRouter.get('/', authenticateToken,getCart)
cartRouter.delete('/:id',authenticateToken, removeFromCart)

module.exports = cartRouter