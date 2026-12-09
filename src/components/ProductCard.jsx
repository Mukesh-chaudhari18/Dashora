import { motion } from 'framer-motion';
import { Check, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';

export default function ProductCard({ product, index = 0 }) {
  const { addItem, quantityFor } = useCart();
  const quantity = quantityFor(product.id);

  return (
    <motion.article
      className="product-card"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-35px' }}
      transition={{ duration: 0.32, delay: Math.min(index % 4, 3) * 0.045 }}
      whileHover={{ y: -4 }}
      layout
    >
      <div className="product-image-wrap">
        {product.mrp && <span className="discount-tag">{Math.round((1 - product.price / product.mrp) * 100)}% off</span>}
        <span className="image-emoji" aria-hidden="true">{product.icon}</span>
        <img src={product.image} alt={product.name} loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
      </div>
      <div className="product-info">
        <span className="product-detail">{product.detail}</span>
        <h3>{product.name}</h3>
        <div className="product-buy-row">
          <div className="product-price"><strong>₹{product.price}</strong>{product.mrp && <del>₹{product.mrp}</del>}</div>
          <button className={`add-button${quantity ? ' is-added' : ''}`} onClick={() => addItem(product.id)} aria-label={`Add ${product.name} to cart`}>
            {quantity ? <><Check size={14} /> {quantity}</> : <><Plus size={15} /> ADD</>}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
