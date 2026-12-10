import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Box, ClipboardList, LogOut, PackagePlus, RefreshCw, Save, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../lib/api.js';
import './admin.css';

const money = (amount) => `₹${amount.toLocaleString('en-IN')}`;
const statusOptions = ['placed', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

function ProductEditor({ product, onCancel, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const body = {
      name: form.get('name'),
      detail: form.get('detail'),
      category: form.get('category'),
      price: Number(form.get('price')),
      icon: form.get('icon'),
      image: form.get('image'),
      active: form.get('active') === 'on',
      stock: Number(form.get('stock')),
      lowStockThreshold: Number(form.get('lowStockThreshold')),
    };
    try {
      const route = product ? `/api/products/${product.id}` : '/api/products';
      await apiRequest(route, { method: product ? 'PUT' : 'POST', body });
      onSaved();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-modal-backdrop" role="presentation">
      <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="product-editor-title">
        <div className="admin-modal-title"><div><span>CATALOGUE</span><h2 id="product-editor-title">{product ? 'Edit product' : 'Add a product'}</h2></div><button onClick={onCancel} aria-label="Close"><X size={20} /></button></div>
        {error && <p className="admin-error"><AlertCircle size={16} />{error}</p>}
        <form onSubmit={save}>
          <div className="admin-form-grid">
            <label>Name<input name="name" defaultValue={product?.name} minLength="2" maxLength="90" required /></label>
            <label>Category<input name="category" defaultValue={product?.category} minLength="2" maxLength="80" required /></label>
            <label className="admin-span-two">Detail<input name="detail" defaultValue={product?.detail} minLength="2" maxLength="160" required /></label>
            <label>Price (₹)<input name="price" type="number" min="0" max="100000" defaultValue={product?.price} required /></label>
            <label>Icon<input name="icon" defaultValue={product?.icon} maxLength="12" /></label>
            <label>Stock<input name="stock" type="number" min="0" max="100000" defaultValue={product?.stock ?? 0} required /></label>
            <label>Low-stock threshold<input name="lowStockThreshold" type="number" min="0" max="100000" defaultValue={product?.lowStockThreshold ?? 5} required /></label>
            <label className="admin-span-two">Image URL<input name="image" type="url" defaultValue={product?.image} maxLength="500" /></label>
            <label className="admin-checkbox"><input name="active" type="checkbox" defaultChecked={product ? product.active : true} /> Active in catalogue</label>
          </div>
          <div className="admin-modal-actions"><button type="button" className="admin-button admin-button-secondary" onClick={onCancel}>Cancel</button><button className="admin-button admin-button-primary" disabled={saving}><Save size={16} />{saving ? 'Saving…' : 'Save product'}</button></div>
        </form>
      </section>
    </div>
  );
}

function AdminWorkspace({ user, signOut }) {
  const [tab, setTab] = useState('catalogue');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [catalogue, orderResponse] = await Promise.all([
        apiRequest('/api/products?includeInactive=1'),
        apiRequest('/api/orders'),
      ]);
      setProducts(catalogue.products);
      setOrders(orderResponse.orders);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const lowStock = useMemo(() => products.filter((product) => product.active && product.stock <= product.lowStockThreshold).length, [products]);

  const toggleActive = async (product) => {
    setError('');
    try {
      if (product.active) {
        await apiRequest(`/api/products/${product.id}`, { method: 'DELETE' });
      } else {
        await apiRequest(`/api/products/${product.id}`, {
          method: 'PUT',
          body: { ...product, active: true },
        });
      }
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const updateStatus = async (id, status) => {
    setError('');
    try {
      await apiRequest(`/api/orders/${id}/status`, { method: 'PATCH', body: { status } });
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="admin-page">
      <header className="admin-header">
        <Link className="admin-brand" to="/"><span>D</span><b>DASHORA</b></Link>
        <div><span className="admin-user">{user.name}</span><button onClick={signOut}><LogOut size={15} /> Sign out</button></div>
      </header>
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <span>WORKSPACE</span>
          <button className={tab === 'catalogue' ? 'active' : ''} onClick={() => setTab('catalogue')}><Box size={18} />Catalogue</button>
          <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}><ClipboardList size={18} />Orders</button>
          <Link to="/"><ArrowLeft size={16} /> Storefront</Link>
        </aside>
        <section className="admin-content">
          <div className="admin-page-heading">
            <div><span className="admin-kicker">DASHORA CONTROL</span><h1>{tab === 'catalogue' ? 'Catalogue & inventory' : 'Order management'}</h1><p>{tab === 'catalogue' ? 'Keep products fresh, visible, and in stock.' : 'Review orders and move fulfilment forward.'}</p></div>
            <div>
              {tab === 'catalogue' && <button className="admin-button admin-button-primary" onClick={() => setEditor('new')}><PackagePlus size={16} /> Add product</button>}
              <button className="admin-button admin-button-secondary" onClick={load}><RefreshCw size={16} /> Refresh</button>
            </div>
          </div>
          {error && <p className="admin-error"><AlertCircle size={16} />{error}</p>}
          {loading ? <div className="admin-loading">Loading workspace…</div> : tab === 'catalogue' ? (
            <>
              <div className="admin-stats"><div><span>Products</span><strong>{products.length}</strong></div><div><span>Active</span><strong>{products.filter((product) => product.active).length}</strong></div><div><span>Low stock</span><strong>{lowStock}</strong></div></div>
              <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody>
                {products.map((product) => <tr key={product.id}><td><div className="admin-product"><span>{product.icon || '🛍️'}</span><div><strong>{product.name}</strong><small>{product.detail}</small></div></div></td><td>{product.category}</td><td>{money(product.price)}</td><td><b className={product.stock <= product.lowStockThreshold ? 'low-stock' : ''}>{product.stock}</b><small> / {product.lowStockThreshold} min</small></td><td><span className={`admin-status ${product.active ? 'active' : 'inactive'}`}>{product.active ? 'Active' : 'Inactive'}</span></td><td><button onClick={() => setEditor(product)}>Edit</button><button onClick={() => toggleActive(product)}>{product.active ? 'Deactivate' : 'Activate'}</button></td></tr>)}
              </tbody></table></div>
            </>
          ) : (
            <div className="admin-orders">
              {orders.length === 0 ? <div className="admin-empty"><ClipboardList size={28} /><h2>No orders yet</h2><p>Orders placed through checkout will appear here.</p></div> : orders.map((order) => (
                <article className="admin-order" key={order.id}>
                  <div className="admin-order-top"><div><span>ORDER {order.id}</span><h2>{order.customerName}</h2><p>{order.phone} · {order.address}</p></div><strong>{money(order.total)}</strong></div>
                  <div className="admin-order-items">{order.items.map((item) => <span key={item.productId}>{item.quantity}× {item.name}</span>)}</div>
                  <label>Status<select value={order.status} onChange={(event) => updateStatus(order.id, event.target.value)}>{statusOptions.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}</select></label>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
      {editor && <ProductEditor product={editor === 'new' ? null : editor} onCancel={() => setEditor(null)} onSaved={async () => { setEditor(null); await load(); }} />}
    </main>
  );
}

export default function AdminDashboard() {
  const { user, status, signOut } = useAuth();
  if (status === 'loading') return <main className="admin-access"><span>Loading admin workspace…</span></main>;
  if (!user || user.role !== 'admin') {
    return (
      <main className="admin-access">
        <span className="admin-access-mark">D</span>
        <h1>Administrator access</h1>
        <p>Sign in with the account configured as the DASHORA administrator.</p>
        <Link className="admin-button admin-button-primary" to="/sign-in" state={{ from: { pathname: '/admin' } }}>Sign in to continue</Link>
        <Link className="admin-back" to="/"><ArrowLeft size={15} /> Back to storefront</Link>
      </main>
    );
  }
  return <AdminWorkspace user={user} signOut={signOut} />;
}
