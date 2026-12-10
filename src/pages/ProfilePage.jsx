import { useEffect, useState } from 'react';
import { ArrowLeft, Check, LogOut, MapPin, ShieldCheck, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Brand } from '../components/Header.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProfilePage() {
  const { user, signOut, updateProfile } = useAuth();
  const [details, setDetails] = useState({ name: user.name, phone: user.phone, address: user.address || '' });
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setDetails({ name: user.name, phone: user.phone, address: user.address || '' });
  }, [user]);

  const updateField = (event) => {
    setDetails((current) => ({ ...current, [event.target.name]: event.target.value }));
    setMessage('');
    setError('');
  };

  const saveDetails = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await updateProfile(details);
      setMessage('Your details are saved and ready for next time.');
    } catch (requestError) {
      setError(requestError.message || 'We couldn’t save your details.');
    } finally {
      setSaving(false);
    }
  };

  const logOut = async () => {
    setSigningOut(true);
    setError('');
    try {
      await signOut();
    } catch (requestError) {
      setError(requestError.message || 'We couldn’t sign you out.');
      setSigningOut(false);
    }
  };

  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const joined = new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <main className="profile-page">
      <div className="profile-topbar"><Brand /><Link to="/" className="back-link"><ArrowLeft size={16} /> Back to the shop</Link></div>
      <div className="profile-heading"><span className="eyebrow">YOUR DASHORA</span><h1>Your corner, <em>your way.</em></h1><p>Keep your details fresh for your next quick delivery.</p></div>
      <div className="profile-layout">
        <aside className="profile-summary">
          <div className="profile-avatar">{initials}</div>
          <h2>{user.name}</h2><p>{user.email}</p>
          <span className="profile-member"><Check size={13} /> Member since {joined}</span>
          <div className="profile-summary-note"><ShieldCheck size={17} /><span>Your account details are stored securely on this DASHORA server.</span></div>
          <button type="button" className="profile-signout" onClick={logOut} disabled={signingOut}><LogOut size={16} /> {signingOut ? 'Signing out…' : 'Sign out'}</button>
        </aside>
        <section className="profile-form-card">
          <div className="profile-card-heading"><span><UserRound size={18} /></span><div><h2>Personal details</h2><p>Update how we can reach you.</p></div></div>
          {message && <div className="profile-success" role="status"><Check size={15} />{message}</div>}
          {error && <div className="auth-alert" role="alert">{error}</div>}
          <form className="profile-form" onSubmit={saveDetails}>
            <label className="auth-field">Full name
              <input name="name" value={details.name} onChange={updateField} minLength="2" maxLength="70" autoComplete="name" required />
            </label>
            <label className="auth-field">Email address
              <input value={user.email} disabled readOnly />
              <small>Email address cannot be changed in this version.</small>
            </label>
            <label className="auth-field">Mobile number
              <div className="auth-phone-input"><span>🇮🇳 +91</span><input name="phone" type="tel" inputMode="numeric" value={details.phone} onChange={updateField} pattern="[6-9][0-9]{9}" title="Enter a valid 10-digit Indian mobile number" autoComplete="tel-national" required /></div>
            </label>
            <label className="auth-field">Default delivery address <span className="field-optional">OPTIONAL</span>
              <textarea name="address" value={details.address} onChange={updateField} rows="3" maxLength="240" autoComplete="street-address" placeholder="Flat / house no., building, street, landmark" />
            </label>
            <div className="profile-address-note"><MapPin size={15} /> Use this address to speed up future checkout forms.</div>
            <button className="button button-lime profile-save" type="submit" disabled={saving}>{saving ? 'Saving your details…' : <>Save changes <Check size={16} /></>}</button>
          </form>
        </section>
      </div>
      <footer className="auth-footer">DASHORA · Freshness meets speed <span>✳</span></footer>
    </main>
  );
}
