import { useState } from 'react';
import './loginPage.css';

function LoginPage({ onLogin }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');

    if (!formData.email.trim() || !formData.password) {
      setMessage('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await onLogin({
        email: formData.email.trim(),
        password: formData.password,
      });
    } catch (error) {
      const errorMessage =
        error.response && error.response.data && error.response.data.message
          ? error.response.data.message
          : 'Could not connect to the backend server.';
      setMessage(errorMessage);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="loginPage">
      <section className="loginPageContainer">
        <h1>Sign in</h1>
        <p className="login-subtitle">Use your administrator or student account.</p>
        {message && <p className="login-message" role="alert">{message}</p>}
        <form onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            className="email"
            type="email"
            autoComplete="username"
            required
            value={formData.email}
            onChange={(event) =>
              setFormData({ ...formData, email: event.target.value })
            }
          />
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            className="password"
            type="password"
            autoComplete="current-password"
            required
            value={formData.password}
            onChange={(event) =>
              setFormData({ ...formData, password: event.target.value })
            }
          />
          <button type="submit" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  );
}

export default LoginPage;
