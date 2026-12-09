import { useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Checkout from './pages/Checkout.jsx';
import Confirmation from './pages/Confirmation.jsx';

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const [query, setQuery] = useState('');
  const location = useLocation();
  const standalone = location.pathname === '/checkout' || location.pathname === '/confirmation';

  return (
    <>
      {!standalone && <Header onOpenCart={() => setCartOpen(true)} query={query} onQueryChange={setQuery} />}
      <Routes>
        <Route path="/" element={<><Home query={query} onClearQuery={() => setQuery('')} /><Footer /></>} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/confirmation" element={<Confirmation />} />
        <Route path="*" element={<><Home query={query} onClearQuery={() => setQuery('')} /><Footer /></>} />
      </Routes>
      {!standalone && <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />}
    </>
  );
}
