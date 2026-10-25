const axios = require('axios')

const MPESA_ENV =
  process.env.MPESA_ENV || 'sandbox'

const BASE_URL =
  MPESA_ENV === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke'

/*
  Generate M-Pesa OAuth access token
*/
const getAccessToken = async () => {
  try {
    const auth = Buffer.from(
      `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
    ).toString('base64')

    const response = await axios.get(
      `${BASE_URL}/oauth/v1/generate?grant_type=client_credentials`,
      {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      }
    )

    return response.data.access_token
  }  catch (error) {
  console.error(
    'M-Pesa OAuth error:',
    error.response?.status
  )

  console.error(
    'M-Pesa OAuth response:',
    error.response?.data
  )

  console.error(
    'M-Pesa OAuth message:',
    error.message
  )

  throw new Error(
    error.response?.data?.error_description ||
    error.response?.data?.errorMessage ||
    'Unable to authenticate with M-Pesa'
  )
}
}
/*
  Format Kenyan phone number
*/
const formatPhoneNumber = (phone) => {
  if (!phone) {
    throw new Error('M-Pesa phone number is required')
  }

  let formatted = String(phone)
    .trim()
    .replace(/\s+/g, '')
    .replace(/-/g, '')

  if (formatted.startsWith('+254')) {
    formatted = formatted.substring(1)
  }

  if (formatted.startsWith('07')) {
    formatted =
      '254' + formatted.substring(1)
  }

  if (formatted.startsWith('01')) {
    formatted =
      '254' + formatted.substring(1)
  }

  if (!/^2547\d{8}$/.test(formatted) &&
      !/^2541\d{8}$/.test(formatted)) {
    throw new Error(
      'Invalid Kenyan M-Pesa phone number'
    )
  }

  return formatted
}

/*
  Generate Daraja timestamp
  using Nairobi timezone
*/
const getTimestamp = () => {
  const now = new Date()

  const parts = new Intl.DateTimeFormat(
    'en-GB',
    {
      timeZone: 'Africa/Nairobi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }
  ).formatToParts(now)

  const values = {}

  for (const part of parts) {
    if (part.type !== 'literal') {
      values[part.type] = part.value
    }
  }

  return (
    values.year +
    values.month +
    values.day +
    values.hour +
    values.minute +
    values.second
  )
}

/*
  Generate M-Pesa password
*/
const generatePassword = (timestamp) => {
  return Buffer.from(
    `${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`
  ).toString('base64')
}

/*
  Initiate STK Push
*/
const initiateSTKPush = async ({
  phoneNumber,
  amount,
  orderNumber,
}) => {
  try {
    const accessToken =
      await getAccessToken()

    const timestamp = getTimestamp()

    const password =
      generatePassword(timestamp)

    const phone =
      formatPhoneNumber(phoneNumber)

    const response = await axios.post(
      `${BASE_URL}/mpesa/stkpush/v1/processrequest`,
      {
        BusinessShortCode:
          process.env.MPESA_SHORTCODE,

        Password: password,

        Timestamp: timestamp,

        TransactionType:
          'CustomerPayBillOnline',

        Amount: Math.round(Number(amount)),

        PartyA: phone,

        PartyB:
          process.env.MPESA_SHORTCODE,

        PhoneNumber: phone,

        CallBackURL:
          process.env.MPESA_CALLBACK_URL,

        AccountReference:
          orderNumber,

        TransactionDesc:
          `FurniCasa order ${orderNumber}`,
      },
      {
        headers: {
          Authorization:
            `Bearer ${accessToken}`,

          'Content-Type':
            'application/json',
        },
      }
    )

    console.log(
      'M-Pesa STK Push response:',
      response.data
    )

    return {
      success: true,
      data: response.data,
      phoneNumber: phone,
    }
  } catch (error) {
    console.error(
      'M-Pesa STK Push error:',
      error.response?.data ||
        error.message
    )

    return {
      success: false,
      message:
        error.response?.data?.errorMessage ||
        error.message ||
        'Failed to initiate M-Pesa payment',
    }
  }
}

module.exports = {
  getAccessToken,
  formatPhoneNumber,
  initiateSTKPush,
}