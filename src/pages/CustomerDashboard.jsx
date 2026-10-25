import { useCallback, useEffect, useState } from 'react'

const API_URL = 'http://localhost:5000/api'

function formatMoney(value) {
  return `KSh ${Number(value || 0).toLocaleString('en-KE')}`
}

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return date.toLocaleString('en-KE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatStatus(status) {
  if (!status) return 'Unknown'

  return status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function getPaymentStatusClass(status) {
  switch (status) {
    case 'paid':
      return 'bg-green-100 text-green-700'

    case 'failed':
      return 'bg-red-100 text-red-700'

    case 'processing':
      return 'bg-yellow-100 text-yellow-700'

    default:
      return 'bg-gray-100 text-gray-700'
  }
}

function getOrderStatusClass(status) {
  switch (status) {
    case 'delivered':
      return 'bg-green-100 text-green-700'

    case 'shipped':
      return 'bg-blue-100 text-blue-700'

    case 'processing':
      return 'bg-yellow-100 text-yellow-700'

    case 'cancelled':
      return 'bg-red-100 text-red-700'

    default:
      return 'bg-gray-100 text-gray-700'
  }
}

function CustomerDashboard({
  customer,
  onClose,
  onLogout,
}) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [selectedOrderId, setSelectedOrderId] = useState(null)

  const customerId = customer?.id || customer?._id

  const fetchOrders = useCallback(
    async (showRefresh = false) => {
      if (!customerId) {
        setLoading(false)
        setError('Customer account information is missing.')
        return
      }

      if (showRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      try {
        const response = await fetch(
          `${API_URL}/orders/customer/${customerId}`
        )

        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || 'Failed to load your orders'
          )
        }

        setOrders(data.orders || [])
      } catch (err) {
        console.error('Customer orders error:', err)

        setError(
          err.message ||
            'Unable to load your orders.'
        )
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [customerId]
  )

  useEffect(() => {
    fetchOrders()

    const interval = setInterval(() => {
      fetchOrders()
    }, 10000)

    return () => clearInterval(interval)
  }, [fetchOrders])

  const selectedOrder = orders.find(
    (order) => order._id === selectedOrderId
  )

  const totalOrders = orders.length

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === 'paid'
  ).length

  const activeOrders = orders.filter(
    (order) =>
      order.orderStatus !== 'delivered' &&
      order.orderStatus !== 'cancelled'
  ).length

  return (
    <div className="fixed inset-0 z-[130] overflow-y-auto bg-[#f7f5f0]">
      {/* HEADER */}

      <header className="sticky top-0 z-20 border-b border-black/10 bg-[#f7f5f0]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a66a3f]">
              FurniCasa
            </p>

            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.04em]">
              My Orders
            </h1>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 text-xl transition hover:bg-black hover:text-white"
          >
            ×
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        {/* CUSTOMER INFORMATION */}

        <section className="rounded-3xl bg-[#20211d] p-6 text-white shadow-xl sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm text-white/50">
                Welcome back
              </p>

              <h2 className="mt-1 text-3xl font-semibold">
                {customer?.name || 'Customer'}
              </h2>

              <p className="mt-2 text-sm text-white/60">
                {customer?.email}
              </p>

              {customer?.phone && (
                <p className="mt-1 text-sm text-white/60">
                  {customer.phone}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="rounded-full border border-white/20 px-5 py-3 text-sm font-semibold transition hover:bg-white hover:text-[#20211d]"
            >
              Sign out
            </button>
          </div>
        </section>

        {/* SUMMARY */}

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-black/10 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-black/40">
              Total Orders
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {totalOrders}
            </p>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-black/40">
              Paid Orders
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {paidOrders}
            </p>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-black/40">
              Active Orders
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {activeOrders}
            </p>
          </div>
        </section>

        {/* ORDERS */}

        <section className="mt-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#a66a3f]">
                Shopping history
              </p>

              <h2 className="mt-1 text-2xl font-semibold">
                My Orders
              </h2>
            </div>

            <button
              type="button"
              onClick={() => fetchOrders(true)}
              disabled={refreshing}
              className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold transition hover:bg-[#20211d] hover:text-white disabled:opacity-50"
            >
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {loading ? (
            <div className="rounded-3xl border border-black/10 bg-white p-10 text-center">
              <p className="text-sm text-black/50">
                Loading your orders...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-6">
              <p className="text-sm text-red-700">
                {error}
              </p>

              <button
                type="button"
                onClick={() => fetchOrders(true)}
                className="mt-4 rounded-full bg-[#20211d] px-5 py-3 text-sm font-semibold text-white"
              >
                Try again
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-3xl border border-black/10 bg-white p-10 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f7f5f0] text-2xl">
                🛋️
              </div>

              <h3 className="mt-5 text-xl font-semibold">
                No orders yet
              </h3>

              <p className="mt-2 text-sm text-black/50">
                Your completed orders will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const isSelected =
                  selectedOrderId === order._id

                return (
                  <div
                    key={order._id}
                    className="overflow-hidden rounded-3xl border border-black/10 bg-white"
                  >
                    {/* ORDER SUMMARY */}

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedOrderId(
                          isSelected ? null : order._id
                        )
                      }
                      className="w-full p-5 text-left transition hover:bg-[#faf9f6] sm:p-6"
                    >
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-lg font-semibold">
                              {order.orderNumber}
                            </span>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${getOrderStatusClass(
                                order.orderStatus
                              )}`}
                            >
                              {formatStatus(
                                order.orderStatus
                              )}
                            </span>
                          </div>

                          <p className="mt-2 text-sm text-black/45">
                            {formatDate(order.createdAt)}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
                          <div>
                            <p className="text-xs text-black/40">
                              Items
                            </p>

                            <p className="mt-1 font-semibold">
                              {order.items?.length || 0}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-black/40">
                              Payment
                            </p>

                            <span
                              className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getPaymentStatusClass(
                                order.paymentStatus
                              )}`}
                            >
                              {formatStatus(
                                order.paymentStatus
                              )}
                            </span>
                          </div>

                          <div>
                            <p className="text-xs text-black/40">
                              Total
                            </p>

                            <p className="mt-1 font-semibold">
                              {formatMoney(order.total)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </button>

                    {/* ORDER DETAILS */}

                    {isSelected && selectedOrder && (
                      <div className="border-t border-black/10 bg-[#faf9f6] p-5 sm:p-6">
                        <div className="grid gap-6 lg:grid-cols-2">
                          {/* ITEMS */}

                          <div>
                            <h3 className="text-lg font-semibold">
                              Items
                            </h3>

                            <div className="mt-4 space-y-3">
                              {selectedOrder.items?.map(
                                (item, index) => (
                                  <div
                                    key={`${item.product}-${index}`}
                                    className="flex gap-4 rounded-2xl border border-black/10 bg-white p-3"
                                  >
                                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-[#f1efe9]">
                                      {item.image ? (
                                        <img
                                          src={item.image}
                                          alt={item.name}
                                          className="h-full w-full object-cover"
                                        />
                                      ) : (
                                        <div className="flex h-full items-center justify-center text-xs text-black/30">
                                          No image
                                        </div>
                                      )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                      <h4 className="font-semibold">
                                        {item.name}
                                      </h4>

                                      <p className="mt-1 text-sm text-black/50">
                                        Quantity: {item.quantity}
                                      </p>

                                      <p className="mt-1 text-sm font-semibold">
                                        {formatMoney(
                                          item.subtotal
                                        )}
                                      </p>
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          </div>

                          {/* DELIVERY */}

                          <div>
                            <h3 className="text-lg font-semibold">
                              Delivery details
                            </h3>

                            <div className="mt-4 rounded-2xl border border-black/10 bg-white p-5">
                              <p className="font-semibold">
                                {
                                  selectedOrder
                                    .deliveryAddress
                                    ?.fullName
                                }
                              </p>

                              <p className="mt-2 text-sm text-black/60">
                                {
                                  selectedOrder
                                    .deliveryAddress?.phone
                                }
                              </p>

                              <p className="mt-3 text-sm text-black/60">
                                {
                                  selectedOrder
                                    .deliveryAddress?.address
                                }
                              </p>

                              <p className="mt-1 text-sm text-black/60">
                                {
                                  selectedOrder
                                    .deliveryAddress?.town
                                }
                                ,{' '}
                                {
                                  selectedOrder
                                    .deliveryAddress?.county
                                }
                              </p>

                              {selectedOrder
                                .deliveryAddress
                                ?.additionalInformation && (
                                <p className="mt-3 border-t border-black/10 pt-3 text-sm text-black/50">
                                  {
                                    selectedOrder
                                      .deliveryAddress
                                      .additionalInformation
                                  }
                                </p>
                              )}
                            </div>

                            {/* PAYMENT */}

                            <div className="mt-4 rounded-2xl border border-black/10 bg-white p-5">
                              <h4 className="font-semibold">
                                M-Pesa payment
                              </h4>

                              <div className="mt-3 space-y-2 text-sm">
                                <div className="flex justify-between gap-4">
                                  <span className="text-black/50">
                                    Status
                                  </span>

                                  <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getPaymentStatusClass(
                                      selectedOrder.paymentStatus
                                    )}`}
                                  >
                                    {formatStatus(
                                      selectedOrder.paymentStatus
                                    )}
                                  </span>
                                </div>

                                {selectedOrder.mpesa
                                  ?.receiptNumber && (
                                  <div className="flex justify-between gap-4">
                                    <span className="text-black/50">
                                      Receipt
                                    </span>

                                    <span className="font-semibold">
                                      {
                                        selectedOrder.mpesa
                                          .receiptNumber
                                      }
                                    </span>
                                  </div>
                                )}

                                {selectedOrder.mpesa
                                  ?.phoneNumber && (
                                  <div className="flex justify-between gap-4">
                                    <span className="text-black/50">
                                      Phone
                                    </span>

                                    <span>
                                      {
                                        selectedOrder.mpesa
                                          .phoneNumber
                                      }
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* TOTAL */}

                        <div className="mt-6 rounded-2xl bg-[#20211d] p-5 text-white">
                          <div className="flex justify-between text-sm text-white/60">
                            <span>Subtotal</span>
                            <span>
                              {formatMoney(
                                selectedOrder.subtotal
                              )}
                            </span>
                          </div>

                          <div className="mt-2 flex justify-between text-sm text-white/60">
                            <span>Delivery</span>
                            <span>
                              {formatMoney(
                                selectedOrder.deliveryFee
                              )}
                            </span>
                          </div>

                          <div className="mt-4 flex justify-between border-t border-white/10 pt-4 text-lg font-semibold">
                            <span>Total</span>
                            <span>
                              {formatMoney(
                                selectedOrder.total
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default CustomerDashboard