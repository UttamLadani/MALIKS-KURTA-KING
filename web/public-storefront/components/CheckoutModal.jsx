import { useState } from 'react';
import { Check, LockKeyhole, Truck } from 'lucide-react';
import Button from '../../shared-ui/components/Button.jsx';
import Modal from '../../shared-ui/components/Modal.jsx';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from '../../../shared/storePolicy.js';

const money = (amount) => `₹${amount.toLocaleString('en-IN')}`;

export default function CheckoutModal({ user, cart, onClose, onPlaceOrder, submitting, error }) {
  const [address, setAddress] = useState({
    name: user.name || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    phone: '',
  });
  const items = Object.values(cart);
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;

  function updateAddress(event) {
    setAddress((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submit(event) {
    event.preventDefault();
    onPlaceOrder(address);
  }

  return (
    <Modal open onClose={onClose} title="Delivery details" className="checkout-modal">
      <div className="checkout-layout">
        <form className="store-form checkout-form" onSubmit={submit}>
          <div className="checkout-section-title"><span>01</span><div><h3>Where should we send it?</h3><p>We’ll deliver your order with care.</p></div></div>
          <label>Full name<input name="name" autoComplete="name" value={address.name} onChange={updateAddress} maxLength={80} required /></label>
          <label>Address line 1<input name="line1" autoComplete="address-line1" value={address.line1} onChange={updateAddress} maxLength={160} required /></label>
          <label>Address line 2 <span className="optional-label">Optional</span><input name="line2" autoComplete="address-line2" value={address.line2} onChange={updateAddress} maxLength={160} /></label>
          <div className="form-grid">
            <label>City<input name="city" autoComplete="address-level2" value={address.city} onChange={updateAddress} maxLength={80} required /></label>
            <label>State<input name="state" autoComplete="address-level1" value={address.state} onChange={updateAddress} maxLength={80} required /></label>
          </div>
          <div className="form-grid">
            <label>PIN code<input name="postalCode" inputMode="numeric" autoComplete="postal-code" value={address.postalCode} onChange={updateAddress} pattern="[1-9][0-9]{5}" title="Enter a 6-digit Indian PIN code" maxLength={6} required /></label>
            <label>Phone<input name="phone" type="tel" inputMode="tel" autoComplete="tel" value={address.phone} onChange={updateAddress} pattern="[0-9+ ]{8,20}" title="Enter a valid phone number" maxLength={20} required /></label>
          </div>
          <div className="checkout-section-title checkout-payment-title"><span>02</span><div><h3>Payment</h3><p>Pay in cash when your order arrives.</p></div></div>
          <div className="payment-choice"><span><span className="payment-radio" /><span><strong>Cash on delivery</strong><small>No online payment is collected on this website.</small></span></span><Check size={18} /></div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <Button type="submit" className="form-submit" disabled={submitting || items.length === 0}>
            {submitting ? 'Placing your order…' : 'Place COD order'} <LockKeyhole size={16} />
          </Button>
          <p className="checkout-privacy"><LockKeyhole size={13} /> Your delivery details are used only to fulfil this order.</p>
        </form>
        <aside className="checkout-summary">
          <p className="eyebrow">YOUR ORDER</p>
          <div className="checkout-items">{items.map(({ product, size, quantity }) => (
            <div className="checkout-item" key={`${product.id}-${size}`}>
              <img src={product.image} alt="" />
              <div><strong>{product.name}</strong><span>Size {size} · Qty {quantity}</span></div>
              <strong>{money(product.price * quantity)}</strong>
            </div>
          ))}</div>
          <div className="checkout-totals">
            <div><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <div><span><Truck size={15} /> Delivery</span><span>{shippingFee ? money(shippingFee) : 'Complimentary'}</span></div>
            <div className="checkout-total"><strong>Total due on delivery</strong><strong>{money(subtotal + shippingFee)}</strong></div>
          </div>
          <p className="checkout-shipping-note">{subtotal >= FREE_SHIPPING_THRESHOLD ? 'Your order qualifies for complimentary shipping.' : `${money(FREE_SHIPPING_THRESHOLD - subtotal)} more for complimentary shipping.`}</p>
        </aside>
      </div>
    </Modal>
  );
}
