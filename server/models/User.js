const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
  },
  {
    timestamps: true,
  }
)

// ======================================================
// HASH PASSWORD BEFORE SAVING
// ======================================================

userSchema.pre('save', async function () {
  // If password has not changed, don't hash it again
  if (!this.isModified('password')) {
    return
  }

  // Generate salt
  const salt = await bcrypt.genSalt(10)

  // Hash password
  this.password = await bcrypt.hash(this.password, salt)
})

// ======================================================
// COMPARE PASSWORD
// ======================================================

userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password)
}

// ======================================================
// USER MODEL
// ======================================================

module.exports = mongoose.model('User', userSchema)