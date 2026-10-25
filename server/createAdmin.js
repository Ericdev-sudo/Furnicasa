require('dotenv').config()

const mongoose = require('mongoose')
const dns = require('dns')

dns.setServers(['8.8.8.8', '1.1.1.1'])

const Admin = require('./models/Admin')

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)

    console.log('Connected to MongoDB')

    const existingAdmin = await Admin.findOne({
      email: 'admin@furnicasa.com',
    })

    if (existingAdmin) {
      console.log('Admin already exists')
      process.exit(0)
    }

    const admin = await Admin.create({
      name: 'FurniCasa Admin',
      email: 'admin@furnicasa.com',
      password: 'FurniCasaAdmin2026',
    })

    console.log('Admin created successfully')
    console.log('Email:', admin.email)

    process.exit(0)
  } catch (error) {
    console.error('Failed to create admin:', error.message)
    process.exit(1)
  }
}

createAdmin()