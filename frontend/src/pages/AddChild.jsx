import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function AddChild() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [observations, setObservations] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/children', {
        name,
        date_of_birth: dob,
        profile_type: 'stable',
        initial_observations: observations || null,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to add child');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="font-serif text-3xl text-brand-moss mb-6">Register a Child</h1>
      <form
        onSubmit={handleSubmit}
        className="bg-earth-linen border border-earth-sand rounded-2xl p-6 space-y-4"
      >
        <div>
          <label className="block text-sm text-brand-moss mb-1">Child&apos;s name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-4 py-2 rounded-lg border border-earth-sand bg-earth-beige focus:outline-none focus:border-brand-sage transition-luxury"
          />
        </div>
        <div>
          <label className="block text-sm text-brand-moss mb-1">Date of birth</label>
          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            required
            className="w-full px-4 py-2 rounded-lg border border-earth-sand bg-earth-beige focus:outline-none focus:border-brand-sage transition-luxury"
          />
        </div>
        <div>
          <label className="block text-sm text-brand-moss mb-1">Initial observations</label>
          <textarea
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            rows={4}
            placeholder="Describe your child's typical social play, eye contact, and responses to their name..."
            className="w-full px-4 py-2 rounded-lg border border-earth-sand bg-earth-beige focus:outline-none focus:border-brand-sage transition-luxury"
          />
        </div>
        {error && <p className="text-sm text-red-600">{String(error)}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-full bg-brand-sage text-white font-medium transition-luxury hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? 'Saving...' : 'Add Child'}
        </button>
      </form>
    </div>
  );
}
