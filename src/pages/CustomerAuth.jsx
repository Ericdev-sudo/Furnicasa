import { useState } from 'react'

const API_URL = 'http://localhost:5000/api'

function CustomerAuth({ onLogin, onClose }) {
  const [mode, setMode] = useState('login')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const endpoint =
        mode === 'login'
          ? `${API_URL}/auth/customer-login`
          : `${API_URL}/auth/register`

      const body =
        mode === 'login'
          ? {
              email,
              password,
            }
          : {
              name,
              email,
              phone,
              password,
            }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Something went wrong'
        )
      }

      localStorage.setItem(
        'furnicasaCustomerToken',
        data.token
      )

      localStorage.setItem(
        'furnicasaCustomer',
        JSON.stringify(data.user)
      )

      setSuccess(data.message)

      if (onLogin) {
        onLogin(data.user)
      }

      setTimeout(() => {
        onClose()
      }, 500)
    } catch (error) {
      console.error('Customer authentication error:', error)

      setError(
        error.message ||
          'Unable to connect to FurniCasa server'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 px-5 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-3xl bg-[#f7f5f0] p-7 shadow-2xl sm:p-9">
        
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-lg transition hover:bg-black hover:text-white"
        >
          ×
        </button>

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a66a3f]">
          FurniCasa
        </p>

        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
          {mode === 'login'
            ? 'Welcome back'
            : 'Create your account'}
        </h2>

        <p className="mt-2 text-sm leading-6 text-black/50">
          {mode === 'login'
            ? 'Sign in to continue shopping and manage your orders.'
            : 'Create an account to make checkout faster and easier.'}
        </p>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-7 space-y-4"
        >
          {mode === 'register' && (
            <>
              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Full name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  placeholder="Your full name"
                  required
                  className="w-full rounded-xl border border-black/10 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#a66a3f]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Phone number
                </label>

                <input
                  type="tel"
                  value={phone}
                  onChange={(event) =>
                    setPhone(event.target.value)
                  }
                  placeholder="0712345678"
                  required
                  className="w-full rounded-xl border border-black/10 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#a66a3f]"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-2 block text-xs font-semibold">
              Email address
            </label>

            <input
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="you@example.com"
              required
              className="w-full rounded-xl border border-black/10 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#a66a3f]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="At least 6 characters"
              required
              minLength={6}
              className="w-full rounded-xl border border-black/10 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#a66a3f]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#20211d] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#a66a3f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
          </button>
        </form>

        <div className="mt-6 border-t border-black/10 pt-5 text-center text-sm">
          {mode === 'login' ? (
            <p>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register')
                  setError('')
                  setSuccess('')
                }}
                className="font-semibold text-[#a66a3f]"
              >
                Create one
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login')
                  setError('')
                  setSuccess('')
                }}
                className="font-semibold text-[#a66a3f]"
              >
                Sign in
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default CustomerAuth