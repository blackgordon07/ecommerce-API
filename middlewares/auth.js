const jwt = require('jsonwebtoken')
const User = require('../models/User')

async function authenticateToken(req,res,next) {
    try {
        const authHeader = req.headers['authorization']

        if(!authHeader) return res.status(401).json({message:'Unauthorized user'})

            const token = authHeader && authHeader.split(' ')[1]

            if(!token) return res.status(401).json({message: 'Token missing'})
           const decoded = jwt.verify(token, process.env.SECRET_KEY)
            req.user = decoded
            next()
    
    } catch (error) {
        res.status(403).json({message: error.message}) 
    }
}

async function authAdmin(req,res, next){
    try {
        if(!req.user.isAdmin) return res.status(403).json({message: "Access Denied, only admin can make such request"})
            next()
    } catch(error){
            res.status(401).json({message: error.message}) 
    }
}

module.exports = {
    authenticateToken, 
    authAdmin,
  }