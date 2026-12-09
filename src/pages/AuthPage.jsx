import { useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck, Sparkles } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Brand } from '../components/Header.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const registering = mode === 'register';
  const { register, signIn, status, serviceError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const destination = location.state?.from?.pathname || '/account';

  const submitForm = async (event) => {
    event.preventDefault();
    setFormError('');
    const formData = new FormData(event.currentTarget);
    const password = formData.get('password');
    if (registering && password !== formData.get('confirmPassword')) {
      setFormError('Those passwords don’t match yet.');
      return;
    }

    setSubmitting(true);
    try {
      const credentials = {
        email: formData.get('email'),
        password,
      };
      if (registering) {
        await register({
          ...credentials,
          name: formData.get('name'),
          phone: formData.get('phone'),
        });
      } else {
        await signIn(credentials);
      }
      navigate(destination, { replace: true });
    } catch (error) {
      setFormError(error.message || 'We couldn’t complete that request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-topbar"><Link to="/" className="back-link"><ArrowLeft size={16} /> Back to DASHORA</Link><span><ShieldCheck size={14} /> PRIVATE & SECURE</span></div>
      <div className="auth-layout">
        <aside className="auth-story">
          <div className="auth-story-pattern" />
          <div className="auth-story-content">
            <span className="auth-story-kicker"><Sparkles size={14} /> A LITTLE MORE PERSONAL</span>
            <h1>Good things,<br /><em>know your name.</em></h1>
            <p>Save your details, make the next order a breeze, and keep all your everyday favourites close.</p>
            <div className="auth-promise"><span>✳</span><div><strong>Your corner shop, remembered.</strong><small>One account for all the good stuff.</small></div></div>
          </div>
          <span className="auth-story-spark">✳</span>
          <div className="auth-story-bottom">FRESHNESS MEETS SPEED <span>·</span> DASHORA</div>
        </aside>

        <section className="auth-card" aria-labelledby="auth-title">
          <Brand />
          <div className="auth-card-heading">
            <span className="eyebrow">{registering ? 'A FRESH START' : 'WELCOME BACK'}</span>
            <h2 id="auth-title">{registering ? <>Make yourself <em>at home.</em></> : <>Good to see <em>you again.</em></>}</h2>
            <p>{registering ? 'Create your Dashora account in a few quick steps.' : 'Sign in and get back to the good stuff.'}</p>
          </div>

          {status === 'error' && <div className="auth-alert" role="alert">{serviceError} Make sure the DASHORA server is running with <code>npm run dev</code>.</div>}
          {formError && <div className="auth-alert" role="alert">{formError}</div>}

          <form className="auth-form" onSubmit={submitForm}>
            {registering && (
              <>
                <label className="auth-field">Full name
                  <input name="name" autoComplete="name" placeholder="e.g. Aanya Sharma" minLength="2" maxLength="70" required />
                </label>
                <label className="auth-field">Mobile number
                  <div className="auth-phone-input"><span>🇮🇳 +91</span><input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" pattern="[6-9][0-9]{9}" title="Enter a valid 10-digit Indian mobile number" required /></div>
                </label>
              </>
            )}
            <label className="auth-field">Email address
              <input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength="254" required />
            </label>
            <label className="auth-field">Password
              <div className="auth-password-wrap">
                <input name="password" type={showPassword ? 'text' : 'password'} autoComplete={registering ? 'new-password' : 'current-password'} placeholder={registering ? 'At least 10 characters' : 'Your password'} minLength={registering ? 10 : 1} maxLength="128" required />
                <button type="button" className="password-visibility" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
            </label>
            {registering && (
              <label className="auth-field">Confirm password
                <input name="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Enter your password again" minLength="10" maxLength="128" required />
              </label>
            )}
            {registering && <p className="password-hint"><ShieldCheck size={14} /> Use 10–128 characters. Your password is never stored in plain text.</p>}
            <button className="button button-lime auth-submit" type="submit" disabled={submitting || status === 'loading'}>
              {submitting ? 'One moment…' : registering ? <>Create my account <ArrowRight size={17} /></> : <>Sign in <ArrowRight size={17} /></>}
            </button>
          </form>

          <div className="auth-switch">
            {registering ? <>Already have an account? <Link to="/sign-in">Sign in</Link></> : <>New to DASHORA? <Link to="/register">Create an account</Link></>}
          </div>
          <p className="auth-privacy-note">Your account is stored locally for this DASHORA installation. No data is sent to a third-party service.</p>
        </section>
      </div>
      <footer className="auth-footer">DASHORA · Freshness meets speed <span>✳</span></footer>
    </main>
  );
}
