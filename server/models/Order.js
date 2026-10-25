const mongoose = require('mongoose')

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      default: '',
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    _id: false,
  }
)

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    customerEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    customerPhone: {
      type: String,
      required: true,
      trim: true,
    },

    items: {
      type: [orderItemSchema],
      required: true,
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    deliveryFee: {
      type: Number,
      default: 0,
      min: 0,
    },

    total: {
      type: Number,
      required: true,
      min: 0,
    },

    deliveryAddress: {
      fullName: {
        type: String,
        required: true,
      },

      phone: {
        type: String,
        required: true,
      },

      county: {
        type: String,
        required: true,
      },

      town: {
        type: String,
        required: true,
      },

      address: {
        type: String,
        required: true,
      },

      additionalInformation: {
        type: String,
        default: '',
      },
    },

    paymentMethod: {
      type: String,
      enum: ['mpesa'],
      default: 'mpesa',
    },

    paymentStatus: {
      type: String,
      enum: [
        'pending',
        'processing',
        'paid',
        'failed',
      ],
      default: 'pending',
    },

    orderStatus: {
      type: String,
      enum: [
        'pending',
        'processing',
        'shipped',
        'delivered',
        'cancelled',
      ],
      default: 'pending',
    },

    mpesa: {
      merchantRequestID: {
        type: String,
        default: '',
      },

      checkoutRequestID: {
        type: String,
        default: '',
      },

      receiptNumber: {
        type: String,
        default: '',
      },

      transactionDate: {
        type: String,
        default: '',
      },

      phoneNumber: {
        type: String,
        default: '',
      },
    },
  },
  {
    timestamps: true,
  }
)

module.exports = mongoose.model('Order', orderSchema)