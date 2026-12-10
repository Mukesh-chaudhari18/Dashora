import { useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Checkout from './pages/Checkout.jsx';
import Confirmation from './pages/Confirmation.jsx';
import AuthPage from './pages/AuthPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import { useAuth } from './context/AuthContext.jsx';

function AccountRoute() {
  const { status, serviceError, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <main className="auth-loading"><span className="loading-mark">✳</span><p>Checking your account…</p></main>;
  }
  if (status === 'error') {
    return <main className="auth-loading"><span className="loading-mark">!</span><h1>Account service unavailable</h1><p>{serviceError}</p><Link className="button button-dark" to="/sign-in">Go to sign in</Link></main>;
  }
  if (!user) return <Navigate to="/sign-in" state={{ from: location }} replace />;
  return <ProfilePage />;
}

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const [query, setQuery] = useState('');
  const location = useLocation();
  const standalone = ['/checkout', '/confirmation', '/sign-in', '/register', '/account', '/admin'].includes(location.pathname);

  return (
    <>
      {!standalone && <Header onOpenCart={() => setCartOpen(true)} query={query} onQueryChange={setQuery} />}
      <Routes>
        <Route path="/" element={<><Home query={query} onClearQuery={() => setQuery('')} /><Footer /></>} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/confirmation" element={<Confirmation />} />
        <Route path="/sign-in" element={<AuthPage mode="sign-in" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/account" element={<AccountRoute />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="*" element={<><Home query={query} onClearQuery={() => setQuery('')} /><Footer /></>} />
      </Routes>
      {!standalone && <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />}
    </>
  );
}
