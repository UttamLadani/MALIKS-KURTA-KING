import { useEffect, useState } from 'react';
import { ArrowRight, LogOut, PackageCheck, UserRound } from 'lucide-react';
import Button from '../../shared-ui/components/Button.jsx';
import Modal from '../../shared-ui/components/Modal.jsx';
import { apiRequest } from '../services/api.js';

const money = (amount) => `₹${amount.toLocaleString('en-IN')}`;

function displayDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AccountModal({ session, onClose, onSignOut, onContinueShopping }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/api/v1/orders', { token: session.token })
      .then((result) => { if (active) setOrders(result.orders); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [session.token]);

  return (
    <Modal open onClose={onClose} title="Your account" className="account-modal account-dashboard">
      <div className="account-welcome">
        <span><UserRound size={20} /></span>
        <div><p className="eyebrow">GOOD TO SEE YOU</p><h3>{session.user.name}</h3><p>{session.user.email}</p></div>
        <button className="account-signout" onClick={onSignOut}><LogOut size={15} /> Sign out</button>
      </div>
      <div className="account-orders-heading"><div><p className="eyebrow">THE GOOD THINGS, ORDERED</p><h3>Your orders</h3></div><span>{orders.length}</span></div>
      {loading ? <p className="account-loading">Loading your orders…</p> : error ? <div className="account-error" role="alert">{error}</div> : orders.length ? (
        <div className="account-order-list">{orders.map((order) => (
          <article className="account-order" key={order._id}>
            <div className="account-order__top"><strong>{order.orderNumber || 'Order received'}</strong><span className={`order-status order-status--${order.status}`}>{order.status}</span></div>
            <p>{displayDate(order.createdAt)} · {order.items.reduce((count, item) => count + item.quantity, 0)} {order.items.reduce((count, item) => count + item.quantity, 0) === 1 ? 'piece' : 'pieces'}</p>
            <div className="account-order__bottom"><span>{order.items.map((item) => `${item.name} (${item.size})`).join(', ')}</span><strong>{money(order.total ?? (order.subtotal || 0) + (order.shippingFee || 0))}</strong></div>
            <small>Cash on delivery · {order.paymentStatus === 'paid' ? 'Paid' : 'Payment due on delivery'}</small>
          </article>
        ))}</div>
      ) : (
        <div className="account-empty"><PackageCheck size={29} /><h3>Your first order starts here.</h3><p>When you find a piece you love, your order details will be waiting here.</p><Button variant="outline" onClick={onContinueShopping}>Explore the collection <ArrowRight size={16} /></Button></div>
      )}
    </Modal>
  );
}
