import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingBag, ChevronRight, Plus, Minus, AlertCircle } from 'lucide-react';

export default function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const [toast, setToast] = useState(null);

  // User-selected attributes
  const [selectedAttributes, setSelectedAttributes] = useState({});
  // Resolved variant
  const [selectedVariant, setSelectedVariant] = useState(null);
  // Attribute groups (e.g. Size -> ['M', 'L'], Color -> ['Red', 'Green'])
  const [attributesMap, setAttributesMap] = useState({});

  useEffect(() => {
    fetchProductDetails();
  }, [slug]);

  // Re-resolve variant whenever selected attributes change
  useEffect(() => {
    if (product && Object.keys(selectedAttributes).length > 0) {
      resolveVariant();
    }
  }, [selectedAttributes, product]);

  const fetchProductDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/Products/slug/${slug}`);
      const prod = response.data;
      setProduct(prod);

      // Default active image
      const primaryImg = prod.images?.find(i => i.isPrimary)?.imageUrl || prod.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600';
      setActiveImage(primaryImg);

      // Build attribute maps from product variants
      const attrMap = {};
      prod.variants.forEach((v) => {
        if (!v.isActive) return;
        v.attributes.forEach((attr) => {
          if (!attrMap[attr.name]) {
            attrMap[attr.name] = new Set();
          }
          attrMap[attr.name].add(attr.value);
        });
      });

      // Convert Sets to Arrays
      const finalAttrMap = {};
      Object.keys(attrMap).forEach((key) => {
        finalAttrMap[key] = Array.from(attrMap[key]);
      });
      setAttributesMap(finalAttrMap);

      // Pre-select first options
      const defaultSelections = {};
      Object.keys(finalAttrMap).forEach((key) => {
        if (finalAttrMap[key].length > 0) {
          defaultSelections[key] = finalAttrMap[key][0];
        }
      });
      setSelectedAttributes(defaultSelections);

    } catch (err) {
      console.error(err);
      setError('Product not found.');
    } finally {
      setLoading(false);
    }
  };

  const resolveVariant = () => {
    if (!product) return;

    // Find a variant that matches all selected attributes
    const match = product.variants.find((v) => {
      if (!v.isActive) return false;
      return Object.keys(selectedAttributes).every((key) => {
        const attrVal = v.attributes.find(a => a.name === key);
        return attrVal && attrVal.value === selectedAttributes[key];
      });
    });

    setSelectedVariant(match || null);
    
    // Reset quantity to 1 if it exceeds new variant's stock
    if (match && quantity > match.stockQuantity) {
      setQuantity(match.stockQuantity || 1);
    }
  };

  const handleSelectAttribute = (name, value) => {
    setSelectedAttributes(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddToCart = async () => {
    if (!selectedVariant) {
      triggerToast('Please select all options.', true);
      return;
    }

    try {
      await addToCart(selectedVariant.variantId, quantity);
      triggerToast(`${product.name} added to cart!`);
    } catch (err) {
      triggerToast('Could not add to cart.', true);
    }
  };

  const triggerToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3000);
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 2rem', display: 'flex', gap: '3rem' }}>
        <div className="glass-panel skeleton" style={{ width: '50%', height: '500px' }} />
        <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="skeleton" style={{ height: '40px', width: '80%' }} />
          <div className="skeleton" style={{ height: '24px', width: '40%' }} />
          <div className="skeleton" style={{ height: '100px', width: '100%' }} />
          <div className="skeleton" style={{ height: '60px', width: '50%' }} />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '6rem 2rem', textAlign: 'center' }}>
        <AlertCircle size={48} style={{ color: '#ef4444', marginBottom: '1rem' }} />
        <h2>{error || 'An error occurred.'}</h2>
        <Link to="/catalog" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Back to Shop</Link>
      </div>
    );
  }

  const discountPercent = selectedVariant?.compareAtPrice && selectedVariant.compareAtPrice > selectedVariant.price
    ? Math.round(((selectedVariant.compareAtPrice - selectedVariant.price) / selectedVariant.compareAtPrice) * 100)
    : 0;

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '2rem' }}>
        <Link to="/" style={{ hover: { color: 'var(--accent)' } }}>Home</Link>
        <ChevronRight size={14} />
        <Link to="/catalog">Catalog</Link>
        <ChevronRight size={14} />
        <Link to={`/catalog?categoryId=${product.categoryId}`}>{product.categoryName}</Link>
        <ChevronRight size={14} />
        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{product.name}</span>
      </div>

      <div style={{ display: 'flex', gap: '4rem', flexDirection: 'row', flexWrap: 'wrap' }}>
        {/* Left Side: Images */}
        <div style={{ flex: '1 1 500px', display: 'flex', gap: '1rem' }}>
          {/* Thumbnails */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {product.images?.map((img) => (
              <button
                key={img.imageId}
                onClick={() => setActiveImage(img.imageUrl)}
                style={{
                  width: '70px',
                  height: '70px',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  border: activeImage === img.imageUrl ? '2px solid var(--accent)' : '1px solid var(--border)',
                  cursor: 'pointer',
                  background: 'var(--bg-secondary)'
                }}
              >
                <img src={img.imageUrl} alt={img.altText || product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </button>
            ))}
          </div>

          {/* Active Image */}
          <div className="glass-panel" style={{
            flex: 1,
            height: '500px',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            background: 'var(--bg-secondary)'
          }}>
            <img
              src={activeImage}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'; }}
            />
          </div>
        </div>

        {/* Right Side: Product Details info */}
        <div style={{ flex: '1 1 400px', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 700, textTransform: 'uppercase' }}>
              {product.brandName || 'Chhondo Brand'}
            </span>
            <h1 style={{ fontSize: '2.25rem', marginTop: '0.25rem' }}>{product.name}</h1>
            {selectedVariant && (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                SKU: <span style={{ color: 'var(--text-secondary)' }}>{selectedVariant.sku}</span>
              </p>
            )}
          </div>

          {/* Price display */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            {selectedVariant ? (
              <>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Variant Price</span>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
                    <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>৳{(selectedVariant.price).toLocaleString()}</h2>
                    {discountPercent > 0 && (
                      <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '1.1rem' }}>
                        ৳{(selectedVariant.compareAtPrice).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                {discountPercent > 0 && (
                  <div style={{
                    background: 'rgba(16, 185, 129, 0.1)',
                    color: 'var(--accent)',
                    padding: '0.25rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.875rem',
                    fontWeight: 700
                  }}>
                    {discountPercent}% OFF
                  </div>
                )}
              </>
            ) : (
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>৳{(product.basePrice).toLocaleString()}</h2>
            )}
          </div>

          {/* Short description */}
          {product.shortDescription && (
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{product.shortDescription}</p>
          )}

          {/* Dynamic Variant Attributes selectors */}
          {Object.keys(attributesMap).length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {Object.keys(attributesMap).map((attrName) => (
                <div key={attrName} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                    Select {attrName}
                  </span>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {attributesMap[attrName].map((val) => {
                      const isSelected = selectedAttributes[attrName] === val;
                      return (
                        <button
                          key={val}
                          onClick={() => handleSelectAttribute(attrName, val)}
                          className="btn"
                          style={{
                            padding: '0.5rem 1rem',
                            border: isSelected ? '2px solid var(--accent)' : '1px solid var(--border)',
                            background: isSelected ? 'rgba(16, 185, 129, 0.08)' : 'var(--bg-secondary)',
                            color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                            fontSize: '0.875rem',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer'
                          }}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add to Cart Actions */}
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            {selectedVariant && selectedVariant.stockQuantity > 0 ? (
              <>
                {/* Quantity selector */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-secondary)',
                  height: '50px',
                  overflow: 'hidden'
                }}>
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    style={{ padding: '0 1rem', cursor: 'pointer' }}
                  >
                    <Minus size={16} />
                  </button>
                  <span style={{ minWidth: '40px', textAlign: 'center', fontWeight: 700 }}>
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(q => Math.min(selectedVariant.stockQuantity, q + 1))}
                    style={{ padding: '0 1rem', cursor: 'pointer' }}
                    disabled={quantity >= selectedVariant.stockQuantity}
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="btn btn-primary"
                  style={{ flex: 1, height: '50px' }}
                >
                  <ShoppingBag size={20} /> Add to Cart
                </button>
              </>
            ) : (
              <div className="btn btn-secondary" style={{ flex: 1, height: '50px', color: '#ef4444', borderColor: '#ef4444', background: 'transparent', cursor: 'not-allowed' }}>
                Out of Stock
              </div>
            )}
          </div>

          {/* Stock availability details */}
          {selectedVariant && (
            <p style={{
              fontSize: '0.85rem',
              color: selectedVariant.stockQuantity > 5 ? 'var(--text-muted)' : '#f59e0b',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem'
            }}>
              {selectedVariant.stockQuantity > 0
                ? (selectedVariant.stockQuantity <= 5
                  ? `Only ${selectedVariant.stockQuantity} items left in stock!`
                  : `In stock (${selectedVariant.stockQuantity} available)`)
                : 'This product variation is currently out of stock.'}
            </p>
          )}

          {/* Detailed description */}
          {product.description && (
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '2rem', marginTop: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>Product Description</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-line' }}>{product.description}</p>
            </div>
          )}
        </div>
      </div>

      {/* Toast Alert */}
      {toast && (
        <div className="toast-container">
          <div className={`toast ${toast.isError ? 'toast-error' : 'toast-success'}`}>
            <span>{toast.msg}</span>
          </div>
        </div>
      )}
    </div>
  );
}
