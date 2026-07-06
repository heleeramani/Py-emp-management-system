import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Sparkles, User, Mail, Lock, ArrowRight } from 'lucide-react'
import { Input } from '../components/Input'
import { Button } from '../components/Button'
import { register } from '../api/auth'
import { getErrorMessage } from '../api/client'

export function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register({ name, email, password, role: 'admin' })
      setSuccess(true)
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">
      <div className="w-full max-w-md animate-fade-in">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-500/30">
            <Sparkles size={28} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Create admin account</h1>
          <p className="mt-2 text-slate-500">
            Set up your organization. You can add employees after signing in.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          {success ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-6 text-center">
              <p className="font-semibold text-emerald-700">Admin account created!</p>
              <p className="mt-1 text-sm text-emerald-600">Redirecting to login...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div className="relative">
                <User className="absolute left-3.5 top-[38px] text-slate-400" size={18} />
                <Input
                  label="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  required
                  className="pl-11"
                />
              </div>

              <div className="relative">
                <Mail className="absolute left-3.5 top-[38px] text-slate-400" size={18} />
                <Input
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  className="pl-11"
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3.5 top-[38px] text-slate-400" size={18} />
                <Input
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  required
                  minLength={6}
                  className="pl-11"
                />
              </div>

              <Button type="submit" loading={loading} className="w-full" size="lg">
                Create admin account
                <ArrowRight size={18} />
              </Button>
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
