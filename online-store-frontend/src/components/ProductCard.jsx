import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';

import { useAuth, api } from '../context/AuthContext';

export default function ProductCard({ product, onAddToCart, isWishlisted = false }) {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = React.useState(isWishlisted);

  React.useEffect(() => {
    setIsLiked(isWishlisted);
  }, [isWishlisted]);

  const handleWishlistClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      alert('Please log in to manage your wishlist!');
      return;
    }
    try {
      if (isLiked) {
        await api.delete(`/Wishlist/${product.productId}`);
        setIsLiked(false);
      } else {
        await api.post(`/Wishlist/${product.productId}`);
        setIsLiked(true);
      }
    } catch (err) {
      console.error('Error toggling wishlist:', err);
    }
  };

  const primaryImage = product.images?.find(i => i.isPrimary)?.imageUrl || product.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400';
  const defaultVariant = product.variants?.find(v => v.isActive && v.stockQuantity > 0) || product.variants?.[0];

  const mockComparePrice = product.basePrice * 1.25;
  const discountPercent = 20;

  return (
    <div className="glass-panel card-hover" style={{
      display: 'flex',
      flexDirection: 'column',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      position: 'relative',
      border: '1px solid var(--border)',
      backgroundColor: 'var(--bg-secondary)',
      height: '100%'
    }}>
      
      {/* Discount Badge */}
      <div style={{ position: 'absolute', top: '0.5rem', left: '0.5rem', zIndex: 5 }}>
        <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#ffffff', background: '#dc2626', padding: '0.2rem 0.4rem', borderRadius: '9999px' }}>
          -{discountPercent}%
        </span>
      </div>
      
      {/* Wishlist Button */}
      <button 
        onClick={handleWishlistClick}
        style={{
          position: 'absolute',
          top: '0.5rem',
          right: '0.5rem',
          zIndex: 5,
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: isLiked ? '#ef4444' : 'var(--text-secondary)',
          cursor: 'pointer',
          boxShadow: 'var(--shadow-sm)'
        }}
        title={isLiked ? "Remove from Wishlist" : "Add to Wishlist"}
      >
        <Heart size={13} fill={isLiked ? "#ef4444" : "none"} color={isLiked ? "#ef4444" : "currentColor"} />
      </button>

      {/* Image Container - Height handled by responsive class */}
      <Link to={`/product/${product.slug}`} className="product-card-img-wrapper" style={{ position: 'relative', display: 'block', overflow: 'hidden', backgroundColor: '#FCFBF9' }}>
        <img
          src={primaryImage}
          alt={product.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          className="prod-img"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400'; }}
        />
        <span style={{ position: 'absolute', bottom: '0.5rem', left: '0.5rem', fontSize: '0.6rem', fontWeight: 700, color: '#ffffff', background: 'var(--accent)', padding: '0.15rem 0.35rem', borderRadius: '3px' }}>
          New
        </span>
      </Link>

      {/* Product Details Body */}
      <div className="product-card-body" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.5rem', flex: 1 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          <Link to={`/product/${product.slug}`}>
            <h3 className="product-card-title" style={{ fontWeight: 700, color: 'var(--text-primary)', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {product.name}
            </h3>
          </Link>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
            Standard Size
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {/* Price Block */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>From</span>
            <span className="product-card-price" style={{ fontWeight: 800, color: 'var(--text-primary)' }}>৳{(product.basePrice).toLocaleString()}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>৳{Math.round(mockComparePrice).toLocaleString()}</span>
          </div>

          {/* Add Button */}
          {defaultVariant ? (
            <button
              onClick={() => onAddToCart(defaultVariant.variantId, product.name)}
              className="btn btn-add-to-cart"
              style={{
                width: '100%',
                border: '1.5px solid var(--accent)',
                color: 'var(--accent)',
                backgroundColor: 'transparent',
                fontWeight: 700,
                borderRadius: '9999px',
                cursor: 'pointer'
              }}
            >
              + Add
            </button>
          ) : (
            <button className="btn" disabled style={{ width: '100%', padding: '0.35rem', fontSize: '0.75rem', background: 'var(--border)', color: 'var(--text-muted)', borderRadius: '9999px' }}>
              Out
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
