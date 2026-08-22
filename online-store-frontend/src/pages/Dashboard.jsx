import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth, api } from '../context/AuthContext';
import { Package, Calendar, Clock, MapPin, Truck, CheckSquare, Search } from 'lucide-react';

export default function Dashboard() {
  const { user, token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  
  // Wishlist states
  const [wishlist, setWishlist] = useState([]);
  const [loadingWishlist, setLoadingWishlist] = useState(false);

  // Tracking states
  const [trackNumber, setTrackNumber] = useState(searchParams.get('orderNumber') || '');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [loadingTrack, setLoadingTrack] = useState(false);
  const [trackError, setTrackError] = useState('');

  useEffect(() => {
    if (token) {
      fetchOrderHistory();
      fetchWishlist();
    }
  }, [token]);

  useEffect(() => {
    const orderNumber = searchParams.get('orderNumber');
    if (orderNumber) {
      handleTrackOrder(orderNumber);
    }
  }, [searchParams]);

  const fetchOrderHistory = async () => {
    setLoadingHistory(true);
    try {
      const response = await api.get('/Orders/my');
      setOrders(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchWishlist = async () => {
    setLoadingWishlist(true);
    try {
      const response = await api.get('/Wishlist');
      setWishlist(response.data);
    } catch (err) {
      console.error('Error loading wishlist:', err);
    } finally {
      setLoadingWishlist(false);
    }
  };

  const handleRemoveWishlist = async (productId) => {
    try {
      await api.delete(`/Wishlist/${productId}`);
      setWishlist(prev => prev.filter(item => item.productId !== productId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    if (trackNumber.trim()) {
      setSearchParams({ orderNumber: trackNumber.trim() });
    }
  };

  const handleTrackOrder = async (number) => {
    setLoadingTrack(true);
    setTrackError('');
    setTrackedOrder(null);
    try {
      const response = await api.get(`/Orders/track/${number}`);
      setTrackedOrder(response.data);
    } catch (err) {
      setTrackError('Order not found. Please verify the order number.');
    } finally {
      setLoadingTrack(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    const reason = prompt('Please enter a reason for cancelling this order:');
    if (!reason) return;

    try {
      await api.post(`/Orders/${orderId}/cancel`, { reason });
      alert('Order cancelled successfully.');
      if (trackedOrder && trackedOrder.orderId === orderId) {
        handleTrackOrder(trackedOrder.orderNumber);
      }
      if (token) {
        fetchOrderHistory();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Could not cancel order.');
    }
  };

  const getStatusStep = (status) => {
    switch (status) {
      case 'Pending': return 1;
      case 'Confirmed': return 2;
      case 'Shipped': return 3;
      case 'Delivered': return 4;
      case 'Cancelled': return -1;
      default: return 1;
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '6rem', display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      
      {/* Search Order Tracking Segment */}
      <section className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Search size={20} /> Track Your Order (Guests & Users)
        </h2>
        <form onSubmit={handleTrackSubmit} style={{ display: 'flex', gap: '1rem', maxWidth: '600px' }}>
          <input
            type="text"
            className="input-field"
            placeholder="Enter Order Number (e.g. ORD-20260822-XXXX)"
            value={trackNumber}
            onChange={(e) => setTrackNumber(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '0 2rem' }}>Track</button>
        </form>

        {/* Tracking Loading & Error */}
        {loadingTrack && <p style={{ marginTop: '1.5rem', color: 'var(--text-secondary)' }}>Loading tracking information...</p>}
        {trackError && <p style={{ marginTop: '1.5rem', color: '#ef4444' }}>{trackError}</p>}

        {/* Tracked Order Details Card */}
        {trackedOrder && (
          <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Tracking Status for</span>
                <h3 style={{ fontSize: '1.2rem', fontFamily: 'monospace' }}>{trackedOrder.orderNumber}</h3>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Fulfillment State</span>
                <h3 style={{
                  fontSize: '1.2rem',
                  color: trackedOrder.status === 'Cancelled' ? '#ef4444' : 'var(--accent)',
                  fontWeight: 800
                }}>{trackedOrder.status}</h3>
              </div>
            </div>

            {/* Tracking Stepper */}
            {trackedOrder.status !== 'Cancelled' ? (
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                position: 'relative',
                marginBottom: '3rem',
                maxWidth: '600px',
                margin: '0 auto 3rem auto',
                padding: '0 1rem'
              }}>
                {/* Connecting lines */}
                <div style={{
                  position: 'absolute',
                  top: '20px',
                  left: '10%',
                  right: '10%',
                  height: '4px',
                  backgroundColor: 'var(--bg-tertiary)',
                  zIndex: 1
                }} />
                <div style={{
                  position: 'absolute',
                  top: '20px',
                  left: '10%',
                  width: `${(getStatusStep(trackedOrder.status) - 1) * 26.6}%`,
                  height: '4px',
                  backgroundColor: 'var(--accent)',
                  zIndex: 2,
                  transition: 'width 0.5s ease'
                }} />

                {/* Steps */}
                {[
                  { step: 1, label: 'Pending', icon: Clock },
                  { step: 2, label: 'Confirmed', icon: Package },
                  { step: 3, label: 'Shipped', icon: Truck },
                  { step: 4, label: 'Delivered', icon: CheckSquare }
                ].map((s) => {
                  const currentStep = getStatusStep(trackedOrder.status);
                  const isDone = currentStep >= s.step;
                  const StepIcon = s.icon;
                  return (
                    <div key={s.step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 3, position: 'relative' }}>
                      <div style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        backgroundColor: isDone ? 'var(--accent)' : 'var(--bg-tertiary)',
                        color: isDone ? '#ffffff' : 'var(--text-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: isDone ? 'none' : '2px solid var(--border)',
                        transition: 'var(--transition-smooth)'
                      }}>
                        <StepIcon size={20} />
                      </div>
                      <span style={{ fontSize: '0.8rem', marginTop: '0.5rem', fontWeight: 600, color: isDone ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{s.label}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="glass-panel" style={{
                padding: '1.5rem',
                background: 'rgba(239, 68, 68, 0.05)',
                borderColor: 'rgba(239, 68, 68, 0.1)',
                color: '#ef4444',
                textAlign: 'center',
                borderRadius: 'var(--radius-md)',
                marginBottom: '2rem'
              }}>
                This order was cancelled and cannot be tracked further.
              </div>
            )}

            {/* Tracking Order Details items summary */}
            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h4 style={{ fontSize: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>Items Summary</h4>
              {trackedOrder.items.map(item => (
                <div key={item.orderItemId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span>{item.productName} ({item.variantInfo || 'Default'}) <strong>x{item.quantity}</strong></span>
                  <span style={{ fontWeight: 600 }}>৳{(item.lineTotal).toLocaleString()}</span>
                </div>
              ))}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                <span>Total Amount Paid (COD/Online)</span>
                <span style={{ color: 'var(--accent)' }}>৳{(trackedOrder.totalAmount).toLocaleString()}</span>
              </div>
            </div>

            {/* Cancel Trigger */}
            {trackedOrder.status === 'Pending' && (
              <button
                onClick={() => handleCancelOrder(trackedOrder.orderId)}
                className="btn btn-danger"
                style={{ marginTop: '1.5rem', padding: '0.6rem 1.5rem', fontSize: '0.9rem' }}
              >
                Cancel Order
              </button>
            )}
          </div>
        )}
      </section>

      {/* User Order History Section */}
      {token && (
        <section className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Your Order History</h2>

          {loadingHistory ? (
            <p style={{ color: 'var(--text-secondary)' }}>Loading order history...</p>
          ) : orders.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>You haven't placed any orders yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {orders.map((o) => (
                <div key={o.orderId} style={{
                  padding: '1.5rem',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-secondary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1.5rem'
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{o.orderNumber}</span>
                      <span style={{
                        fontSize: '0.75rem',
                        padding: '0.2rem 0.5rem',
                        borderRadius: 'var(--radius-sm)',
                        background: o.status === 'Cancelled' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                        color: o.status === 'Cancelled' ? '#ef4444' : 'var(--accent)',
                        fontWeight: 600
                      }}>{o.status}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <span>Placed: {new Date(o.placedAt).toLocaleDateString()}</span>
                      <span>Total: <strong>৳{(o.totalAmount).toLocaleString()}</strong></span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                      onClick={() => setSearchParams({ orderNumber: o.orderNumber })}
                      className="btn btn-secondary"
                      style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                    >
                      Track Details
                    </button>
                    {o.status === 'Pending' && (
                      <button
                        onClick={() => handleCancelOrder(o.orderId)}
                        className="btn btn-danger"
                        style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* User Wishlist Section */}
      {token && (
        <section className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Your Saved Wishlist</h2>
          
          {loadingWishlist ? (
            <p style={{ color: 'var(--text-secondary)' }}>Loading wishlist items...</p>
          ) : wishlist.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>Your wishlist is currently empty.</p>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '1.5rem'
            }}>
              {wishlist.map((item) => {
                const p = item.product;
                const img = p.images?.find(i => i.isPrimary)?.imageUrl || p.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200';
                return (
                  <div key={item.wishlistId} className="card-hover" style={{
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    background: 'var(--bg-secondary)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative'
                  }}>
                    <Link to={`/product/${p.slug}`} style={{ display: 'block', height: '140px', overflow: 'hidden' }}>
                      <img src={img} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </Link>

                    <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        <Link to={`/product/${p.slug}`}>
                          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden', margin: 0 }}>
                            {p.name}
                          </h4>
                        </Link>
                        <span style={{ fontSize: '0.95rem', fontWeight: 800 }}>৳{p.basePrice.toLocaleString()}</span>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Link to={`/product/${p.slug}`} className="btn btn-secondary" style={{ flex: 1, padding: '0.4rem', fontSize: '0.75rem', textAlign: 'center' }}>
                          View
                        </Link>
                        <button
                          onClick={() => handleRemoveWishlist(p.productId)}
                          className="btn btn-danger"
                          style={{ flex: 1, padding: '0.4rem', fontSize: '0.75rem' }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

    </div>
  );
}
