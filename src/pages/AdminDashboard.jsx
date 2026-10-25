import { useEffect, useState } from 'react'

const API_URL = 'http://localhost:5000/api/products'

const EMPTY_FORM = {
  name: '',
  category: 'Sofas',
  description: '',
  price: '',
  stock: '',
  image: '',
  available: true,
  featured: false,
}

function AdminDashboard({ admin, onLogout }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  const [formData, setFormData] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  // ==========================================
  // FETCH PRODUCTS
  // ==========================================

  const fetchProducts = async () => {
    try {
      setLoading(true)

      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`)
      }

      const data = await response.json()

      if (data.success) {
        setProducts(Array.isArray(data.products) ? data.products : [])
      } else {
        throw new Error(data.message || 'Failed to load products')
      }
    } catch (error) {
      console.error('Failed to load products:', error)
      alert(`Failed to load products: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  // ==========================================
  // FORM HANDLING
  // ==========================================

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const resetForm = () => {
    setFormData({ ...EMPTY_FORM })
    setEditingProduct(null)
    setShowForm(false)
  }

  // ==========================================
  // ADD PRODUCT
  // ==========================================

  const handleAddProduct = () => {
    setFormData({ ...EMPTY_FORM })
    setEditingProduct(null)
    setShowForm(true)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // ==========================================
  // EDIT PRODUCT
  // ==========================================

  const handleEditProduct = (product) => {
    setEditingProduct(product)

    setFormData({
      name: product.name || '',
      category: product.category || 'Sofas',
      description: product.description || '',
      price: product.price ?? '',
      stock: product.stock ?? '',
      image: product.image || '',
      available: product.available !== false,
      featured: product.featured === true,
    })

    setShowForm(true)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // ==========================================
  // SAVE PRODUCT
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault()

    const trimmedName = formData.name.trim()
    const price = Number(formData.price)
    const stock = Number(formData.stock)

    if (!trimmedName) {
      alert('Please enter a product name.')
      return
    }

    if (
      formData.price === '' ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      alert('Please enter a valid price.')
      return
    }

    if (
      formData.stock === '' ||
      !Number.isFinite(stock) ||
      stock < 0
    ) {
      alert('Please enter a valid stock quantity.')
      return
    }

    try {
      setSaving(true)

      const productData = {
        name: trimmedName,
        category: formData.category,
        description: formData.description.trim(),
        price,
        stock,
        image: formData.image.trim(),
        available: formData.available,
        featured: formData.featured,
      }

      let response

      if (editingProduct) {
        response = await fetch(
          `${API_URL}/${editingProduct._id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData),
          }
        )
      } else {
        response = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(productData),
        })
      }

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Failed to save product'
        )
      }

      alert(
        editingProduct
          ? 'Product updated successfully.'
          : 'Product added successfully.'
      )

      resetForm()

      await fetchProducts()
    } catch (error) {
      console.error('Failed to save product:', error)

      alert(
        `Failed to save product: ${
          error.message || 'Unknown error'
        }`
      )
    } finally {
      setSaving(false)
    }
  }

  // ==========================================
  // DELETE PRODUCT
  // ==========================================

  const handleDeleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    )

    if (!confirmed) {
      return
    }

    try {
      setDeletingId(product._id)

      const response = await fetch(
        `${API_URL}/${product._id}`,
        {
          method: 'DELETE',
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Failed to delete product'
        )
      }

      setProducts((currentProducts) =>
        currentProducts.filter(
          (item) => item._id !== product._id
        )
      )

      alert('Product deleted successfully.')
    } catch (error) {
      console.error('Failed to delete product:', error)

      alert(
        `Failed to delete product: ${
          error.message || 'Unknown error'
        }`
      )
    } finally {
      setDeletingId(null)
    }
  }

  // ==========================================
  // INVENTORY STATISTICS
  // ==========================================

  const totalStock = products.reduce(
    (total, product) =>
      total + Number(product.stock || 0),
    0
  )

  const lowStock = products.filter(
    (product) =>
      Number(product.stock || 0) > 0 &&
      Number(product.stock || 0) <= 5
  ).length

  const outOfStock = products.filter(
    (product) => Number(product.stock || 0) === 0
  ).length

  const availableProducts = products.filter(
    (product) =>
      product.available !== false &&
      Number(product.stock || 0) > 0
  ).length

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="min-h-screen bg-[#f7f5f0]">
      {/* HEADER */}

      <header className="border-b border-black/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a66a3f]">
              FurniCasa
            </p>

            <h1 className="text-xl font-semibold">
              Admin Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-black/50 sm:block">
              {admin?.name || 'Administrator'}
            </span>

            <button
              type="button"
              onClick={onLogout}
              className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium transition hover:bg-black hover:text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* MAIN */}

      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* TITLE */}

        <div className="mb-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a66a3f]">
                Inventory management
              </p>

              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">
                Manage your furniture
              </h2>

              <p className="mt-2 text-sm text-black/50">
                Add, edit and manage products in your
                FurniCasa store.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddProduct}
              className="rounded-full bg-[#20211d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#a66a3f]"
            >
              + Add Product
            </button>
          </div>
        </div>

        {/* STATISTICS */}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-black/50">
              Total Products
            </p>

            <p className="mt-3 text-4xl font-semibold">
              {products.length}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-black/50">
              Total Stock
            </p>

            <p className="mt-3 text-4xl font-semibold">
              {totalStock}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-black/50">
              Available
            </p>

            <p className="mt-3 text-4xl font-semibold">
              {availableProducts}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-black/50">
              Low / Out of Stock
            </p>

            <p
              className={`mt-3 text-4xl font-semibold ${
                lowStock + outOfStock > 0
                  ? 'text-red-600'
                  : ''
              }`}
            >
              {lowStock + outOfStock}
            </p>
          </div>
        </div>

        {/* PRODUCT FORM */}

        {showForm && (
          <div className="mt-10 rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a66a3f]">
                  {editingProduct
                    ? 'Edit inventory'
                    : 'New inventory'}
                </p>

                <h3 className="mt-2 text-2xl font-semibold">
                  {editingProduct
                    ? 'Edit Product'
                    : 'Add New Product'}
                </h3>

                <p className="mt-1 text-sm text-black/50">
                  {editingProduct
                    ? 'Update the product information below.'
                    : 'Add a new furniture product to your store.'}
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/10 text-xl transition hover:bg-black hover:text-white disabled:opacity-50"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid gap-5 md:grid-cols-2"
            >
              {/* NAME */}

              <div>
                <label
                  htmlFor="product-name"
                  className="text-sm font-medium"
                >
                  Product Name
                </label>

                <input
                  id="product-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Modern 3-Seater Sofa"
                  className="mt-2 w-full rounded-xl border border-black/10 bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#a66a3f]"
                  required
                />
              </div>

              {/* CATEGORY */}

              <div>
                <label
                  htmlFor="product-category"
                  className="text-sm font-medium"
                >
                  Category
                </label>

                <select
                  id="product-category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-xl border border-black/10 bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#a66a3f]"
                >
                  <option value="Sofas">Sofas</option>
                  <option value="Chairs">Chairs</option>
                  <option value="Tables">Tables</option>
                  <option value="Beds">Beds</option>
                  <option value="Wardrobes">Wardrobes</option>
                  <option value="Desks">Desks</option>
                  <option value="Cabinets">Cabinets</option>
                  <option value="Dining">Dining</option>
                  <option value="Office">Office</option>
                  <option value="Outdoor">Outdoor</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* PRICE */}

              <div>
                <label
                  htmlFor="product-price"
                  className="text-sm font-medium"
                >
                  Price (KSh)
                </label>

                <input
                  id="product-price"
                  type="number"
                  name="price"
                  min="0"
                  step="1"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="85000"
                  className="mt-2 w-full rounded-xl border border-black/10 bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#a66a3f]"
                  required
                />
              </div>

              {/* STOCK */}

              <div>
                <label
                  htmlFor="product-stock"
                  className="text-sm font-medium"
                >
                  Stock Quantity
                </label>

                <input
                  id="product-stock"
                  type="number"
                  name="stock"
                  min="0"
                  step="1"
                  value={formData.stock}
                  onChange={handleChange}
                  placeholder="10"
                  className="mt-2 w-full rounded-xl border border-black/10 bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#a66a3f]"
                  required
                />
              </div>

              {/* IMAGE */}

              <div className="md:col-span-2">
                <label
                  htmlFor="product-image"
                  className="text-sm font-medium"
                >
                  Product Image URL
                </label>

                <input
                  id="product-image"
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="https://example.com/furniture.jpg"
                  className="mt-2 w-full rounded-xl border border-black/10 bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#a66a3f]"
                />

                <p className="mt-2 text-xs text-black/40">
                  Enter a direct URL to the product image.
                </p>
              </div>

              {/* DESCRIPTION */}

              <div className="md:col-span-2">
                <label
                  htmlFor="product-description"
                  className="text-sm font-medium"
                >
                  Description
                </label>

                <textarea
                  id="product-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe the furniture..."
                  className="mt-2 w-full resize-none rounded-xl border border-black/10 bg-[#f7f5f0] px-4 py-3 text-sm outline-none focus:border-[#a66a3f]"
                />
              </div>

              {/* CHECKBOXES */}

              <div className="flex flex-wrap gap-6 md:col-span-2">
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    name="available"
                    checked={formData.available}
                    onChange={handleChange}
                    className="h-4 w-4 accent-[#a66a3f]"
                  />

                  <span>Available for sale</span>
                </label>

                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    name="featured"
                    checked={formData.featured}
                    onChange={handleChange}
                    className="h-4 w-4 accent-[#a66a3f]"
                  />

                  <span>Featured product</span>
                </label>
              </div>

              {/* BUTTONS */}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end md:col-span-2">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-full border border-black/10 px-6 py-3 text-sm font-semibold transition hover:bg-[#f3f1ec] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-[#20211d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#a66a3f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? 'Saving...'
                    : editingProduct
                      ? 'Update Product'
                      : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* PRODUCTS */}

        <div className="mt-10 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-black/10 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-lg font-semibold">
                Products
              </h3>

              <p className="mt-1 text-sm text-black/50">
                Current furniture inventory
              </p>
            </div>

            <button
              type="button"
              onClick={fetchProducts}
              disabled={loading}
              className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium transition hover:bg-black hover:text-white disabled:opacity-50"
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {/* LOADING */}

          {loading ? (
            <div className="p-10 text-center text-sm text-black/50">
              Loading products...
            </div>
          ) : products.length === 0 ? (
            <div className="p-10 text-center">
              <div className="text-5xl">🛋️</div>

              <h4 className="mt-4 font-semibold">
                No products yet
              </h4>

              <p className="mt-2 text-sm text-black/50">
                Add your first furniture product to get started.
              </p>

              <button
                type="button"
                onClick={handleAddProduct}
                className="mt-5 rounded-full bg-[#20211d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66a3f]"
              >
                Add Your First Product
              </button>
            </div>
          ) : (
            <div className="divide-y divide-black/10">
              {products.map((product) => {
                const stock = Number(product.stock || 0)
                const isAvailable =
                  product.available !== false && stock > 0
                const isLowStock =
                  stock > 0 && stock <= 5

                return (
                  <div
                    key={product._id}
                    className="flex flex-col gap-5 px-6 py-5 lg:flex-row lg:items-center lg:justify-between"
                  >
                    {/* PRODUCT INFO */}

                    <div className="flex min-w-0 items-center gap-4">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#e8e4dc]">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name || 'Product'}
                            className="h-full w-full object-cover"
                            onError={(event) => {
                              event.currentTarget.style.display =
                                'none'
                              event.currentTarget.parentElement.innerHTML =
                                '<div class="flex h-full w-full items-center justify-center text-2xl">🛋️</div>'
                            }}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-2xl">
                            🛋️
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          {product.name}
                        </p>

                        <p className="mt-1 text-xs uppercase tracking-wider text-black/40">
                          {product.category || 'Other'}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">
                          {product.featured && (
                            <span className="rounded-full bg-[#f1dfd1] px-2.5 py-1 text-[10px] font-semibold text-[#a66a3f]">
                              Featured
                            </span>
                          )}

                          {isAvailable ? (
                            <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-700">
                              Available
                            </span>
                          ) : (
                            <span className="rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-semibold text-red-700">
                              {stock === 0
                                ? 'Out of stock'
                                : 'Unavailable'}
                            </span>
                          )}

                          {isLowStock && (
                            <span className="rounded-full bg-yellow-50 px-2.5 py-1 text-[10px] font-semibold text-yellow-700">
                              Low stock
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* PRICE / STOCK / ACTIONS */}

                    <div className="flex flex-wrap items-center gap-6 lg:justify-end">
                      <div>
                        <p className="text-xs text-black/40">
                          Price
                        </p>

                        <p className="mt-1 font-semibold">
                          KSh{' '}
                          {Number(
                            product.price || 0
                          ).toLocaleString()}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-black/40">
                          Stock
                        </p>

                        <p
                          className={`mt-1 font-semibold ${
                            stock === 0 || isLowStock
                              ? 'text-red-600'
                              : ''
                          }`}
                        >
                          {stock}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        {/* EDIT */}

                        <button
                          type="button"
                          onClick={() =>
                            handleEditProduct(product)
                          }
                          className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium transition hover:bg-black hover:text-white"
                        >
                          Edit
                        </button>

                        {/* DELETE */}

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteProduct(product)
                          }
                          disabled={
                            deletingId === product._id
                          }
                          className="rounded-full border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === product._id
                            ? 'Deleting...'
                            : 'Delete'}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default AdminDashboard