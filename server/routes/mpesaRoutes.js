const express = require('express')
const router = express.Router()

const Order = require('../models/Order')

router.post('/callback', async (req, res) => {
  try {
    console.log('========== M-PESA CALLBACK ==========')
    console.log(JSON.stringify(req.body, null, 2))

    const stkCallback = req.body?.Body?.stkCallback

    if (!stkCallback) {
      console.error('Invalid M-Pesa callback')

      return res.json({
        ResultCode: 0,
        ResultDesc: 'Accepted',
      })
    }

    const {
      MerchantRequestID,
      CheckoutRequestID,
      ResultCode,
      ResultDesc,
    } = stkCallback

    const order = await Order.findOne({
      'mpesa.checkoutRequestID': CheckoutRequestID,
    })

    if (!order) {
      console.error(
        'Order not found for CheckoutRequestID:',
        CheckoutRequestID
      )

      return res.json({
        ResultCode: 0,
        ResultDesc: 'Accepted',
      })
    }

    if (Number(ResultCode) === 0) {
      const metadata =
        stkCallback.CallbackMetadata?.Item || []

      const getMetadata = (name) => {
        const item = metadata.find(
          (entry) => entry.Name === name
        )

        return item?.Value ?? ''
      }

      const amount = getMetadata('Amount')
      const receiptNumber =
        getMetadata('MpesaReceiptNumber')
      const transactionDate =
        getMetadata('TransactionDate')
      const phoneNumber =
        getMetadata('PhoneNumber')

      order.paymentStatus = 'paid'

      order.mpesa.merchantRequestID =
        MerchantRequestID || ''

      order.mpesa.checkoutRequestID =
        CheckoutRequestID || ''

      order.mpesa.receiptNumber =
        receiptNumber
          ? String(receiptNumber)
          : ''

      order.mpesa.transactionDate =
        transactionDate
          ? String(transactionDate)
          : ''

      order.mpesa.phoneNumber =
        phoneNumber
          ? String(phoneNumber)
          : ''

      await order.save()

      console.log(
        `M-Pesa payment successful for ${order.orderNumber}`
      )

      console.log(`Receipt: ${receiptNumber}`)
      console.log(`Amount: ${amount}`)
    } else {
      order.paymentStatus = 'failed'

      order.mpesa.merchantRequestID =
        MerchantRequestID || ''

      order.mpesa.checkoutRequestID =
        CheckoutRequestID || ''

      await order.save()

      console.log(
        `M-Pesa payment failed for ${order.orderNumber}`
      )

      console.log(`Reason: ${ResultDesc}`)
    }

    return res.json({
      ResultCode: 0,
      ResultDesc: 'Accepted',
    })
  } catch (error) {
    console.error(
      'M-Pesa callback error:',
      error
    )

    return res.json({
      ResultCode: 0,
      ResultDesc: 'Accepted',
    })
  }
})

module.exports = router