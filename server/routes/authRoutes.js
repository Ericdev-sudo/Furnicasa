const express = require('express')
const jwt = require('jsonwebtoken')

const Admin = require('../models/Admin')
const User = require('../models/User')

const router = express.Router()

// ======================================================
// ADMIN LOGIN
// ======================================================

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      })
    }

    const admin = await Admin.findOne({
      email: email.toLowerCase().trim(),
    })

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    const passwordCorrect = await admin.comparePassword(password)

    if (!passwordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    const token = jwt.sign(
      {
        id: admin._id,
        email: admin.email,
        role: 'admin',
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '1d',
      }
    )

    return res.json({
      success: true,
      message: 'Admin login successful',
      token,
      userType: 'admin',
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    })
  } catch (error) {
    console.error('Admin login error:', error)

    return res.status(500).json({
      success: false,
      message: 'Login failed',
    })
  }
})

// ======================================================
// CUSTOMER REGISTRATION
// ======================================================

router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body

    // Validate required fields
    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, phone and password are required',
      })
    }

    // Validate password
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      })
    }

    const normalizedEmail = email.toLowerCase().trim()

    // Check if customer already exists
    const existingUser = await User.findOne({
      email: normalizedEmail,
    })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      })
    }

    // Create customer
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password,
    })

    // Generate JWT
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: 'customer',
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '7d',
      }
    )

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      userType: 'customer',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    })
  } catch (error) {
    console.error('Registration error:', error)

    // Handle duplicate email race condition
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Registration failed',
    })
  }
})

// ======================================================
// CUSTOMER LOGIN
// ======================================================

router.post('/customer-login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      })
    }

    const normalizedEmail = email.toLowerCase().trim()

    const user = await User.findOne({
      email: normalizedEmail,
    })

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    const passwordCorrect = await user.comparePassword(password)

    if (!passwordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: 'customer',
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '7d',
      }
    )

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      userType: 'customer',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    })
  } catch (error) {
    console.error('Customer login error:', error)

    return res.status(500).json({
      success: false,
      message: 'Login failed',
    })
  }
})

module.exports = router