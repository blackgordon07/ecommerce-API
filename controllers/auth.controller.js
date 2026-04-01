const User = require('../models/User')
const jwt = require('jsonwebtoken')
const RefreshToken = require('../models/RefreshToken')
const {formatResponse} = require('../utils/response')


function generateAccessToken(user){
    return jwt.sign(
        { id: user._id, isAdmin: user.isAdmin },
        process.env.SECRET_KEY,
        { expiresIn: '15m' }
    )
}

function generateRefreshToken(user){
    return jwt.sign({
        id: user._id, 
        isAdmin: user.isAdmin
    }, process.env.REFRESH_KEY, {expiresIn: '7d'})
}

//Register new user
async function signUp(req,res) {
    try {
        const {username, email,password} = req.body

        const formattedEmail = email.trim().toLowerCase()

        //create new user
        const user = await User.create({
            username,
            email: formattedEmail,
            password
        })

const userResponse = {
    _id: user._id,
    username: user.username,
    email: user.email,
    isAdmin: user.isAdmin
}
        res.status(201).json(
            formatResponse(true, userResponse, 'User registered successfully')
        )
    }   catch (error) {
        res.status(500).json(formatResponse(false,null, 'Server error'))
    }
}

//Register new Admin
async function signUpAdmin(req,res) {
    try {
        const {username, email,password} = req.body

        const formattedEmail = email.trim().toLowerCase()

        //create new admin
        const admin = await User.create({
            username,
            email: formattedEmail,
            password,
            isAdmin: true
        })

        const adminResponse = {
            _id: admin._id,
            username: admin.username,
            email: admin.email,
            isAdmin: true
        }

        res.status(201).json(
            formatResponse(true, adminResponse, 'Admin created successfully')
        )

    } catch (error) {
        res.status(500).json(formatResponse(false,null, 'Server error'))
    }
}

async function loginUser(req, res) {
    try {
        const { email, password } = req.body;

        const formattedEmail = email.trim().toLowerCase();
        const user = await User.findOne({ email: formattedEmail });

        if (!user) {
            return res.status(401).json(
                formatResponse(false, null, 'Invalid credentials')
            );
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json(
                formatResponse(false, null, 'Invalid credentials')
            );
        }

        const accessToken = generateAccessToken(user);
        const refreshTokenValue = generateRefreshToken(user);   // Correct variable

        // Save refresh token to database
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

        await RefreshToken.create({
            token: refreshTokenValue,
            user: user._id,
            expiresAt
        });

        return res.status(200).json(
            formatResponse(true, {
                accessToken,
                refreshToken: refreshTokenValue,        // ← Fixed here
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    isAdmin: user.isAdmin
                }
            }, 'Login successful')
        );

    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json(
            formatResponse(false, null, 'Server error during login')
        );
    }
}

async function refreshToken(req, res) {
    try {
        // Accept both "refreshToken" and "token" for flexibility
        const token = req.body.refreshToken || req.body.token;

        if (!token) {
            return res.status(401).json(
                formatResponse(false, null, 'Refresh token is required')
            );
        }

        // Check if token exists in database
        const refreshTokenDoc = await RefreshToken.findOne({ token });

        if (!refreshTokenDoc) {
            return res.status(403).json(
                formatResponse(false, null, 'Invalid refresh token')
            );
        }

        jwt.verify(token, process.env.REFRESH_KEY, async (err, payload) => {
            if (err) {
                await RefreshToken.deleteOne({ token });
                return res.status(403).json(
                    formatResponse(false, null, 'Invalid or expired refresh token')
                );
            }

            const user = await User.findById(payload.id);

            if (!user) {
                return res.status(403).json(
                    formatResponse(false, null, 'User not found')
                );
            }

            const newAccessToken = generateAccessToken(user);

            return res.status(200).json(
                formatResponse(true, { accessToken: newAccessToken }, 'Token refreshed successfully')
            );
        });

    } catch (error) {
        console.error("Token refresh error:", error);
        return res.status(500).json(
            formatResponse(false, null, 'Server error during token refresh')
        );
    }
}

module.exports = {
    signUp,
    signUpAdmin,
    loginUser,
    refreshToken
}