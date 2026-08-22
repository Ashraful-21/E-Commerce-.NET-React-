import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth, api } from '../context/AuthContext';
import { AlertCircle, CreditCard, CheckCircle } from 'lucide-react';

export default function Checkout() {
  const { cart, clearCartState, sessionId } = useCart();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  // Form states
  const [guestEmail, setGuestEmail] = useState('');
  const [shippingMethodId, setShippingMethodId] = useState(1);
  const [shippingMethods, setShippingMethods] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('COD'); // 'COD' | 'Card'
  const [paymentToken, setPaymentToken] = useState(''); // Simulated card token
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [discountValue, setDiscountValue] = useState(0);

  // Address states
  const [shipping, setShipping] = useState({
    recipientName: '',
    phoneNumber: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'Bangladesh',
    label: 'Home'
  });

  const [billingSame, setBillingSame] = useState(true);
  const [billing, setBilling] = useState({
    recipientName: '',
    phoneNumber: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'Bangladesh',
    label: 'Billing'
  });

  // Simulated Card input states
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '' });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cart.items.length === 0) {
      navigate('/catalog');
    }
    fetchShippingMethods();
  }, []);

  const fetchShippingMethods = async () => {
    try {
      // Check if shipping methods exist. If not, backend creates default one in service layer anyway.
      // But we will query to let them select if multiple.
      try {
        const response = await api.get('/ShippingMethods');
        setShippingMethods(response.data);
        if (response.data.length > 0) {
          setShippingMethodId(response.data[0].shippingMethodId);
        }
      } catch {
        // Fallback options
        setShippingMethods([
          { shippingMethodId: 1, name: 'Standard Delivery', baseCost: 100, estimatedDaysMin: 3, estimatedDaysMax: 5 }
        ]);
        setShippingMethodId(1);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleInputChange = (e, target = 'shipping') => {
    const { name, value } = e.target;
    if (target === 'shipping') {
      setShipping(prev => ({ ...prev, [name]: value }));
    } else {
      setBilling(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setError('');

    try {
      const response = await api.post('/Coupons/validate', {
        code: couponCode.trim(),
        cartTotal: cart.subtotal
      });
      const data = response.data;
      if (data) {
        setDiscountValue(data.discountAmount);
        setDiscountPercent(data.discountType === 'Percentage' ? data.discountValue : 0);
        setError('');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Invalid or expired coupon code.');
      setDiscountValue(0);
      setDiscountPercent(0);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validations
    if (!token && !guestEmail) {
      setError('Please provide an email address for guest checkout.');
      setLoading(false);
      return;
    }

    if (paymentMethod === 'Card' && (!card.number || !card.cvv)) {
      setError('Please fill in card details for payment.');
      setLoading(false);
      return;
    }

    const selectedShippingMethod = shippingMethods.find(m => m.shippingMethodId === shippingMethodId);
    const shippingCost = selectedShippingMethod ? selectedShippingMethod.baseCost : 100;

    const payload = {
      guestEmail: token ? null : guestEmail,
      shippingAddress: shipping,
      billingAddress: billingSame ? null : billing,
      shippingMethodId: shippingMethodId,
      couponCode: couponCode || null,
      paymentMethod: paymentMethod,
      paymentToken: paymentMethod === 'Card' ? 'tok_simulated' : null,
      sessionId: token ? null : sessionId
    };

    try {
      const response = await api.post('/Orders', payload);
      const createdOrder = response.data;
      clearCartState();
      navigate('/order-confirmation', { state: { order: createdOrder } });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Could not complete order. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  const activeShipping = shippingMethods.find(m => m.shippingMethodId === shippingMethodId);
  const shippingCost = activeShipping ? activeShipping.baseCost : 100;
  const tax = Math.round(cart.subtotal * 0.05, 2);
  const total = cart.subtotal + shippingCost + tax - discountValue;

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2.5rem' }}>Checkout & Payment</h1>

      {error && (
        <div className="glass-panel" style={{
          padding: '1rem 1.5rem',
          background: 'rgba(239, 68, 68, 0.1)',
          borderColor: 'rgba(239, 68, 68, 0.2)',
          color: '#ef4444',
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '2rem'
        }}>
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap' }}>
        {/* Left Side: Inputs */}
        <div style={{ flex: '1 1 600px', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Guest Checkout Info */}
          {!token && (
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Contact Information (Guest Checkout)
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Email Address</label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="your-email@example.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  required
                />
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  We will send your order confirmation and tracking details to this email address.
                </p>
              </div>
            </div>
          )}

          {/* Shipping Address */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Shipping Address</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Recipient Name</label>
                <input type="text" name="recipientName" className="input-field" value={shipping.recipientName} onChange={handleInputChange} required />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Phone Number</label>
                <input type="text" name="phoneNumber" className="input-field" value={shipping.phoneNumber} onChange={handleInputChange} required />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', gridColumn: 'span 2' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Street Address (Line 1)</label>
                <input type="text" name="line1" className="input-field" value={shipping.line1} onChange={handleInputChange} required />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', gridColumn: 'span 2' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Apartment, suite, unit etc. (Line 2 - Optional)</label>
                <input type="text" name="line2" className="input-field" value={shipping.line2} onChange={handleInputChange} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>City</label>
                <input type="text" name="city" className="input-field" value={shipping.city} onChange={handleInputChange} required />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>State / Division</label>
                <input type="text" name="state" className="input-field" value={shipping.state} onChange={handleInputChange} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Postal / Zip Code</label>
                <input type="text" name="postalCode" className="input-field" value={shipping.postalCode} onChange={handleInputChange} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Country</label>
                <input type="text" name="country" className="input-field" value={shipping.country} onChange={handleInputChange} readOnly />
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                id="billingSame"
                checked={billingSame}
                onChange={() => setBillingSame(!billingSame)}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
              <label htmlFor="billingSame" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                Billing Address is the same as Shipping Address
              </label>
            </div>
          </div>

          {/* Billing Address (if not same) */}
          {!billingSame && (
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Billing Address</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Recipient Name</label>
                  <input type="text" name="recipientName" className="input-field" value={billing.recipientName} onChange={(e) => handleInputChange(e, 'billing')} required />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Phone Number</label>
                  <input type="text" name="phoneNumber" className="input-field" value={billing.phoneNumber} onChange={(e) => handleInputChange(e, 'billing')} required />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', gridColumn: 'span 2' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Street Address (Line 1)</label>
                  <input type="text" name="line1" className="input-field" value={billing.line1} onChange={(e) => handleInputChange(e, 'billing')} required />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', gridColumn: 'span 2' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Apartment, suite, unit etc. (Line 2 - Optional)</label>
                  <input type="text" name="line2" className="input-field" value={billing.line2} onChange={(e) => handleInputChange(e, 'billing')} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>City</label>
                  <input type="text" name="city" className="input-field" value={billing.city} onChange={(e) => handleInputChange(e, 'billing')} required />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>State / Division</label>
                  <input type="text" name="state" className="input-field" value={billing.state} onChange={(e) => handleInputChange(e, 'billing')} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Postal / Zip Code</label>
                  <input type="text" name="postalCode" className="input-field" value={billing.postalCode} onChange={(e) => handleInputChange(e, 'billing')} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Country</label>
                  <input type="text" name="country" className="input-field" value={billing.country} onChange={(e) => handleInputChange(e, 'billing')} readOnly />
                </div>
              </div>
            </div>
          )}

          {/* Payment Method */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Payment Method</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* COD */}
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '1rem',
                border: paymentMethod === 'COD' ? '2px solid var(--accent)' : '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                background: paymentMethod === 'COD' ? 'rgba(16, 185, 129, 0.05)' : 'transparent',
                transition: 'var(--transition-smooth)'
              }}>
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <div>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Cash on Delivery (COD)</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Pay cash when your shipment arrives at your doorstep.</p>
                </div>
              </label>

              {/* Card */}
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '1rem',
                border: paymentMethod === 'Card' ? '2px solid var(--accent)' : '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                background: paymentMethod === 'Card' ? 'rgba(16, 185, 129, 0.05)' : 'transparent',
                transition: 'var(--transition-smooth)'
              }}>
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'Card'}
                  onChange={() => setPaymentMethod('Card')}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Credit / Debit Card</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Pay securely via simulated Stripe gateway integration.</p>
                  </div>
                  <CreditCard size={24} style={{ color: 'var(--text-secondary)' }} />
                </div>
              </label>

              {/* Card form fields */}
              {paymentMethod === 'Card' && (
                <div style={{
                  padding: '1.25rem',
                  border: '1px dashed var(--border)',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-primary)',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '1rem',
                  marginTop: '0.5rem'
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', gridColumn: 'span 3' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Card Number</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="4242 4242 4242 4242"
                      value={card.number}
                      onChange={(e) => setCard({ ...card, number: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Expiry</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="MM/YY"
                      value={card.expiry}
                      onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>CVV</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="123"
                      value={card.cvv}
                      onChange={(e) => setCard({ ...card, cvv: e.target.value })}
                    />
                  </div>
                  <div style={{ gridColumn: 'span 3', display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 600 }}>
                    <CheckCircle size={14} /> Sandbox test mode active. Enter any details to confirm.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Order Summary */}
        <div style={{ width: '380px', flexShrink: 0 }}>
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'sticky', top: '100px' }}>
            <h2 style={{ fontSize: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>Order Summary</h2>
            
            {/* Items scroll list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '200px', overflowY: 'auto' }}>
              {cart.items.map(item => (
                <div key={item.variantId} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', fontSize: '0.875rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', overflow: 'hidden' }}>
                    <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{item.quantity}x</span>
                    <span style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.productName}</span>
                  </div>
                  <span style={{ fontWeight: 600, flexShrink: 0 }}>৳{(item.totalPrice).toLocaleString()}</span>
                </div>
              ))}
            </div>

            {/* Coupon Code Input */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
              <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Coupon Code (e.g. SAVE10)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  style={{ padding: '0.5rem' }}
                />
                <button type="submit" className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>Apply</button>
              </form>
            </div>

            {/* Calculations */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', justifyBehavior: 'space-between', justifyContent: 'space-between' }}>
                <span>Subtotal</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>৳{(cart.subtotal).toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyBehavior: 'space-between', justifyContent: 'space-between' }}>
                <span>Shipping Method</span>
                <select
                  value={shippingMethodId}
                  onChange={(e) => setShippingMethodId(parseInt(e.target.value))}
                  style={{ color: 'var(--text-primary)', fontWeight: 600, borderBottom: '1px dashed var(--accent)', cursor: 'pointer', fontSize: '0.85rem' }}
                >
                  {shippingMethods.map(m => (
                    <option key={m.shippingMethodId} value={m.shippingMethodId}>{m.name} (+৳{m.baseCost})</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', justifyBehavior: 'space-between', justifyContent: 'space-between' }}>
                <span>Tax (5% VAT)</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>৳{(tax).toLocaleString()}</span>
              </div>
              {discountValue > 0 && (
                <div style={{ display: 'flex', justifyBehavior: 'space-between', justifyContent: 'space-between', color: 'var(--accent)' }}>
                  <span>Discount {discountPercent > 0 && `(${discountPercent}%)`}</span>
                  <span style={{ fontWeight: 700 }}>-৳{(discountValue).toLocaleString()}</span>
                </div>
              )}
              
              <div style={{
                borderTop: '1px solid var(--border)',
                paddingTop: '1rem',
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.15rem',
                color: 'var(--text-primary)',
                fontWeight: 800
              }}>
                <span>Total Amount</span>
                <span style={{ color: 'var(--accent)' }}>৳{(total).toLocaleString()}</span>
              </div>
            </div>

            {/* Place Order Button */}
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '1rem', marginTop: '0.5rem' }}
              disabled={loading}
            >
              {loading ? 'Processing Order...' : 'Place Order Now'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
