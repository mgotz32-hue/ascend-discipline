import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const { resetPassword } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const { error } = await resetPassword(email)
    if (error) setError(error.message)
    else setSent(true)
  }

  return (
    <div className="min-h-screen bg-white text-black flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center mb-4">
            <Mail size={20} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold">Reset password</h1>
          <p className="text-gray-500 text-sm mt-1">We'll send you a link to reset it</p>
        </div>

        <div className="border border-gray-200 rounded-2xl p-6">
          {sent ? (
            <p className="text-sm text-center text-green-600">
              Falls die E-Mail existiert, wurde ein Link gesendet. Prüfe dein Postfach.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold mb-1 block">Email address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full border border-gray-300 rounded-xl py-2.5 pl-9 pr-3 text-sm"
                  />
                </div>
              </div>
              {error && <p className="text-red-500 text-xs">{error}</p>}
              <button
                type="submit"
                className="w-full bg-black text-white rounded-xl py-2.5 text-sm font-semibold"
              >
                Send reset link
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-sm mt-5">
          <Link to="/login" className="text-gray-500">
            ← Back to log in
          </Link>
        </p>
      </div>
    </div>
  )
}
