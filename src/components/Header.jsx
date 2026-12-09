import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MapPin, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';

export function Brand({ light = false }) {
  return (
    <Link className={`brand${light ? ' brand-light' : ''}`} to="/" aria-label="Dashora home">
      <span className="brand-mark" aria-hidden="true"><span /></span>
      <span className="brand-word">DASHORA<span className="brand-dot">.</span></span>
    </Link>
  );
}

export default function Header({ onOpenCart, query, onQueryChange }) {
  const { itemCount } = useCart();
  const [locationOpen, setLocationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (event) => {
    event.preventDefault();
    if (location.pathname !== '/') navigate('/');
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <button className="location-button" onClick={() => { setLocationOpen((open) => !open); setProfileOpen(false); }} aria-expanded={locationOpen}>
          <span className="location-icon"><MapPin size={16} /></span>
          <span className="location-copy"><small>Delivering to</small><strong>Indiranagar, Bengaluru</strong></span>
          <span className="location-chevron">⌄</span>
        </button>
        {locationOpen && (
          <div className="location-popover">
            <strong><MapPin size={17} /> Your delivery location</strong>
            <p>Indiranagar, Bengaluru, Karnataka 560038</p>
            <span>Demo location · service available</span>
          </div>
        )}
        {profileOpen && (
          <div className="profile-popover">
            <strong>👋 Shopping as a guest</strong>
            <p>Your demo cart is saved on this device.</p>
            <span>Customer accounts are planned for a future release.</span>
          </div>
        )}
        <form className="search-form" role="search" onSubmit={handleSearch}>
          <Search size={19} />
          <input
            type="search"
            placeholder="Search milk, snacks, fresh fruits..."
            aria-label="Search products"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
          />
          {query && <button className="clear-search" type="button" aria-label="Clear search" onClick={() => onQueryChange('')}><X size={16} /></button>}
          <button className="search-submit" type="submit" aria-label="Search">Search</button>
        </form>
        <div className="delivery-pill"><span className="delivery-pulse" /> <strong>10 min</strong><small>delivery</small></div>
        <button className="profile-button" onClick={() => { setProfileOpen((open) => !open); setLocationOpen(false); }} aria-label="Guest profile" aria-expanded={profileOpen}><UserRound size={20} /></button>
        <button className="cart-button" onClick={onOpenCart} aria-label={`Open cart, ${itemCount} items`}>
          <ShoppingBag size={20} /><span>Cart</span>
          {itemCount > 0 && <span className="cart-count">{itemCount > 99 ? '99+' : itemCount}</span>}
        </button>
      </div>
    </header>
  );
}
