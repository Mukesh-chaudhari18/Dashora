import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Check, Clock3, MapPin, PackageCheck } from 'lucide-react';
import { Brand } from '../components/Header.jsx';

const money = (amount) => `₹${amount.toLocaleString('en-IN')}`;

export default function Confirmation() {
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);

  useEffect(() => {
    if (order) return;
    try {
      const saved = sessionStorage.getItem('dashora-last-order');
      if (saved) setOrder(JSON.parse(saved));
    } catch (error) {
      console.error('Unable to load the demo order confirmation.', error);
    }
  }, [order]);

  if (!order) {
    return <main className="confirmation-empty"><Brand /><div><span>🧺</span><h1>No order to show just yet.</h1><p>Your demo order confirmation will appear here after checkout.</p><Link className="button button-lime" to="/">Back to the shop <ArrowRight size={17} /></Link></div></main>;
  }

  return (
    <main className="confirmation-page">
      <div className="confirmation-top"><Brand /><span className="confirmation-demo">DEMO ORDER · NO DELIVERY</span></div>
      <section className="confirmation-card">
        <div className="confirmation-confetti"><span>✳</span><span>✦</span><span>✳</span></div>
        <div className="success-icon"><Check size={30} strokeWidth={2.5} /></div>
        <span className="eyebrow">THAT WAS QUICK, RIGHT?</span>
        <h1>All set, {order.name.split(' ')[0]}<em>.</em></h1>
        <p className="confirmation-subtitle">Your demo order is in. In the real world, we’d be getting your good stuff ready now.</p>
        <div className="order-id"><span>DEMO ORDER ID</span><strong>{order.id}</strong></div>
        <div className="confirmation-estimate"><div><span><Clock3 size={19} /></span><div><strong>Estimated delivery</strong><small>About 10 minutes</small></div></div><div><span><MapPin size={19} /></span><div><strong>Delivering to</strong><small>{order.address}</small></div></div></div>
        <div className="confirmation-order-list"><div className="confirmation-list-title"><h2>Your order</h2><PackageCheck size={18} /></div>
          {order.items.map((item) => <div className="confirmation-product" key={item.id}><span>{item.icon}</span><div><strong>{item.name}</strong><small>{item.quantity} × {money(item.price)}</small></div><b>{money(item.price * item.quantity)}</b></div>)}
          <div className="confirmation-total"><span>Total</span><strong>{money(order.total)}</strong></div>
        </div>
        <div className="confirmation-notice"><span>ⓘ</span><p><strong>Friendly reminder:</strong> this is a portfolio demo. No payment was taken and nothing is being delivered.</p></div>
        <Link className="button button-dark confirmation-continue" to="/">Back to DASHORA <ArrowRight size={17} /></Link>
      </section>
      <footer className="confirmation-footer">Good things, right around the corner. <span>✳</span></footer>
    </main>
  );
}
