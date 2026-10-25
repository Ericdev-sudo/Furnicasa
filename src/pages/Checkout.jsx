import { useState } from 'react'

const API_URL = 'http://localhost:5000/api'

function Checkout({
  cartItems,
  onClose,
  onOrderSuccess,
}) {
  const [county, setCounty] = useState('')
  const [town, setTown] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const customer = JSON.parse(
    localStorage.getItem('furnicasaCustomer') || 'null'
  )

  const total = cartItems.reduce(
    (sum, item) =>
      sum +
      Number(item.price || 0) * Number(item.quantity || 0),
    0
  )

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    // -----------------------------
    // CUSTOMER VALIDATION
    // -----------------------------

    if (!customer) {
      setError('Please sign in before placing an order.')
      return
    }

    const customerId = customer.id || customer._id

    if (!customerId) {
      setError(
        'Your customer session is invalid. Please sign in again.'
      )
      return
    }

    if (!customer.name || !customer.email || !customer.phone) {
      setError(
        'Your customer information is incomplete. Please sign in again.'
      )
      return
    }

    // -----------------------------
    // CART VALIDATION
    // -----------------------------

    if (!cartItems.length) {
      setError('Your cart is empty.')
      return
    }

    // -----------------------------
    // DELIVERY VALIDATION
    // -----------------------------

    if (!county.trim()) {
      setError('Please enter your county.')
      return
    }

    if (!town.trim()) {
      setError('Please enter your town.')
      return
    }

    if (!address.trim()) {
      setError('Please enter your delivery address.')
      return
    }

    setLoading(true)

    try {
      // -----------------------------
      // PREPARE ORDER ITEMS
      // -----------------------------

      const orderItems = cartItems.map((item) => ({
        product: item._id,
        name: item.name,
        quantity: Number(item.quantity),
      }))

      // -----------------------------
      // SEND ORDER TO BACKEND
      // -----------------------------

      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          customer: customerId,

          customerName: customer.name,
          customerEmail: customer.email,
          customerPhone: customer.phone,

          items: orderItems,

          deliveryAddress: {
            fullName: customer.name,
            phone: customer.phone,
            county: county.trim(),
            town: town.trim(),
            address: address.trim(),
            additionalInformation: notes.trim(),
          },

          paymentMethod: 'mpesa',
        }),
      })

      const data = await response.json()

      // -----------------------------
      // HANDLE BACKEND ERROR
      // -----------------------------

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Failed to place order'
        )
      }

      // -----------------------------
      // SUCCESS
      // -----------------------------

      setSuccess(
        `Order ${data.order.orderNumber} has been placed successfully.`
      )

      if (onOrderSuccess) {
        onOrderSuccess(data.order)
      }
    } catch (err) {
      console.error('Checkout error:', err)

      setError(
        err.message ||
          'Unable to place your order. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/50 px-5 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#f7f5f0] p-7 shadow-2xl sm:p-9">

        {/* CLOSE BUTTON */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-2xl text-gray-600 shadow-sm transition hover:bg-gray-100"
        >
          ×
        </button>

        {/* HEADER */}
        <div className="mb-7 pr-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">
            FurniCasa
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            Checkout
          </h2>

          <p className="mt-2 text-gray-600">
            Enter your delivery details to place your order.
          </p>
        </div>

        {/* CUSTOMER INFORMATION */}
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900">
            Customer Information
          </h3>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Full Name
              </label>

              <input
                type="text"
                value={customer?.name || ''}
                disabled
                className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-700 outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Phone Number
              </label>

              <input
                type="text"
                value={customer?.phone || ''}
                disabled
                className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-700 outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Email
              </label>

              <input
                type="email"
                value={customer?.email || ''}
                disabled
                className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-700 outline-none"
              />
            </div>

          </div>
        </div>

        {/* DELIVERY INFORMATION */}
        <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900">
            Delivery Information
          </h3>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">

            {/* COUNTY */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                County
              </label>

              <input
                type="text"
                value={county}
                onChange={(e) => setCounty(e.target.value)}
                placeholder="e.g. Nairobi"
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-gray-900"
              />
            </div>

            {/* TOWN */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Town
              </label>

              <input
                type="text"
                value={town}
                onChange={(e) => setTown(e.target.value)}
                placeholder="e.g. Westlands"
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-gray-900"
              />
            </div>

            {/* ADDRESS */}
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Delivery Address
              </label>

              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Building, apartment, street, estate, etc."
                rows={3}
                className="w-full resize-none rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-gray-900"
              />
            </div>

            {/* ADDITIONAL INFORMATION */}
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Additional Information
              </label>

              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Delivery instructions (optional)"
                rows={3}
                className="w-full resize-none rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-gray-900"
              />
            </div>

          </div>
        </div>

        {/* ORDER SUMMARY */}
        <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900">
            Order Summary
          </h3>

          <div className="mt-4 space-y-4">
            {cartItems.map((item) => {
              const itemTotal =
                Number(item.price || 0) *
                Number(item.quantity || 0)

              return (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-4 border-b border-gray-100 pb-4"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900">
                      {item.name}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <p className="whitespace-nowrap font-semibold text-gray-900">
                    KSh{' '}
                    {itemTotal.toLocaleString('en-KE')}
                  </p>
                </div>
              )
            })}
          </div>

          {/* TOTAL */}
          <div className="mt-5 flex items-center justify-between border-t border-gray-200 pt-5">
            <span className="text-lg font-semibold text-gray-900">
              Total
            </span>

            <span className="text-2xl font-bold text-gray-900">
              KSh {total.toLocaleString('en-KE')}
            </span>
          </div>
        </div>

        {/* PAYMENT METHOD */}
        <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900">
            Payment Method
          </h3>

          <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4">
            <p className="font-semibold text-green-800">
              M-Pesa
            </p>

            <p className="mt-1 text-sm text-green-700">
              You will receive an M-Pesa payment prompt on your phone.
            </p>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* SUCCESS */}
        {success && (
          <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* SUBMIT */}
        <form onSubmit={handleSubmit}>
          <button
            type="submit"
            disabled={loading || !!success}
            className="mt-6 w-full rounded-2xl bg-gray-900 px-6 py-4 text-lg font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? 'Placing order...'
              : success
                ? 'Order placed successfully'
                : `Place order • KSh ${total.toLocaleString('en-KE')}`}
          </button>
        </form>

      </div>
    </div>
  )
}

export default Checkout