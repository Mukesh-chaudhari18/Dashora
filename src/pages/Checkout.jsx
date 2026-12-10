import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Clock3, MapPin, ShieldCheck } from 'lucide-react';
import { Brand } from '../components/Header.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { apiRequest } from '../lib/api.js';

const money = (amount) => `₹${amount.toLocaleString('en-IN')}`;

export default function Checkout() {
  const { items, itemCount, subtotal, deliveryFee, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [deliveryDetails, setDeliveryDetails] = useState({ name: '', phone: '', address: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    setDeliveryDetails((current) => ({
      name: current.name || user.name,
      phone: current.phone || user.phone,
      address: current.address || user.address || '',
    }));
  }, [user]);

  const updateDeliveryDetail = (event) => {
    setDeliveryDetails((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const placeOrder = async (event) => {
    event.preventDefault();
    setFormError('');
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    setSubmitting(true);
    const data = Object.fromEntries(new FormData(form));
    try {
      const response = await apiRequest('/api/orders', {
        method: 'POST',
        body: {
          name: data.name.trim(),
          phone: data.phone.trim(),
          address: data.address.trim(),
          items: items.map(({ id, quantity }) => ({ id, quantity })),
        },
      });
      const order = {
        id: response.order.id,
        name: data.name.trim(),
        phone: data.phone.trim(),
        address: data.address.trim(),
        items: items.map(({ id, name, detail, price, quantity, icon, image }) => ({ id, name, detail, price, quantity, icon, image })),
        total: response.order.total,
        placedAt: response.order.createdAt,
      };
      sessionStorage.setItem('dashora-last-order', JSON.stringify(order));
      clearCart();
      navigate('/confirmation', { state: { order } });
    } catch (error) {
      setFormError(error.message || 'We couldn’t place this demo order. Please try again.');
      setSubmitting(false);
      console.error('Unable to place the demo order.', error);
    }
  };

  if (items.length === 0) {
    return <main className="checkout-empty"><div className="checkout-empty-card"><span>🛍️</span><h1>Your bag’s looking a little light.</h1><p>Add some fresh favourites before heading to checkout.</p><Link className="button button-lime" to="/">Explore the shop <ArrowRight size={17} /></Link></div></main>;
  }

  return (
    <main className="checkout-page">
      <div className="checkout-top"><Brand /><Link to="/" className="back-link"><ArrowLeft size={16} /> Back to shopping</Link></div>
      <div className="checkout-intro"><span className="eyebrow">ONE LAST THING</span><h1>Make it <em>yours.</em></h1><p>Tell us where to bring all the good stuff.</p></div>
      <form className="checkout-layout" onSubmit={placeOrder}>
        <div className="checkout-form-column">
          <section className="checkout-panel">
            <div className="checkout-panel-title"><span className="step-number">01</span><div><h2>Delivery details</h2><p>Just the essentials, please.</p></div></div>
            <label className="field-label">Your name<input name="name" autoComplete="name" placeholder="e.g. Aanya Sharma" value={deliveryDetails.name} onChange={updateDeliveryDetail} minLength="2" maxLength="70" required /></label>
            <label className="field-label">Mobile number<div className="phone-input"><span>🇮🇳 &nbsp;+91</span><input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" value={deliveryDetails.phone} onChange={updateDeliveryDetail} pattern="[6-9][0-9]{9}" title="Enter a valid 10-digit Indian mobile number" required /></div></label>
            <label className="field-label">Delivery address<textarea name="address" autoComplete="street-address" rows="3" placeholder="Flat / house no., building, street, landmark" value={deliveryDetails.address} onChange={updateDeliveryDetail} minLength="8" maxLength="240" required /></label>
            <div className="address-hint"><MapPin size={15} /><span>Delivering to <b>Indiranagar, Bengaluru</b></span><span className="demo-tag">DEMO AREA</span></div>
          </section>
          <div className="demo-disclaimer"><ShieldCheck size={18} /><p><strong>This is a demo checkout.</strong> No payment will be collected and no actual delivery will be initiated.</p></div>
          {formError && <p className="form-error" role="alert">{formError}</p>}
        </div>
        <aside className="order-summary-panel">
          <div className="summary-panel-heading"><h2>Your little haul</h2><span>{itemCount} items</span></div>
          <div className="checkout-items">
            {items.map((item) => <div className="checkout-product" key={item.id}><span className="checkout-product-emoji">{item.icon}<i>{item.quantity}</i></span><div><strong>{item.name}</strong><small>{item.detail}</small></div><b>{money(item.price * item.quantity)}</b></div>)}
          </div>
          <div className="summary-lines"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Delivery fee</span><b>{deliveryFee === 0 ? <em>FREE</em> : money(deliveryFee)}</b></div><div className="summary-grand-total"><span>Total to pay</span><b>{money(total)}</b></div></div>
          <div className="delivery-estimate"><span><Clock3 size={17} /></span><div><strong>At your door in ~10 minutes</strong><small>That’s not a typo. We’re quick.</small></div><Check size={16} /></div>
          <button className="button button-lime place-order-button" type="submit" disabled={submitting}>{submitting ? 'Placing your demo order…' : <>Place demo order <ArrowRight size={18} /></>}</button>
          <p className="checkout-secure">No payment details needed · Just for demonstration</p>
        </aside>
      </form>
      <footer className="checkout-footer">DASHORA · Freshness meets speed <span>✳</span></footer>
    </main>
  );
}
