const express = require('express')
const orderRouter = express.Router()
const{ getUserOrders, getAllOrders, checkout,webhook }= require('../controllers/order.controller')
const { authenticateToken, authAdmin } = require('../middlewares/auth')


orderRouter.post('/checkout', authenticateToken,checkout)
orderRouter.get('/my-orders', authenticateToken,getUserOrders)
orderRouter.get('/', authenticateToken,authAdmin,getAllOrders)
orderRouter.post('/webhook', (req,res)=>{
    res.status(200).send('Webhook route - handled in server.js')
})


module.exports = orderRouter