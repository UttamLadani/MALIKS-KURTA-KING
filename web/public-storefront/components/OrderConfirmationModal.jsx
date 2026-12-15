import { Check, PackageCheck } from 'lucide-react';
import Button from '../../shared-ui/components/Button.jsx';
import Modal from '../../shared-ui/components/Modal.jsx';

const money = (amount) => `₹${amount.toLocaleString('en-IN')}`;

export default function OrderConfirmationModal({ order, onClose, onViewOrders }) {
  return (
    <Modal open onClose={onClose} title="Your order is in" className="order-confirmation-modal">
      <div className="order-confirmation">
        <span className="order-confirmation__icon"><Check size={24} /></span>
        <p className="eyebrow">MADE WITH INTENTION</p>
        <h3>Thank you for choosing us.</h3>
        <p>Your order has been placed. We’ll collect payment when it arrives at your door.</p>
        <div className="order-confirmation__summary">
          <div><span>Order number</span><strong>{order.orderNumber}</strong></div>
          <div><span>Total due on delivery</span><strong>{money(order.total)}</strong></div>
          <div><span>Delivery to</span><strong>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</strong></div>
          <div><span>Payment</span><strong>Cash on delivery</strong></div>
        </div>
        <Button className="form-submit" onClick={onViewOrders}><PackageCheck size={17} /> View your orders</Button>
        <button className="confirmation-continue" onClick={onClose}>Continue exploring</button>
      </div>
    </Modal>
  );
}
