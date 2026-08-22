import React from 'react';
import { Link } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartDrawer({ isOpen, onClose }) {
  const { cart, updateQuantity, removeFromCart } = useCart();

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      backdropFilter: 'blur(8px)',
      zIndex: 1000,
      display: 'flex',
      justifyContent: 'flex-end',
      animation: 'fadeIn 0.2s ease-out'
    }}>
      {/* Overlay Backdrop Click */}
      <div style={{ flex: 1 }} onClick={onClose} />

      {/* Drawer */}
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '480px',
        height: '100%',
        borderRadius: 0,
        borderWidth: '0 0 0 1px',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '-10px 0 30px rgba(0,0,0,0.5)',
        animation: 'slideLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShoppingBag style={{ color: 'var(--accent)' }} />
            <h2 style={{ fontSize: '1.25rem' }}>Your Shopping Cart</h2>
          </div>
          <button onClick={onClose} style={{ cursor: 'pointer', padding: '0.25rem', color: 'var(--text-secondary)' }}>
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
          {cart.items.length === 0 ? (
            <div style={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '1rem',
              color: 'var(--text-secondary)'
            }}>
              <ShoppingBag size={48} style={{ strokeWidth: 1 }} />
              <p>Your cart is currently empty.</p>
              <button onClick={onClose} className="btn btn-primary">Start Shopping</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {cart.items.map((item) => (
                <div key={item.variantId} style={{
                  display: 'flex',
                  gap: '1rem',
                  paddingBottom: '1.5rem',
                  borderBottom: '1px solid var(--border)'
                }}>
                  {/* Image */}
                  <img
                    src={item.imageUrl || '/placeholder.png'}
                    alt={item.productName}
                    style={{
                      width: '80px',
                      height: '80px',
                      objectFit: 'cover',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-secondary)'
                    }}
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200'; }}
                  />

                  {/* Info */}
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <h3 style={{ fontSize: '0.95rem', fontWeight: 600, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {item.productName}
                      </h3>
                      {item.variantInfo && (
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                          {item.variantInfo}
                        </p>
                      )}
                    </div>

                    {/* Quantity controls */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-sm)',
                        overflow: 'hidden',
                        background: 'var(--bg-primary)'
                      }}>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          style={{ padding: '0.25rem 0.5rem', cursor: 'pointer' }}
                        >
                          <Minus size={14} />
                        </button>
                        <span style={{ minWidth: '32px', textAlign: 'center', fontSize: '0.9rem', fontWeight: 600 }}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          style={{ padding: '0.25rem 0.5rem', cursor: 'pointer' }}
                          disabled={item.quantity >= item.stockQuantity}
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                        ৳{(item.totalPrice).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => removeFromCart(item.variantId)}
                    style={{
                      alignSelf: 'flex-start',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: '0.25rem'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = '#ef4444'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.items.length > 0 && (
          <div style={{
            padding: '1.5rem',
            borderTop: '1px solid var(--border)',
            background: 'var(--bg-secondary)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyBehavior: 'space-between', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Subtotal</span>
              <span style={{ fontSize: '1.25rem', fontWeight: 800 }}>৳{(cart.subtotal).toLocaleString()}</span>
            </div>

            <Link
              to="/checkout"
              onClick={onClose}
              className="btn btn-primary"
              style={{ width: '100%', padding: '1rem' }}
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideLeft {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
