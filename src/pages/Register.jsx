import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus, Mail, Lock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signUp, signInWithGoogle } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password !== confirm) {
      setError('Passwörter stimmen nicht überein')
      return
    }
    setLoading(true)
    const { error } = await signUp(email, password)
    setLoading(false)
    if (error) {
      setError(error.message)
    } else {
      navigate('/')
    }
  }

  return (
    <div className="min-h-screen bg-white text-black flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center mb-4">
            <UserPlus size={20} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="text-gray-500 text-sm mt-1">Sign up to get started</p>
        </div>

        <div className="border border-gray-200 rounded-2xl p-6">
          <button
            onClick={signInWithGoogle}
            className="w-full flex items-center justify-center gap-2 border border-gray-300 rounded-xl py-2.5 text-sm font-medium hover:bg-gray-50 transition"
          >
            <svg width="16" height="16" viewBox="0 0 16 16">
              <path fill="#4285F4" d="M15.68 8.18c0-.54-.05-1.06-.14-1.56H8v2.96h4.3c-.19 1-.75 1.85-1.6 2.42v2h2.6c1.52-1.4 2.4-3.46 2.4-5.82z"/>
              <path fill="#34A853" d="M8 16c2.16 0 3.97-.72 5.3-1.94l-2.6-2.02c-.72.48-1.64.77-2.7.77-2.08 0-3.84-1.4-4.47-3.29H.85v2.07C2.17 14.2 4.9 16 8 16z"/>
              <path fill="#FBBC05" d="M3.53 9.52c-.16-.48-.25-.99-.25-1.52s.09-1.04.25-1.52V4.41H.85A7.96 7.96 0 0 0 0 8c0 1.29.31 2.51.85 3.59l2.68-2.07z"/>
              <path fill="#EA4335" d="M8 3.18c1.18 0 2.23.4 3.06 1.2l2.3-2.3C11.97.84 10.16 0 8 0 4.9 0 2.17 1.8.85 4.41l2.68 2.07C4.16 4.58 5.92 3.18 8 3.18z"/>
            </svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">OR</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold mb-1 block">Email</label>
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
            <div>
              <label className="text-xs font-semibold mb-1 block">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-gray-300 rounded-xl py-2.5 pl-9 pr-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block">Confirm Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-gray-300 rounded-xl py-2.5 pl-9 pr-3 text-sm"
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-xs">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {loading ? 'Erstellen...' : 'Create account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-black font-semibold">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
