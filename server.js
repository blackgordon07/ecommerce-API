require('dotenv').config()

const express = require ('express')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')

const app = express()
const PORT = process.env.PORT || 8000

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
const connectMongoose = require('./config/db.js')
const { webhook } = require('./controllers/order.controller.js')
const { globalErrorHandler } = require('./utils/errorHandler.js') 

//import routes
const authRouter = require('./routes/auth.routes.js')
const productRouter = require('./routes/product.routes')
const categoryRouter = require('./routes/category.routes')
const cartRouter = require('./routes/cart.routes')
const orderRouter = require('./routes/order.routes')


//middleware
app.use(helmet({
  contentSecurityPolicy: false,   // Not needed for pure API
  crossOriginEmbedderPolicy: false
}))

app.use(cors({
   origin: "*" 
   //[
    
  //     'http://localhost:8000',     // React/Vite default
  //     'http://localhost:5173',     // Vite common port
  //     'https://your-frontend-domain.com'   // add production URL later
  // ],
  // credentials: true,
  // methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  // allowedHeaders: ['Content-Type', 'Authorization']
}))

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
       max: 100,                   // limit each IP to 100 requests per window
      standardHeaders: true,
      legacyHeaders: false,
      message: { success: false, message: 'Too many requests, please try again later.' } 
})

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,                     // Very strict for login/signup
  message: { success: false, message: 'Too many login attempts. Try again in 15 minutes.' },
  skipSuccessfulRequests: true   // Don't count successful logins against limit
})

app.use(generalLimiter)

// Stripe Webhook - RAW BODY REQUIRED
app.post(
  '/api/orders/webhook',
  express.raw({ type: 'application/json' }),
  webhook
)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/success', (req, res) => {
    res.send('Payment successful!')
})

app.get('/cancel', (req, res) => {
    res.send('Payment cancelled')
})

//routes
app.use('/auth', authLimiter,authRouter)
app.use('/products', productRouter )
app.use('/category', categoryRouter)
app.use('/cart', cartRouter)
app.use('/api/orders', orderRouter)

app.use(globalErrorHandler)


connectMongoose().then(() => {
    app.listen(PORT, () => {
      console.log(`SERVER IS RUNNING ON PORT ${PORT}`)
      console.log(`Webhook endpoint: http://localhost:${PORT}/api/orders/webhook`)
    })
  }).catch((err) => {
    console.error('Failed to start server:', err.message)
    process.exit(1) // Exit if DB connection fails
  })
