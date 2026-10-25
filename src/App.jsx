
import { useEffect, useState } from 'react'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import CustomerAuth from './pages/CustomerAuth'
import CustomerDashboard from './pages/CustomerDashboard'
import CartDrawer from './components/CartDrawer'
import Checkout from './pages/Checkout'
import AdminOrder from './pages/AdminOrder'

const API_URL = 'http://localhost:5000/api'

const categories = [
  {
    name: 'Living Room',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Bedroom',
    image:
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Dining',
    image:
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Office',
    image:
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=700&q=80',
  },
]

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  )
}

function ShoppingBagIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
    >
      <path d="M6 8h12l1 12H5L6 8Z" />
      <path d="M9 8a3 3 0 0 1 6 0" />
    </svg>
  )
}

function UserIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
    >
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c.8-3.5 3.1-5.5 7-5.5s6.2 2 7 5.5" />
    </svg>
  )
}

function ArrowRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4 w-4"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  )
}

function HeartIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
    >
      <path d="M20.8 8.6c0 5.5-8.8 10.4-8.8 10.4S3.2 14.1 3.2 8.6A4.6 4.6 0 0 1 12 6.2a4.6 4.6 0 0 1 8.8 2.4Z" />
    </svg>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [customerDashboardOpen, setCustomerDashboardOpen] =
  useState(false)
  const [customerAuthOpen, setCustomerAuthOpen] = useState(false)
  const [customerMenuOpen, setCustomerMenuOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  const [cartItems, setCartItems] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('All')

  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState('')

  // ------------------------------------------------
  // ADMIN AUTHENTICATION
  // ------------------------------------------------

  const [admin, setAdmin] = useState(() => {
    const savedAdmin = localStorage.getItem('furnicasaAdmin')

    try {
      return savedAdmin ? JSON.parse(savedAdmin) : null
    } catch {
      return null
    }
  })

  // ------------------------------------------------
  // CUSTOMER AUTHENTICATION
  // ------------------------------------------------

  const [customer, setCustomer] = useState(() => {
    const savedCustomer =
      localStorage.getItem('furnicasaCustomer')

    try {
      return savedCustomer
        ? JSON.parse(savedCustomer)
        : null
    } catch {
      return null
    }
  })

  // ------------------------------------------------
  // CHECK ADMIN ROUTE
  const handleCheckout = () => {
  const customer = localStorage.getItem(
    'furnicasaCustomer'
  )

  if (!customer) {
    alert('Please sign in before checking out.')
    return
  }

  if (cartItems.length === 0) {
    alert('Your cart is empty.')
    return
  }

  setCartOpen(false)
  setCheckoutOpen(true)
}
  // ------------------------------------------------

  const isAdmin =
    window.location.pathname.startsWith('/admin')

  // ------------------------------------------------
  // FETCH PRODUCTS
  // ------------------------------------------------

  useEffect(() => {
    if (isAdmin) {
      return
    }

    const fetchProducts = async () => {
      try {
        setProductsLoading(true)
        setProductsError('')

        const response = await fetch(
          `${API_URL}/products`
        )

        if (!response.ok) {
          throw new Error(
            `Server returned ${response.status}`
          )
        }

        const data = await response.json()

        if (!data.success) {
          throw new Error(
            data.message ||
              'Failed to load products'
          )
        }

        const availableProducts = (
          data.products || []
        ).filter(
          (product) =>
            product.available !== false &&
            Number(product.stock) > 0
        )

        setProducts(availableProducts)
      } catch (error) {
        console.error(
          'Failed to load products:',
          error
        )

        setProductsError(
          'Unable to load products. Please make sure the FurniCasa server is running.'
        )
      } finally {
        setProductsLoading(false)
      }
    }

    fetchProducts()
  }, [isAdmin])

  // ------------------------------------------------
  // ADMIN AREA
  // ------------------------------------------------

  // ------------------------------------------------
// ADMIN AREA
// ------------------------------------------------

if (isAdmin) {
  // Admin must be logged in
  if (!admin) {
    return (
      <AdminLogin
        onLogin={(adminData) => {
          setAdmin(adminData)
        }}
      />
    )
  }

  // ----------------------------------------------
  // ADMIN ORDERS PAGE
  // ----------------------------------------------

  if (window.location.pathname === '/admin/orders') {
    return <AdminOrder />
  }

  // ----------------------------------------------
  // ADMIN DASHBOARD
  // ----------------------------------------------

  return (
    <AdminDashboard
      admin={admin}
      onLogout={() => {
        localStorage.removeItem(
          'furnicasaAdmin'
        )

        localStorage.removeItem(
          'furnicasaAdminToken'
        )

        setAdmin(null)

        window.location.href = '/'
      }}
    />
  )
}

  // ------------------------------------------------
  // CUSTOMER PRODUCTS
  // ------------------------------------------------

  const filteredProducts =
    selectedCategory === 'All'
      ? products
      : products.filter(
          (product) =>
            product.category ===
            selectedCategory
        )

  // ------------------------------------------------
  // CUSTOMER LOGIN
  // ------------------------------------------------

  const handleCustomerLogin = (customerData) => {
    setCustomer(customerData)
    setCustomerAuthOpen(false)
  }

  // ------------------------------------------------
  // CUSTOMER LOGOUT
  // ------------------------------------------------

  const handleCustomerLogout = () => {
    localStorage.removeItem(
      'furnicasaCustomer'
    )

    localStorage.removeItem(
      'furnicasaCustomerToken'
    )

    setCustomer(null)
    setCustomerMenuOpen(false)
  }

  // ------------------------------------------------
  // CART FUNCTIONS
  // ------------------------------------------------

  const addToCart = (product) => {
    const productId =
      product._id || product.name

    const availableStock =
      Number(product.stock) || 0

    setCartItems((currentItems) => {
      const existingItem =
        currentItems.find(
          (item) =>
            (item._id || item.name) ===
            productId
        )

      if (existingItem) {
        if (
          existingItem.quantity >=
          availableStock
        ) {
          return currentItems
        }

        return currentItems.map((item) =>
          (item._id || item.name) ===
          productId
            ? {
                ...item,
                quantity:
                  item.quantity + 1,
              }
            : item
        )
      }

      return [
        ...currentItems,
        {
          ...product,
          price:
            Number(product.price) || 0,
          quantity: 1,
        },
      ]
    })

    setCartOpen(true)
  }

  const increaseQuantity = (id) => {
    setCartItems((items) =>
      items.map((item) => {
        const itemId =
          item._id || item.name

        if (itemId !== id) {
          return item
        }

        const availableStock =
          Number(item.stock) || 0

        if (
          Number(item.quantity) >=
          availableStock
        ) {
          return item
        }

        return {
          ...item,
          quantity:
            Number(item.quantity) + 1,
        }
      })
    )
  }

  const decreaseQuantity = (id) => {
    setCartItems((items) =>
      items
        .map((item) => {
          const itemId =
            item._id || item.name

          if (itemId !== id) {
            return item
          }

          return {
            ...item,
            quantity:
              Number(item.quantity) - 1,
          }
        })
        .filter(
          (item) =>
            Number(item.quantity) > 0
        )
    )
  }

  const removeFromCart = (id) => {
    setCartItems((items) =>
      items.filter(
        (item) =>
          (item._id || item.name) !== id
      )
    )
  }

  const cartCount = cartItems.reduce(
    (total, item) =>
      total +
      Number(item.quantity || 0),
    0
  )

  // ------------------------------------------------
  // CUSTOMER WEBSITE
  // ------------------------------------------------

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-[#20211d]">

      {/* Announcement */}
      <div className="bg-[#20211d] px-4 py-2 text-center text-xs font-medium tracking-[0.18em] text-white">
        FREE DELIVERY ON ORDERS OVER Ksh 50,000
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-black/5 bg-[#f7f5f0]/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">

          {/* Logo */}
          <a
            href="#"
            className="text-2xl font-semibold tracking-[-0.04em]"
          >
            Pj
            <span className="text-[#a66a3f]">
              Furnitures
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-9 text-sm font-medium lg:flex">
            <a
              href="#"
              className="transition hover:text-[#a66a3f]"
            >
              Home
            </a>

            <a
              href="#shop"
              className="transition hover:text-[#a66a3f]"
            >
              Shop
            </a>

            <a
              href="#categories"
              className="transition hover:text-[#a66a3f]"
            >
              Categories
            </a>

            <a
              href="#about"
              className="transition hover:text-[#a66a3f]"
            >
              About
            </a>

            <a
              href="#contact"
              className="transition hover:text-[#a66a3f]"
            >
              Contact
            </a>
          </nav>

          {/* Desktop Icons */}
          <div className="hidden items-center gap-5 md:flex">

            {/* Search */}
            <button
              type="button"
              className="transition hover:text-[#a66a3f]"
              aria-label="Search"
            >
              <SearchIcon />
            </button>

            {/* CUSTOMER ACCOUNT */}
            <div className="relative">

              <button
                type="button"
                onClick={() => {
                  if (customer) {
                    setCustomerMenuOpen(
                      !customerMenuOpen
                    )
                  } else {
                    setCustomerAuthOpen(
                      true
                    )
                  }
                }}
                className="transition hover:text-[#a66a3f]"
                aria-label="Customer account"
              >
                <UserIcon />
              </button>

              {/* Logged-in customer menu */}
              {customer &&
                customerMenuOpen && (
                  <div className="absolute right-0 top-10 w-64 rounded-2xl border border-black/10 bg-white p-4 shadow-xl">

                    <p className="text-xs uppercase tracking-wider text-black/40">
                      Signed in as
                    </p>

                    <p className="mt-1 truncate font-semibold">
                      {customer.name ||
                        customer.email}
                    </p>

                    <p className="mt-1 truncate text-xs text-black/45">
                      {customer.email}
                    </p>

                    <div className="my-4 border-t border-black/10" />

                    <button
                      type="button"
                      onClick={
                        handleCustomerLogout
                      }
                      className="w-full rounded-xl bg-[#f3f1ec] px-4 py-3 text-left text-sm font-semibold transition hover:bg-[#20211d] hover:text-white"
                    >
                      Sign out
                    </button>
                  </div>
                )}
            </div>

            {/* Cart */}
            <button
              type="button"
              onClick={() =>
                setCartOpen(true)
              }
              className="relative transition hover:text-[#a66a3f]"
              aria-label="Shopping bag"
            >
              <ShoppingBagIcon />

              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#a66a3f] px-1 text-[9px] text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() =>
              setMenuOpen(!menuOpen)
            }
            className="flex flex-col gap-1.5 lg:hidden"
            aria-label="Toggle menu"
          >
            <span className="h-0.5 w-6 bg-[#20211d]" />
            <span className="h-0.5 w-6 bg-[#20211d]" />
            <span className="h-0.5 w-6 bg-[#20211d]" />
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <nav className="border-t border-black/5 bg-[#f7f5f0] px-5 py-5 lg:hidden">
            <div className="flex flex-col gap-5 text-sm font-medium">

              <a
                href="#"
                onClick={() =>
                  setMenuOpen(false)
                }
              >
                Home
              </a>

              <a
                href="#shop"
                onClick={() =>
                  setMenuOpen(false)
                }
              >
                Shop
              </a>

              <a
                href="#categories"
                onClick={() =>
                  setMenuOpen(false)
                }
              >
                Categories
              </a>

              <a
                href="#about"
                onClick={() =>
                  setMenuOpen(false)
                }
              >
                About
              </a>

              <a
                href="#contact"
                onClick={() =>
                  setMenuOpen(false)
                }
              >
                Contact
              </a>

              <div className="border-t border-black/10 pt-5">

                {customer ? (
                  <div>
                    <p className="font-semibold">
                      {customer.name ||
                        customer.email}
                    </p>

                    <button
                      type="button"
                      onClick={
                        handleCustomerLogout
                      }
                      className="mt-3 text-sm text-[#a66a3f]"
                    >
                      Sign out
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      setCustomerAuthOpen(
                        true
                      )
                    }}
                    className="flex items-center gap-2 font-semibold"
                  >
                    <UserIcon />
                    Sign in / Create account
                  </button>
                )}
              </div>
            </div>
          </nav>
        )}
      </header>

      {/* Hero */}
      <main>

        <section className="mx-auto max-w-7xl px-5 pb-12 pt-8 lg:px-8 lg:pb-20 lg:pt-12">
          <div className="grid min-h-[620px] overflow-hidden rounded-[2rem] bg-[#e7dfd3] lg:grid-cols-2">

            <div className="flex flex-col justify-center px-7 py-14 sm:px-12 lg:px-16">

              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#a66a3f]">
                Thoughtfully designed furniture
              </p>

              <h1 className="max-w-xl text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
                Make room for a life you love.
              </h1>

              <p className="mt-7 max-w-lg text-base leading-7 text-black/60 sm:text-lg">
                Beautiful furniture for modern
                living. Discover timeless pieces
                designed to bring warmth, comfort
                and character into every room.
              </p>

              <div className="mt-9 flex flex-wrap gap-3">

                <a
                  href="#shop"
                  className="inline-flex items-center gap-3 rounded-full bg-[#20211d] px-7 py-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#a66a3f]"
                >
                  Shop collection
                  <ArrowRightIcon />
                </a>

                <a
                  href="#categories"
                  className="inline-flex items-center rounded-full border border-black/15 px-7 py-4 text-sm font-semibold transition hover:bg-white"
                >
                  Explore rooms
                </a>

              </div>

              <div className="mt-12 flex items-center gap-8 border-t border-black/10 pt-7">

                <div>
                  <p className="text-2xl font-semibold">
                    15k+
                  </p>

                  <p className="mt-1 text-xs text-black/50">
                    Happy homes
                  </p>
                </div>

                <div className="h-9 w-px bg-black/10" />

                <div>
                  <p className="text-2xl font-semibold">
                    4.9/5
                  </p>

                  <p className="mt-1 text-xs text-black/50">
                    Customer rating
                  </p>
                </div>

              </div>
            </div>

            <div className="relative min-h-[450px] overflow-hidden lg:min-h-0">

              <img
                src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85"
                alt="Modern beige sofa in a stylish living room"
                className="absolute inset-0 h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />

              <div className="absolute bottom-6 left-6 rounded-2xl bg-white/90 px-5 py-4 backdrop-blur-sm">

                <p className="text-xs uppercase tracking-[0.18em] text-black/45">
                  Featured
                </p>

                <p className="mt-1 font-semibold">
                  Luna Lounge Collection
                </p>

              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section
          id="categories"
          className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24"
        >

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#a66a3f]">
                Shop by space
              </p>

              <h2 className="mt-3 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
                Find your style.
              </h2>
            </div>

            <a
              href="#shop"
              className="flex items-center gap-2 text-sm font-semibold"
            >
              View all collections
              <ArrowRightIcon />
            </a>

          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">

            {categories.map(
              (category) => (
                <a
                  href="#shop"
                  key={category.name}
                  className="group relative aspect-[0.85] overflow-hidden rounded-2xl bg-[#ddd]"
                >

                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />

                  <div className="absolute bottom-5 left-5 text-white">

                    <p className="text-lg font-semibold">
                      {category.name}
                    </p>

                    <p className="mt-1 text-xs text-white/70">
                      Explore collection
                    </p>

                  </div>
                </a>
              )
            )}

          </div>
        </section>

        {/* Products */}
        <section
          id="shop"
          className="bg-white"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">

            <div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#a66a3f]">
                  Our favourites
                </p>

                <h2 className="mt-3 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
                  Featured pieces
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">

                {[
                  'All',
                  'Sofas',
                  'Chairs',
                  'Tables',
                ].map(
                  (category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() =>
                        setSelectedCategory(
                          category
                        )
                      }
                      className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                        selectedCategory ===
                        category
                          ? 'bg-[#20211d] text-white'
                          : 'bg-[#f3f1ec] text-black/60 hover:bg-[#e8e4dc]'
                      }`}
                    >
                      {category}
                    </button>
                  )
                )}

              </div>
            </div>

            {/* Loading */}
            {productsLoading && (
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

                {[1, 2, 3, 4].map(
                  (item) => (
                    <div
                      key={item}
                      className="animate-pulse"
                    >
                      <div className="aspect-[0.9] rounded-2xl bg-[#f3f1ec]" />

                      <div className="pt-4">
                        <div className="h-3 w-20 rounded bg-[#eeeae2]" />

                        <div className="mt-3 h-5 w-32 rounded bg-[#eeeae2]" />
                      </div>
                    </div>
                  )
                )}

              </div>
            )}

            {/* Error */}
            {!productsLoading &&
              productsError && (
                <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center">

                  <p className="font-semibold text-red-700">
                    Unable to load products
                  </p>

                  <p className="mt-2 text-sm text-red-600">
                    {productsError}
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      window.location.reload()
                    }
                    className="mt-5 rounded-full bg-[#20211d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#a66a3f]"
                  >
                    Try again
                  </button>

                </div>
              )}

            {/* Empty */}
            {!productsLoading &&
              !productsError &&
              filteredProducts.length ===
                0 && (
                <div className="mt-10 rounded-2xl bg-[#f7f5f0] px-6 py-16 text-center">

                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-2xl">
                    🛋️
                  </div>

                  <h3 className="mt-5 text-xl font-semibold">
                    No products available
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-black/50">
                    {products.length === 0
                      ? 'New furniture will appear here once it has been added to the FurniCasa inventory.'
                      : 'There are no products in this category yet.'}
                  </p>

                </div>
              )}

            {/* Product Grid */}
            {!productsLoading &&
              !productsError &&
              filteredProducts.length >
                0 && (
                <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

                  {filteredProducts.map(
                    (product) => {

                      const stock =
                        Number(
                          product.stock
                        ) || 0

                      const price =
                        Number(
                          product.price
                        ) || 0

                      return (
                        <article
                          key={
                            product._id ||
                            product.name
                          }
                          className="group"
                        >

                          <div className="relative aspect-[0.9] overflow-hidden rounded-2xl bg-[#f3f1ec]">

                            {product.image ? (
                              <img
                                src={
                                  product.image
                                }
                                alt={
                                  product.name
                                }
                                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                onError={(
                                  event
                                ) => {
                                  event.currentTarget.style.display =
                                    'none'
                                }}
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-[#e8e4dc] text-6xl">
                                🛋️
                              </div>
                            )}

                            {product.featured && (
                              <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-sm">
                                Featured
                              </div>
                            )}

                            <button
                              type="button"
                              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-black/70 backdrop-blur-sm transition hover:text-[#a66a3f]"
                              aria-label={`Add ${product.name} to wishlist`}
                            >
                              <HeartIcon />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                addToCart(
                                  product
                                )
                              }
                              disabled={
                                stock <= 0
                              }
                              className="absolute bottom-4 left-4 right-4 translate-y-3 rounded-xl bg-white px-4 py-3 text-sm font-semibold opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-[#20211d] hover:text-white disabled:cursor-not-allowed disabled:bg-black/20 disabled:text-black/50"
                            >
                              {stock <= 0
                                ? 'Out of stock'
                                : 'Add to cart'}
                            </button>

                          </div>

                          <div className="pt-4">

                            <p className="text-xs uppercase tracking-[0.15em] text-black/40">
                              {product.category ||
                                'Furniture'}
                            </p>

                            <div className="mt-2 flex items-start justify-between gap-3">

                              <div>

                                <h3 className="font-semibold">
                                  {
                                    product.name
                                  }
                                </h3>

                                <p className="mt-1 text-xs text-black/40">
                                  {stock <= 5
                                    ? `Only ${stock} left`
                                    : `${stock} in stock`}
                                </p>

                              </div>

                              <p className="shrink-0 font-semibold">
                                KSh{' '}
                                {price.toLocaleString(
                                  'en-KE'
                                )}
                              </p>

                            </div>
                          </div>

                        </article>
                      )
                    }
                  )}

                </div>
              )}

          </div>
        </section>

        {/* About */}
        <section
          id="about"
          className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24"
        >

          <div className="grid overflow-hidden rounded-[2rem] bg-[#20211d] text-white lg:grid-cols-2">

            <div className="relative min-h-[420px]">

              <img
                src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85"
                alt="Warm modern interior"
                className="absolute inset-0 h-full w-full object-cover opacity-90"
              />

            </div>

            <div className="flex flex-col justify-center px-7 py-14 sm:px-12 lg:px-16">

              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#d7a982]">
                The FurniCasa philosophy
              </p>

              <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-[-0.04em] sm:text-5xl">
                Furniture should feel like home.
              </h2>

              <p className="mt-6 max-w-lg leading-7 text-white/60">
                We believe great spaces are
                built around pieces that are
                beautiful, functional and made
                to last. FurniCasa brings
                thoughtful design and everyday
                comfort together.
              </p>

              <a
                href="#contact"
                className="mt-8 inline-flex w-fit items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#20211d] transition hover:bg-[#d7a982]"
              >
                Our story
                <ArrowRightIcon />
              </a>

            </div>
          </div>
        </section>

        {/* Newsletter */}
        <section
          id="contact"
          className="border-t border-black/5"
        >

          <div className="mx-auto max-w-3xl px-5 py-20 text-center lg:py-28">

            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#a66a3f]">
              Stay inspired
            </p>

            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
              Ideas for a better home.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-black/55">
              Get new arrivals, design
              inspiration and exclusive offers
              delivered straight to your inbox.
            </p>

            <form
              className="mx-auto mt-8 flex max-w-lg flex-col gap-2 sm:flex-row"
              onSubmit={(event) =>
                event.preventDefault()
              }
            >

              <input
                type="email"
                placeholder="Your email address"
                className="min-w-0 flex-1 rounded-full border border-black/10 bg-white px-6 py-4 text-sm outline-none placeholder:text-black/35 focus:border-[#a66a3f]"
              />

              <button
                type="submit"
                className="rounded-full bg-[#20211d] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#a66a3f]"
              >
                Subscribe
              </button>

            </form>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="bg-[#20211d] text-white">

        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">

          <div className="grid gap-10 md:grid-cols-4">

            <div className="md:col-span-2">

              <a
                href="#"
                className="text-2xl font-semibold tracking-[-0.04em]"
              >
                Pj
                <span className="text-[#d7a982]">
                  Furnitures
                </span>
              </a>

              <p className="mt-5 max-w-sm text-sm leading-6 text-white/50">
                Thoughtfully designed furniture
                for spaces that feel distinctly
                yours.
              </p>

            </div>

            <div>

              <h3 className="text-sm font-semibold">
                Explore
              </h3>

              <div className="mt-5 flex flex-col gap-3 text-sm text-white/50">

                <a
                  href="#shop"
                  className="hover:text-white"
                >
                  Shop
                </a>

                <a
                  href="#categories"
                  className="hover:text-white"
                >
                  Categories
                </a>

                <a
                  href="#about"
                  className="hover:text-white"
                >
                  About us
                </a>

              </div>
            </div>

            <div>

              <h3 className="text-sm font-semibold">
                Help
              </h3>

              <div className="mt-5 flex flex-col gap-3 text-sm text-white/50">

                <a
                  href="#contact"
                  className="hover:text-white"
                >
                  Contact
                </a>

                <a
                  href="#"
                  className="hover:text-white"
                >
                  Delivery
                </a>

                <a
                  href="#"
                  className="hover:text-white"
                >
                  Returns
                </a>

              </div>
            </div>

          </div>

          <div className="mt-12 border-t border-white/10 pt-6 text-xs text-white/35">
            © 2026 FurniCasa. All rights reserved.
          </div>

        </div>
      </footer>

      {/* Customer Authentication Modal */}
      {customerAuthOpen && (
        <CustomerAuth
          onLogin={handleCustomerLogin}
          onClose={() =>
            setCustomerAuthOpen(false)
          }
        />
      )}

      {/* Cart */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() =>
          setCartOpen(false)
        }
        cartItems={cartItems}
        onIncrease={increaseQuantity}
        onDecrease={decreaseQuantity}
        onRemove={removeFromCart}
        onCheckout={handleCheckout}
      />

      {checkoutOpen && (
  <Checkout
    cartItems={cartItems}
    onClose={() => setCheckoutOpen(false)}
    onOrderSuccess={() => {
      setCartItems([])
      setCheckoutOpen(false)

      alert('Your order has been placed successfully!')
    }}
  />
)}

    </div>
  )
}

export default App
