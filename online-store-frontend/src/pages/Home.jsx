import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Mail, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  
  // Carousel slider state
  const [activeSlide, setActiveSlide] = useState(0);
  const heroBanners = [
    {
      title: "GroceryPOS | Delivery",
      subtitle: "Freshness Delivered to Your Doorstep",
      tagline: "Healthy Foods, Nutritious & Pure",
      imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=700&auto=format&fit=crop"
    },
    {
      title: "GroceryPOS | Organic Collective",
      subtitle: "100% Pure & Organic Honey Collective",
      tagline: "Healthy Sweets, Directly From Hives",
      imageUrl: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=700&auto=format&fit=crop"
    }
  ];

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % heroBanners.length);
  };

  const prevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + heroBanners.length) % heroBanners.length);
  };
  
  // Track Order state
  const [trackOrderId, setTrackOrderId] = useState('');
  
  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  
  // Toast notifications
  const [toast, setToast] = useState(null);

  const navigate = useNavigate();

  // Mock categories
  const categoriesList = [
    { id: 1, name: "Grocery", emoji: "🍇", color: "#E6F2F0" },
    { id: 2, name: "Beverages", emoji: "🥤", color: "#FFF8E7" },
    { id: 3, name: "Personal Care", emoji: "🧴", color: "#FDF1EB" },
    { id: 4, name: "Household", emoji: "🧹", color: "#EBF6EE" },
    { id: 5, name: "Snacks & Sweets", emoji: "🍩", color: "#F5F6FF" },
    { id: 6, name: "Baby Care", emoji: "🍼", color: "#FFF0F3" }
  ];

  // Placeholder mock products to show if database list is small
  const mockProductsList = [
    {
      productId: 991,
      name: "Organic Golden Raisin",
      slug: "organic-golden-raisin",
      basePrice: 270,
      categoryName: "Grocery",
      images: [{ isPrimary: true, imageUrl: "https://images.unsplash.com/photo-1596701062351-df5f8a4af086?w=400" }],
      variants: [{ variantId: 1001, isActive: true, stockQuantity: 50 }]
    },
    {
      productId: 992,
      name: "Premium Honey Jar",
      slug: "premium-honey-jar",
      basePrice: 420,
      categoryName: "Beverages",
      images: [{ isPrimary: true, imageUrl: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400" }],
      variants: [{ variantId: 1002, isActive: true, stockQuantity: 20 }]
    },
    {
      productId: 993,
      name: "Organic Mustard Honey",
      slug: "organic-mustard-honey",
      basePrice: 350,
      categoryName: "Beverages",
      images: [{ isPrimary: true, imageUrl: "https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=400" }],
      variants: [{ variantId: 1003, isActive: true, stockQuantity: 80 }]
    },
    {
      productId: 994,
      name: "Raw Cashew Nuts",
      slug: "raw-cashew-nuts",
      basePrice: 580,
      categoryName: "Grocery",
      images: [{ isPrimary: true, imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400" }],
      variants: [{ variantId: 1004, isActive: true, stockQuantity: 15 }]
    }
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/Products', { params: { PageSize: 12 } });
      const dbProducts = response.data.items || [];
      
      // Merge db products with fallback mocks to ensure screen is populated nicely
      if (dbProducts.length === 0) {
        setProducts(mockProductsList);
      } else {
        setProducts(dbProducts);
      }
    } catch (error) {
      console.error('Error loading products list:', error);
      setProducts(mockProductsList);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (variantId, name) => {
    try {
      await addToCart(variantId, 1);
      triggerToast(`Added ${name} to shopping cart!`);
    } catch {
      triggerToast('Unable to add to cart.', true);
    }
  };

  const handleTrackOrder = (e) => {
    e.preventDefault();
    if (trackOrderId.trim()) {
      navigate(`/dashboard?orderNumber=${encodeURIComponent(trackOrderId.trim())}`);
    } else {
      triggerToast('Please type a valid Order ID.', true);
    }
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      triggerToast('Thank you for subscribing to our newsletter updates!');
      setNewsletterEmail('');
    }
  };

  const triggerToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5rem', paddingBottom: '6rem' }}>
      
      {/* B) HERO BANNER SECTION (Full Width Background with Container Content) */}
      <section style={{
        background: 'linear-gradient(135deg, rgba(30, 72, 82, 0.05) 0%, rgba(197, 159, 96, 0.02) 100%)',
        borderBottom: '1px solid var(--border)',
        padding: '5rem 0',
        width: '100%',
        marginTop: '-2rem' // Pull up slightly to match navbar spacing
      }}>
        <div className="container hero-grid">
          {/* Left Column: Text & CTA */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', textAlign: 'left' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{
                background: 'rgba(30, 72, 82, 0.06)',
                color: 'var(--accent)',
                padding: '0.4rem 1rem',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                width: 'fit-content'
              }}>
                <Sparkles size={14} /> Freshness Delivered to Your Doorstep
              </div>
              
              <h1 className="hero-heading" style={{ fontSize: '3rem', lineHeight: 1.15, color: 'var(--accent)', fontWeight: 800, margin: 0 }}>
                Your Premium Online Grocery <br />
                & Organic Store
              </h1>
              <div style={{ width: '45px', height: '3px', backgroundColor: '#C59F60', marginTop: '0.5rem' }} />
              
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '500px', margin: '0.5rem 0 0 0', lineHeight: 1.5 }}>
                Discover top-quality natural foods, seeds, sweeteners, beverages, and daily household items sourced directly for you.
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/catalog" className="btn btn-primary" style={{ padding: '0.85rem 2rem' }}>
                Shop Now <ArrowRight size={16} />
              </Link>
            </div>

            {/* Trust Pills Badges */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.75rem', fontSize: '0.75rem', background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: '9999px', fontWeight: 600, color: 'var(--text-primary)' }}>
                🌱 Natural
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.75rem', fontSize: '0.75rem', background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: '9999px', fontWeight: 600, color: 'var(--text-primary)' }}>
                🚚 Delivery
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.75rem', fontSize: '0.75rem', background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: '9999px', fontWeight: 600, color: 'var(--text-primary)' }}>
                🛡️ COD Support
              </span>
            </div>
          </div>

          {/* Right Column: Carousel Banner Slider */}
          <div className="hero-carousel-wrapper" style={{ position: 'relative' }}>
            <div className="glass-panel" style={{
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              boxShadow: '0 20px 40px rgba(30, 72, 82, 0.06)',
              border: '1px solid var(--border)',
              background: 'var(--bg-secondary)',
              padding: '1rem',
              position: 'relative'
            }}>
              <div style={{ position: 'relative', height: '300px', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                <img
                  src={heroBanners[activeSlide].imageUrl}
                  alt="Banner Carousel"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                {/* Overlay Text */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'linear-gradient(to top, rgba(30, 72, 82, 0.75) 0%, rgba(30, 72, 82, 0.1) 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  padding: '1.5rem',
                  color: '#ffffff',
                  textAlign: 'left'
                }}>
                  <span style={{ fontSize: '0.75rem', color: '#C59F60', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {heroBanners[activeSlide].tagline}
                  </span>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.25rem', textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}>
                    {heroBanners[activeSlide].subtitle}
                  </h2>
                </div>
              </div>

              {/* Navigation Arrows */}
              <button
                onClick={prevSlide}
                style={{
                  position: 'absolute',
                  left: '1.5rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: '#FFFFFF',
                  color: 'var(--accent)',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'var(--shadow-sm)',
                  cursor: 'pointer',
                  zIndex: 10
                }}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={nextSlide}
                style={{
                  position: 'absolute',
                  right: '1.5rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: '#FFFFFF',
                  color: 'var(--accent)',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'var(--shadow-sm)',
                  cursor: 'pointer',
                  zIndex: 10
                }}
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Slider Dots */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.4rem', marginTop: '1rem' }}>
              {heroBanners.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveSlide(i)}
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: activeSlide === i ? 'var(--accent)' : 'var(--border)',
                    cursor: 'pointer',
                    transition: 'var(--transition-smooth)'
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* C) CATEGORIES SECTION */}
      <section className="container">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--accent)' }}>㗊 Browse Categories</h2>
            <div style={{ width: '40px', height: '2px', backgroundColor: '#C59F60', marginTop: '0.4rem' }} />
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
            gap: '1.25rem'
          }}>
            {categoriesList.map((cat) => (
              <Link
                key={cat.id}
                to={`/catalog?categoryId=${cat.id}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                  transition: 'var(--transition-smooth)'
                }}
                className="cat-card"
              >
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  backgroundColor: cat.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.6rem',
                  boxShadow: '0 8px 16px rgba(30, 72, 82, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.4)'
                }}>
                  {cat.emoji}
                </div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, textAlign: 'center', color: 'var(--text-primary)' }}>
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* D) FEATURED PRODUCTS SECTION */}
      <section className="container">
        <div style={{ display: 'flex', alignItems: 'center', justifySelf: 'stretch', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--accent)' }}>✨ Featured Products</h2>
            <div style={{ width: '40px', height: '2px', backgroundColor: '#C59F60', marginTop: '0.4rem' }} />
          </div>
          <Link to="/catalog" style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            SEE ALL <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="product-grid">
            {[1, 2, 3, 4].map(idx => (
              <div key={idx} className="glass-panel skeleton" style={{ height: '350px', borderRadius: 'var(--radius-md)' }} />
            ))}
          </div>
        ) : (
          <div className="product-grid">
            {products.slice(0, 4).map(prod => (
              <ProductCard key={prod.productId} product={prod} onAddToCart={handleAddToCart} />
            ))}
          </div>
        )}
      </section>

      {/* E) REUSED PRODUCTCARD ACROSS ON OFFER, NEWLY ADDED & TOP SELLING SECTIONS */}
      <section className="container" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '3rem'
      }}>
        
        {/* On Offer Section */}
        <div>
          <h3 style={{ fontSize: '1.25rem', color: 'var(--accent)', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
            🔥 On Offer
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {products.slice(0, 2).map(prod => (
              <div key={prod.productId} style={{ height: '360px' }}>
                <ProductCard product={prod} onAddToCart={handleAddToCart} />
              </div>
            ))}
          </div>
        </div>

        {/* Newly Added Section */}
        <div>
          <h3 style={{ fontSize: '1.25rem', color: 'var(--accent)', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
            🌱 Newly Added
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {products.slice(2, 4).map(prod => (
              <div key={prod.productId} style={{ height: '360px' }}>
                <ProductCard product={prod} onAddToCart={handleAddToCart} />
              </div>
            ))}
          </div>
        </div>

        {/* Top Selling Section */}
        <div>
          <h3 style={{ fontSize: '1.25rem', color: 'var(--accent)', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
            🏆 Top Selling
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {products.slice(1, 3).map(prod => (
              <div key={prod.productId} style={{ height: '360px' }}>
                <ProductCard product={prod} onAddToCart={handleAddToCart} />
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* F) TRACK ORDER SECTION */}
      <section className="container">
        <div className="glass-panel" style={{
          padding: '2.5rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '2rem',
          border: '1.5px solid var(--border)',
          backgroundColor: 'var(--bg-secondary)'
        }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--accent)' }}>Already ordered? Track your parcel</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
              Input your unique order number below to check the real-time shipping progress.
            </p>
          </div>

          <form onSubmit={handleTrackOrder} style={{ display: 'flex', gap: '0.75rem', width: '100%', maxWidth: '480px' }}>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. ORD-20260822-XXXX"
              value={trackOrderId}
              onChange={(e) => setTrackOrderId(e.target.value)}
              style={{ flex: 1, backgroundColor: 'var(--bg-primary)' }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '0 1.5rem' }}>
              Track Now
            </button>
          </form>
        </div>
      </section>

      {/* G) BRAND STORY SECTION */}
      <section className="container" style={{ textAlign: 'center', maxWidth: '750px', margin: '0 auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <ShoppingBag style={{ color: 'var(--accent)', width: '32px', height: '32px' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Our Brand Story</h3>
          <p style={{
            fontSize: '1.1rem',
            fontStyle: 'italic',
            lineHeight: 1.6,
            color: 'var(--text-secondary)'
          }}>
            "At GroceryPOS, we believe that access to natural, organic, and clean grocery items shouldn't be a privilege. We bridge the gap between regional farmers and conscious consumers, ensuring freshness, quality, and complete transparency."
          </p>
        </div>
      </section>

      {/* H) NEWSLETTER SIGNUP */}
      <section className="container">
        <div style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '4rem 2rem',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.5rem'
        }}>
          <Mail size={36} style={{ color: 'var(--accent)' }} />
          <div>
            <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>Subscribe to Our Newsletter</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
              Receive weekly promotions, new natural arrivals, and special discount coupon rates.
            </p>
          </div>

          <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: '0.75rem', width: '100%', maxWidth: '450px' }}>
            <input
              type="email"
              className="input-field"
              placeholder="Your email address"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              required
              style={{ flex: 1, backgroundColor: 'var(--bg-primary)' }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '0 1.5rem' }}>
              Subscribe
            </button>
          </form>
        </div>
      </section>

      {/* Toast Alert */}
      {toast && (
        <div className="toast-container">
          <div className={`toast ${toast.isError ? 'toast-error' : 'toast-success'}`}>
            <span>{toast.msg}</span>
          </div>
        </div>
      )}

      <style>{`
        .cat-card:hover {
          transform: translateY(-3px);
        }
      `}</style>
    </div>
  );
}
