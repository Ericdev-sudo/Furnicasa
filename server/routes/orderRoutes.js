const express = require('express')
const router = express.Router()
const mongoose = require('mongoose')

const Order = require('../models/Order')
const Product = require('../models/Product')
const customer = require('../models/customer')

const {
  initiateSTKPush,
} = require('../Services/mpesa')

/*
  CREATE ORDER
*/
router.post('/', async (req, res) => {
  try {
    const {
      customer,
      customerName,
      customerEmail,
      customerPhone,
      items,
      deliveryAddress,
      paymentMethod,
      notes,
    } = req.body

    // -----------------------------
    // BASIC VALIDATION
    // -----------------------------

    if (!customer) {
      return res.status(400).json({
        success: false,
        message: 'Customer is required',
      })
    }

    if (!customerName || !customerEmail || !customerPhone) {
      return res.status(400).json({
        success: false,
        message: 'Customer information is incomplete',
      })
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one product',
      })
    }

    if (!deliveryAddress || typeof deliveryAddress !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Delivery address is required',
      })
    }

    if (
      !deliveryAddress.fullName ||
      !deliveryAddress.phone ||
      !deliveryAddress.county ||
      !deliveryAddress.town ||
      !deliveryAddress.address
    ) {
      return res.status(400).json({
        success: false,
        message: 'Complete delivery information is required',
      })
    }

    // -----------------------------
    // GENERATE ORDER NUMBER
    // -----------------------------

    const orderNumber =
      'FC-' +
      Date.now().toString().slice(-8) +
      '-' +
      Math.floor(100 + Math.random() * 900)

    // -----------------------------
    // VERIFY PRODUCTS & STOCK
    // -----------------------------

    let subtotal = 0
    const orderItems = []

    for (const item of items) {
      const product = await Product.findById(item.product)

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.name || item.product}`,
        })
      }

      const quantity = Number(item.quantity)

      if (!quantity || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid quantity for ${product.name}`,
        })
      }

      if (Number(product.stock) < quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} ${product.name} available`,
        })
      }

      // IMPORTANT:
      // Get the price from MongoDB instead of trusting
      // the price sent by the browser.
      const price = Number(product.price)

      const itemSubtotal = price * quantity

      subtotal += itemSubtotal

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image || '',
        price,
        quantity,
        subtotal: itemSubtotal,
      })
    }

    // -----------------------------
    // DELIVERY FEE
    // -----------------------------

    // For now delivery is free.
    // We can add M-Pesa/delivery pricing later.
    const deliveryFee = 0

    const total = subtotal + deliveryFee

    // -----------------------------
    // CREATE ORDER
    // -----------------------------

    const order = await Order.create({
      orderNumber,

      customer,
      customerName,
      customerEmail,
      customerPhone,

      items: orderItems,

      subtotal,
      deliveryFee,
      total,

      deliveryAddress: {
        fullName: deliveryAddress.fullName,
        phone: deliveryAddress.phone,
        county: deliveryAddress.county,
        town: deliveryAddress.town,
        address: deliveryAddress.address,
        additionalInformation:
          deliveryAddress.additionalInformation || notes || '',
      },

      paymentMethod: paymentMethod || 'mpesa',

      paymentStatus: 'pending',

      orderStatus: 'pending',
    })

   // ------------------------------------------------
// INITIATE M-PESA STK PUSH
// ------------------------------------------------

let mpesaResponse = null

if (
  (paymentMethod || 'mpesa') === 'mpesa'
) {
  mpesaResponse =
    await initiateSTKPush({
      phoneNumber:
        deliveryAddress.phone ||
        customerPhone,

      amount: total,

      orderNumber,
    })

  if (!mpesaResponse.success) {
    return res.status(400).json({
      success: false,
      message:
        mpesaResponse.message ||
        'Unable to initiate M-Pesa payment',
    })
  }

  const mpesaData =
    mpesaResponse.data

  order.paymentStatus =
    'processing'

  order.mpesa = {
    merchantRequestID:
      mpesaData.MerchantRequestID || '',

    checkoutRequestID:
      mpesaData.CheckoutRequestID || '',

    receiptNumber: '',

    transactionDate: '',

    phoneNumber:
      mpesaResponse.phoneNumber || '',
  }

  await order.save()
} // -----------------------------
    // REDUCE PRODUCT STOCK
    // -----------------------------

    for (const item of orderItems) {
      await Product.findByIdAndUpdate(
        item.product,
        {
          $inc: {
            stock: -item.quantity,
          },
        }
      )
    }

    // -----------------------------
    // SUCCESS RESPONSE
    // -----------------------------

    res.status(201).json({
  success: true,

  message:
    paymentMethod === 'mpesa'
      ? 'Order created. M-Pesa payment prompt sent to your phone.'
      : 'Order placed successfully',

  order,

  mpesa: mpesaResponse
    ? {
        checkoutRequestID:
          mpesaResponse.data
            ?.CheckoutRequestID || '',

        customerMessage:
          mpesaResponse.data
            ?.CustomerMessage || '',
      }
    : null,
    })
  } catch (error) {
    console.error('Create order error:', error)

    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create order',
    })
  }
})



/*
  GET ALL ORDERS
  Used by admin dashboard.
*/
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      orders,
    })
  } catch (error) {
    console.error('Get orders error:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to load orders',
    })
  }
})


router.get('/customer/:customerId', async (req, res) => {
  try {
    const { customerId } = req.params

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid customer ID',
      })
    }

    const orders = await Order.find({
      customer: customerId,
    }).sort({ createdAt: -1 })

    res.json({
      success: true,
      orders,
    })
  } catch (error) {
    console.error(
      'Get customer orders error:',
      error
    )

    res.status(500).json({
      success: false,
      message: 'Failed to load customer orders',
    })
  }
})
/*
  GET SINGLE ORDER
*/
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone')

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      })
    }

    res.json({
      success: true,
      order,
    })
  } catch (error) {
    console.error('Get order error:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to load order',
    })
  }
})

/*
  UPDATE ORDER STATUS
*/
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body

    const allowedStatuses = [
      'pending',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
    ]

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status',
      })
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        orderStatus: status,
      },
      {
        new: true,
        runValidators: true,
      }
    )

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      })
    }

    res.json({
      success: true,
      message: 'Order status updated',
      order,
    })
  } catch (error) {
    console.error('Update order status error:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to update order status',
    })
  }
})

module.exports = router