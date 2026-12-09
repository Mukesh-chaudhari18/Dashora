import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight, Clock3, Leaf, ShieldCheck, Sparkles } from 'lucide-react';
import { categories, products } from '../data/products.js';
import ProductCard from '../components/ProductCard.jsx';

function Hero({ onShop }) {
  return (
    <section className="hero-section">
      <div className="hero-grid-pattern" />
      <div className="hero-content">
        <motion.div className="hero-kicker" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <span className="kicker-spark">✳</span> YOUR NEIGHBOURHOOD, ON THE MOVE
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.55 }}>
          Everything you need.<br /><span>Before you even wait.</span>
        </motion.h1>
        <motion.p className="hero-copy" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}>
          Your daily favourites, farm-fresh picks, and little cravings — delivered to your door in about 10 minutes.
        </motion.p>
        <motion.div className="hero-actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
          <button className="button button-lime hero-shop-button" onClick={onShop}>Shop the good stuff <ArrowRight size={18} /></button>
          <span className="hero-delivery-note"><span><Clock3 size={15} /></span> At your door in ~10 min</span>
        </motion.div>
        <div className="hero-trust"><span><ShieldCheck size={15} /> Handpicked quality</span><i /> <span><Leaf size={15} /> Fresh, always</span></div>
      </div>
      <div className="hero-art">
        <div className="hero-sun" />
        <div className="hero-image-frame">
          <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1100&q=88" alt="Fresh colourful groceries at a market" />
          <div className="hero-image-shade" />
          <span className="hero-image-label"><span>✳</span> GOODNESS, GATHERED</span>
        </div>
        <motion.div className="floating-note note-top" animate={{ y: [0, -7, 0], rotate: [0, 1, 0] }} transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}>
          <span className="note-icon note-lime"><Sparkles size={17} /></span><span><b>Fresh picks</b><small>picked for today</small></span>
        </motion.div>
        <motion.div className="floating-note note-bottom" animate={{ y: [0, 6, 0], rotate: [0, -1, 0] }} transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}>
          <span className="note-icon note-orange">⚡</span><span><b>10 min</b><small>and you're smiling</small></span>
        </motion.div>
        <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
      </div>
      <a className="hero-scroll" href="#categories"><span>SCROLL TO THE GOOD STUFF</span><ArrowDown size={14} /></a>
    </section>
  );
}

function CategorySection({ selected, onSelect }) {
  return (
    <section className="categories-section section-wrap" id="categories">
      <div className="section-heading category-heading"><div><span className="eyebrow">A LITTLE BIT OF EVERYTHING</span><h2>Shop by <em>craving.</em></h2></div><p>Good things are only a tap away.</p></div>
      <div className="category-list">
        {categories.map((category, index) => (
          <motion.button
            key={category.name}
            className={`category-card tone-${category.tone}${selected === category.name ? ' category-active' : ''}`}
            onClick={() => onSelect(selected === category.name ? '' : category.name)}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.97 }}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.04 }}
          >
            <span className="category-icon">{category.icon}</span><span className="category-name">{category.name}</span><ArrowUpRight className="category-arrow" size={15} />
          </motion.button>
        ))}
      </div>
    </section>
  );
}

function PromoBanner() {
  return (
    <section className="promo-wrap section-wrap" id="story">
      <div className="promo-banner">
        <div className="promo-copy"><span className="eyebrow">A LITTLE MORE JOY, A LITTLE LESS WAIT</span><h2>Fresh picks.<br /><em>Crazy quick delivery.</em></h2><p>Good food tastes even better when it shows up right on time.</p><a href="#shop">Meet your new favourites <ArrowRight size={15} /></a></div>
        <div className="promo-image"><img src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1000&q=85" alt="A table filled with colourful fresh food" loading="lazy" /><div className="promo-stamp"><span>FRESH</span><b>✳</b><span>AS CAN BE</span></div></div>
        <div className="promo-mark">✳</div>
      </div>
    </section>
  );
}

function ProductSection({ query, selectedCategory, onClear }) {
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = !selectedCategory || product.category === selectedCategory;
      const matchesQuery = !normalized || `${product.name} ${product.category} ${product.detail}`.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [query, selectedCategory]);

  return (
    <section className="products-section section-wrap" id="shop">
      <div className="section-heading products-heading">
        <div><span className="eyebrow">{query || selectedCategory ? 'JUST WHAT YOU’RE LOOKING FOR' : 'THE NEIGHBOURHOOD FAVOURITES'}</span><h2>{query ? <>Results for <em>“{query}”</em></> : selectedCategory ? <>{selectedCategory}<em>, picked fresh.</em></> : <>Popular <em>near you.</em></>}</h2></div>
        <span className="results-count">{filtered.length} lovely finds</span>
      </div>
      {filtered.length ? (
        <div className="product-grid">
          {filtered.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
        </div>
      ) : (
        <div className="no-results"><span>🔎</span><h3>No matches just yet</h3><p>Try another search or explore all the good stuff.</p><button className="button button-dark" onClick={onClear}>Show all products <ArrowRight size={16} /></button></div>
      )}
    </section>
  );
}

export default function Home({ query, onClearQuery }) {
  const [selectedCategory, setSelectedCategory] = useState('');
  const clearFilters = () => { setSelectedCategory(''); onClearQuery(); };
  const shop = () => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <main>
      <Hero onShop={shop} />
      <div className="benefit-strip"><span><Clock3 size={17} /><b>10-minute delivery</b><i>·</i> from your local Dashora</span><span><Leaf size={17} /><b>Freshness first</b><i>·</i> every single order</span><span><Sparkles size={17} /><b>Good prices</b><i>·</i> no funny business</span></div>
      <CategorySection selected={selectedCategory} onSelect={setSelectedCategory} />
      <PromoBanner />
      <ProductSection query={query} selectedCategory={selectedCategory} onClear={clearFilters} />
      <section className="closing-note section-wrap"><span className="closing-star">✳</span><p>Forgot something? <em>We’re already on our way.</em></p><span className="closing-sub">Your corner shop, with a little extra magic.</span></section>
    </main>
  );
}
