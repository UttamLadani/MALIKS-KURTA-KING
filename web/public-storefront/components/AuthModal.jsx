import { useState } from 'react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import Button from '../../shared-ui/components/Button.jsx';
import Modal from '../../shared-ui/components/Modal.jsx';
import { apiRequest } from '../services/api.js';

export default function AuthModal({ onClose, onAuthenticated, checkoutIntent = false }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === 'register';

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await apiRequest(`/api/v1/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify(isRegister ? { name, email, password } : { email, password }),
      });
      onAuthenticated(result);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to sign in right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={isRegister ? 'Join the Malik’s circle' : 'Welcome back'} className="account-modal">
      <div className="auth-intro">
        <span><LockKeyhole size={18} /></span>
        <p>{checkoutIntent ? 'Sign in or create an account to place and track your order.' : 'Your favourites, your orders, all in one thoughtful place.'}</p>
      </div>
      <form className="store-form" onSubmit={handleSubmit}>
        {isRegister && <label>Name<input name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required /></label>}
        <label>Email address<input name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required /></label>
        <label>Password<input name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} minLength={isRegister ? 8 : undefined} required /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <Button type="submit" className="form-submit" disabled={submitting}>
          {submitting ? 'One moment…' : isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={17} />
        </Button>
      </form>
      <p className="auth-switch">
        {isRegister ? 'Already have an account?' : 'New to Malik’s Kurta King?'}
        {' '}
        <button type="button" onClick={() => { setMode(isRegister ? 'login' : 'register'); setError(''); }}>
          {isRegister ? 'Sign in' : 'Create an account'}
        </button>
      </p>
    </Modal>
  );
}
