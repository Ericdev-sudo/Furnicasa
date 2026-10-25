const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const dns = require('dns')

require('dotenv').config()

const productRoutes = require('./routes/productRoutes')
const authRoutes = require('./routes/authRoutes')
const orderRoutes = require('./routes/orderRoutes')
const mpesaRoutes = require('./routes/mpesaRoutes')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

app.use('/api/products', productRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/mpesa', mpesaRoutes)

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'FurniCasa backend is running',
  })
})

// Use public DNS servers for MongoDB SRV resolution
dns.setServers(['8.8.8.8', '1.1.1.1'])

mongoose
  .connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
  })
  .then(() => {
    console.log('MongoDB connected successfully')

    app.listen(PORT, () => {
      console.log(`FurniCasa server running on http://localhost:${PORT}`)
    })
  })
  .catch((error) => {
    console.error('MongoDB connection failed:')
    console.error(error.message)
  })