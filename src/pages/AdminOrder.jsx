import { useEffect, useState } from 'react'

const API_URL = 'http://localhost:5000/api'

function AdminOrder() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchOrders = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API_URL}/orders`)
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to load orders')
      }

      setOrders(data.orders || [])
    } catch (err) {
      console.error('Fetch orders error:', err)

      setError(
        err.message || 'Unable to connect to the server'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const updateOrderStatus = async (orderId, status) => {
    try {
      const response = await fetch(
        `${API_URL}/orders/${orderId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            status,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Failed to update order'
        )
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                orderStatus: status,
              }
            : order
        )
      )
    } catch (err) {
      console.error('Update order error:', err)
      alert(err.message || 'Failed to update order')
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      maximumFractionDigits: 0,
    }).format(Number(price) || 0)
  }

  const formatDate = (date) => {
    if (!date) {
      return 'Unknown date'
    }

    return new Date(date).toLocaleString('en-KE')
  }

  const getStatusClass = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700'

      case 'processing':
        return 'bg-blue-100 text-blue-700'

      case 'shipped':
        return 'bg-purple-100 text-purple-700'

      case 'delivered':
        return 'bg-green-100 text-green-700'

      case 'cancelled':
        return 'bg-red-100 text-red-700'

      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-black/50">
            Loading orders...
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-700">
            Unable to load orders
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error}
          </p>

          <button
            type="button"
            onClick={fetchOrders}
            className="mt-4 rounded-full bg-[#20211d] px-5 py-3 text-sm font-semibold text-white"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-full bg-[#f7f5f0] p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a66a3f]">
            FurniCasa Admin
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">
            Customer Orders
          </h1>

          <p className="mt-2 text-sm text-black/50">
            View and manage orders placed by customers.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          className="rounded-full bg-[#20211d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#a66a3f]"
        >
          Refresh orders
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="text-4xl">
            📦
          </div>

          <h2 className="mt-4 text-xl font-semibold">
            No orders yet
          </h2>

          <p className="mt-2 text-sm text-black/50">
            Customer orders will appear here when they place
            an order.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="overflow-hidden rounded-2xl bg-white shadow-sm"
            >
              {/* Order header */}
              <div className="flex flex-col gap-4 border-b border-black/10 p-6 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-black/40">
                    Order
                  </p>

                  <h2 className="mt-1 text-lg font-semibold">
                    {order.orderNumber || order._id}
                  </h2>

                  <p className="mt-1 text-xs text-black/40">
                    {formatDate(order.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-4 py-2 text-xs font-semibold capitalize ${getStatusClass(
                      order.orderStatus
                    )}`}
                  >
                    {order.orderStatus || 'pending'}
                  </span>

                  <select
                    value={order.orderStatus || 'pending'}
                    onChange={(event) =>
                      updateOrderStatus(
                        order._id,
                        event.target.value
                      )
                    }
                    className="rounded-xl border border-black/10 bg-white px-3 py-2 text-sm outline-none"
                  >
                    <option value="pending">
                      Pending
                    </option>

                    <option value="processing">
                      Processing
                    </option>

                    <option value="shipped">
                      Shipped
                    </option>

                    <option value="delivered">
                      Delivered
                    </option>

                    <option value="cancelled">
                      Cancelled
                    </option>
                  </select>
                </div>
              </div>

              {/* Customer */}
              <div className="grid gap-6 border-b border-black/10 p-6 md:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-black/40">
                    Customer
                  </p>

                  <p className="mt-2 font-semibold">
                    {order.customerName}
                  </p>

                  <p className="mt-1 text-sm text-black/50">
                    {order.customerEmail}
                  </p>

                  <p className="mt-1 text-sm text-black/50">
                    {order.customerPhone}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-black/40">
                    Delivery
                  </p>

                  {typeof order.deliveryAddress === 'object' ? (
                    <>
                      <p className="mt-2 text-sm">
                        {order.deliveryAddress.fullName}
                      </p>

                      <p className="mt-1 text-sm text-black/50">
                        {order.deliveryAddress.phone}
                      </p>

                      <p className="mt-1 text-sm text-black/50">
                        {order.deliveryAddress.county},{' '}
                        {order.deliveryAddress.town}
                      </p>

                      <p className="mt-1 text-sm text-black/50">
                        {order.deliveryAddress.address}
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-black/60">
                      {order.deliveryAddress || 'Not provided'}
                    </p>
                  )}
                </div>
              </div>

              {/* Products */}
              <div className="p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-black/40">
                  Products
                </p>

                <div className="mt-4 space-y-4">
                  {(order.items || []).map((item, index) => (
                    <div
                      key={`${order._id}-${index}`}
                      className="flex items-center justify-between gap-4 rounded-xl bg-[#f7f5f0] p-4"
                    >
                      <div className="flex items-center gap-4">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-16 w-16 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white text-2xl">
                            🛋️
                          </div>
                        )}

                        <div>
                          <p className="font-semibold">
                            {item.name}
                          </p>

                          <p className="mt-1 text-sm text-black/50">
                            Quantity: {item.quantity}
                          </p>
                        </div>
                      </div>

                      <p className="font-semibold">
                        {formatPrice(
                          Number(item.price || 0) *
                            Number(item.quantity || 0)
                        )}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Total */}
                <div className="mt-6 flex items-center justify-between border-t border-black/10 pt-5">
                  <span className="font-semibold">
                    Order total
                  </span>

                  <span className="text-xl font-semibold">
                    {formatPrice(
                      order.total ||
                        order.totalAmount ||
                        order.subtotal ||
                        0
                    )}
                  </span>
                </div>

                {/* Payment */}
                <div className="mt-4 flex flex-wrap gap-3 text-xs">
                  <span className="rounded-full bg-black/5 px-3 py-2">
                    Payment: {order.paymentMethod || 'M-Pesa'}
                  </span>

                  <span className="rounded-full bg-black/5 px-3 py-2">
                    Payment status:{' '}
                    {order.paymentStatus || 'pending'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminOrder