import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle, Calendar, ShieldCheck, ShoppingBag } from 'lucide-react';

export default function OrderConfirmation() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="container" style={{ padding: '6rem 2rem', textAlign: 'center' }}>
        <h2>No order found.</h2>
        <Link to="/catalog" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Back to Shop</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '700px', paddingBottom: '6rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="glass-panel" style={{ padding: '3rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
        <CheckCircle size={64} style={{ color: 'var(--accent)' }} />
        
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Thank You for Your Order!</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Your order has been placed successfully. A confirmation email was sent to{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{order.guestEmail || 'your registered account email'}</strong>.
          </p>
        </div>

        {/* Order Info Cards */}
        <div style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginTop: '1.5rem'
        }}>
          <div style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', background: 'var(--bg-secondary)', textAlign: 'left' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Order Number</span>
            <h3 style={{ fontSize: '1rem', marginTop: '0.25rem', fontFamily: 'monospace' }}>{order.orderNumber}</h3>
          </div>
          <div style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', background: 'var(--bg-secondary)', textAlign: 'left' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Invoice Number</span>
            <h3 style={{ fontSize: '1rem', marginTop: '0.25rem', fontFamily: 'monospace' }}>{order.invoiceNumber || 'INV-PENDING'}</h3>
          </div>
          <div style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', background: 'var(--bg-secondary)', textAlign: 'left' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total Amount</span>
            <h3 style={{ fontSize: '1.1rem', marginTop: '0.25rem', color: 'var(--accent)' }}>৳{(order.totalAmount).toLocaleString()}</h3>
          </div>
        </div>

        {/* Delivery Details */}
        <div style={{ width: '100%', borderTop: '1px solid var(--border)', paddingTop: '1.5rem', textAlign: 'left' }}>
          <h3 style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>Shipping Details</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            <strong>Recipient:</strong> {order.shippingAddress.recipientName} <br />
            <strong>Phone:</strong> {order.shippingAddress.phoneNumber} <br />
            <strong>Address:</strong> {order.shippingAddress.line1}, {order.shippingAddress.line2 ? `${order.shippingAddress.line2}, ` : ''}{order.shippingAddress.city}, {order.shippingAddress.country}
          </p>
        </div>

        {/* Action Button */}
        <div style={{ display: 'flex', gap: '1rem', width: '100%', marginTop: '1rem' }}>
          <Link to="/catalog" className="btn btn-secondary" style={{ flex: 1 }}>
            Continue Shopping
          </Link>
          <Link to={`/dashboard?orderNumber=${order.orderNumber}`} className="btn btn-primary" style={{ flex: 1 }}>
            Track Order
          </Link>
        </div>
      </div>
    </div>
  );
}
