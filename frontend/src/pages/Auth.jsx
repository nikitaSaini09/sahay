import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Auth() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-earth-beige">
      <div className="w-full max-w-md bg-earth-linen border border-earth-sand rounded-2xl p-8 transition-luxury">
        <Link to="/" className="font-serif text-2xl text-brand-moss block text-center mb-6">
          SAHAY
        </Link>
        <h2 className="font-serif text-xl text-center text-brand-moss mb-6">
          {isRegister ? 'Create your account' : 'Welcome back'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-sm text-brand-moss mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-earth-sand bg-earth-beige focus:outline-none focus:border-brand-sage transition-luxury"
                required
              />
            </div>
          )}
          <div>
            <label className="block text-sm text-brand-moss mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-earth-sand bg-earth-beige focus:outline-none focus:border-brand-sage transition-luxury"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-brand-moss mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-earth-sand bg-earth-beige focus:outline-none focus:border-brand-sage transition-luxury"
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{typeof error === 'string' ? error : JSON.stringify(error)}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-brand-sage text-white font-medium transition-luxury hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? 'Please wait...' : isRegister ? 'Register' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm mt-6 text-brand-moss/70">
          {isRegister ? 'Already have an account?' : 'New to SAHAY?'}{' '}
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="text-brand-emerald font-medium transition-luxury hover:underline"
          >
            {isRegister ? 'Sign in' : 'Create account'}
          </button>
        </p>
        <p className="text-center text-xs mt-4 text-brand-moss/50">
          Demo: demo@sahay.com / demo123
        </p>
      </div>
    </div>
  );
}
