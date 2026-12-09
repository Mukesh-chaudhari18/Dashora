import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

const money = (amount) => `₹${amount.toLocaleString('en-IN')}`;

export default function CartDrawer({ open, onClose }) {
  const { items, itemCount, subtotal, deliveryFee, total, addItem, decreaseItem, removeItem } = useCart();

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button className="drawer-backdrop" aria-label="Close cart" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Your cart" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.28 }}>
            <div className="drawer-header">
              <div><span className="eyebrow">YOUR BAG</span><h2>Your cart <span>({itemCount})</span></h2></div>
              <button className="icon-button" onClick={onClose} aria-label="Close cart"><X /></button>
            </div>
            {items.length === 0 ? (
              <div className="empty-cart">
                <div className="empty-cart-art"><ShoppingBag size={42} /></div>
                <h3>Your bag is taking a breather</h3>
                <p>Add a few fresh favourites and we’ll be on our way.</p>
                <button className="button button-dark" onClick={onClose}>Explore products <ArrowRight size={17} /></button>
              </div>
            ) : (
              <>
                <div className="cart-free-note">{deliveryFee === 0 ? 'You’ve unlocked free delivery!' : `Add ${money(Math.max(0, 499 - subtotal))} more for free delivery`}</div>
                <div className="cart-items-list">
                  {items.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <div className="cart-item-photo"><span>{item.icon}</span><img src={item.image} alt="" onError={(event) => { event.currentTarget.style.display = 'none'; }} /></div>
                      <div className="cart-item-copy"><strong>{item.name}</strong><span>{item.detail}</span><b>{money(item.price * item.quantity)}</b></div>
                      <div className="cart-item-actions">
                        <div className="quantity-control">
                          <button aria-label={`Decrease ${item.name}`} onClick={() => decreaseItem(item.id)}><Minus size={13} /></button>
                          <span>{item.quantity}</span>
                          <button aria-label={`Increase ${item.name}`} onClick={() => addItem(item.id)}><Plus size={13} /></button>
                        </div>
                        <button className="remove-item" aria-label={`Remove ${item.name}`} onClick={() => removeItem(item.id)}><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-summary">
                  <div><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
                  <div><span>Delivery fee</span><strong>{deliveryFee === 0 ? <em>FREE</em> : money(deliveryFee)}</strong></div>
                  <div className="summary-total"><span>Total</span><strong>{money(total)}</strong></div>
                  <Link className="button button-lime checkout-link" to="/checkout" onClick={onClose}>Continue to checkout <ArrowRight size={18} /></Link>
                  <p className="cart-demo-note">Demo checkout · no payment collected</p>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
