import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, AlertTriangle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function ResetPassword() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [validLink, setValidLink] = useState(null)
  const { updatePassword } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setValidLink(!!session)
    })
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const { error } = await updatePassword(password)
    if (error) setError(error.message)
    else navigate('/login')
  }

  if (validLink === false) {
    return (
      <div className="min-h-screen bg-white text-black flex items-center justify-center px-4">
        <div className="w-full max-w-sm text-center">
          <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center mb-4 mx-auto">
            <AlertTriangle size={20} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold">Invalid reset link</h1>
          <p className="text-gray-500 text-sm mt-1 mb-6">
            This password reset link is missing or invalid
          </p>
          <div className="border border-gray-200 rounded-2xl p-5 text-sm text-gray-600 mb-4">
            The link you used appears to be incomplete. Please request a new password reset email.
          </div>
          <Link to="/forgot-password" className="text-violet text-sm font-semibold">
            Request a new link
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white text-black flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center mb-4">
            <Lock size={20} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold">Set new password</h1>
        </div>
        <div className="border border-gray-200 rounded-2xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold mb-1 block">New password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-gray-300 rounded-xl py-2.5 px-3 text-sm"
              />
            </div>
            {error && <p className="text-red-500 text-xs">{error}</p>}
            <button
              type="submit"
              className="w-full bg-black text-white rounded-xl py-2.5 text-sm font-semibold"
            >
              Update password
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
