function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onIncrease,
  onDecrease,
  onRemove,
  onCheckout,
}) {
  const subtotal = cartItems.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) * Number(item.quantity || 0),
    0
  )

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      maximumFractionDigits: 0,
    }).format(Number(price) || 0)

  const cartCount = cartItems.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0
  )

  if (!isOpen) {
    return null
  }

  return (
    <div className="fixed inset-0 z-[100]">
      {/* Background overlay */}
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/40 backdrop-blur-[2px]"
        aria-label="Close cart"
      />

      {/* Drawer */}
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-[#f7f5f0] shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a66a3f]">
              Your bag
            </p>

            <h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em]">
              Shopping cart
            </h2>

            {cartItems.length > 0 && (
              <p className="mt-1 text-xs text-black/40">
                {cartCount} item(s)
              </p>
            )}
          </div>

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 text-xl transition hover:bg-black hover:text-white"
            aria-label="Close shopping cart"
          >
            ×
          </button>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cartItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-3xl">
                🛒
              </div>

              <h3 className="mt-5 text-xl font-semibold">
                Your cart is empty
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-6 text-black/50">
                Looks like you haven't added anything yet.
                Explore our collection and find something you love.
              </p>

              <button
                type="button"
                onClick={onClose}
                className="mt-6 rounded-full bg-[#20211d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#a66a3f]"
              >
                Continue shopping
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {cartItems.map((item) => (
                <div
                  key={item._id || item.name}
                  className="flex gap-4 border-b border-black/10 pb-5"
                >
                  {/* Product image */}
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#e8e4dc]">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                        onError={(event) => {
                          event.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-2xl">
                        🛋️
                      </div>
                    )}
                  </div>

                  {/* Product information */}
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.15em] text-black/40">
                          {item.category || 'Furniture'}
                        </p>

                        <h3 className="mt-1 truncate text-sm font-semibold">
                          {item.name}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onRemove(item._id || item.name)
                        }
                        className="shrink-0 text-xs text-black/40 transition hover:text-red-600"
                      >
                        Remove
                      </button>
                    </div>

                    {/* Quantity and price */}
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center overflow-hidden rounded-full border border-black/10 bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            onDecrease(item._id || item.name)
                          }
                          className="flex h-8 w-8 items-center justify-center text-sm transition hover:bg-black hover:text-white"
                          aria-label={`Decrease ${item.name} quantity`}
                        >
                          −
                        </button>

                        <span className="w-8 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            onIncrease(item._id || item.name)
                          }
                          className="flex h-8 w-8 items-center justify-center text-sm transition hover:bg-black hover:text-white"
                          aria-label={`Increase ${item.name} quantity`}
                        >
                          +
                        </button>
                      </div>

                      <p className="text-sm font-semibold">
                        {formatPrice(
                          Number(item.price || 0) *
                            Number(item.quantity || 0)
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Checkout section */}
        {cartItems.length > 0 && (
          <div className="border-t border-black/10 bg-white px-6 py-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-black/50">
                Subtotal
              </span>

              <span className="text-xl font-semibold">
                {formatPrice(subtotal)}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-black/40">
              <span>Delivery</span>
              <span>Calculated at checkout</span>
            </div>

            <p className="mt-3 text-xs leading-5 text-black/40">
              Taxes and delivery charges will be calculated at
              checkout.
            </p>

            {/* ONLY CHECKOUT BUTTON */}
            <button
              type="button"
              onClick={onCheckout}
              disabled={cartItems.length === 0}
              className="mt-5 flex w-full items-center justify-center rounded-full bg-[#20211d] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#a66a3f] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Proceed to checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}

export default CartDrawer