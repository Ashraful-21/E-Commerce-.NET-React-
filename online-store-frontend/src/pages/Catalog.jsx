import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Filter, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  
  const { addToCart } = useCart();
  const [toast, setToast] = useState(null);

  // Read search query params
  const categoryId = searchParams.get('categoryId') || '';
  const brandId = searchParams.get('brandId') || '';
  const search = searchParams.get('search') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sortBy = searchParams.get('sortBy') || 'newest';
  const pageNumber = parseInt(searchParams.get('pageNumber') || '1');

  // Input states for filters
  const [minPriceInput, setMinPriceInput] = useState(minPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(maxPrice);
  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [categoryId, brandId, search, minPrice, maxPrice, sortBy, pageNumber]);

  const fetchFilters = async () => {
    try {
      const catRes = await api.get('/Categories');
      setCategories(catRes.data);
      
      // Let's check if there is a Brands endpoint. If not, fallback to empty array or look up.
      try {
        const brandRes = await api.get('/Brands');
        setBrands(brandRes.data || []);
      } catch {
        // Fallback mock brands if endpoint doesn't exist yet
        setBrands([
          { brandId: 1, name: 'Premium Tech' },
          { brandId: 2, name: 'Comfort Clothing' },
        ]);
      }
    } catch (error) {
      console.error('Error fetching filter lists:', error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      // Build clean params object — only include non-empty values
      const params = {};
      params.PageNumber = pageNumber;
      params.PageSize = 12;
      params.SortBy = sortBy;
      if (search) params.Search = search;
      if (categoryId) params.CategoryId = parseInt(categoryId);
      if (brandId) params.BrandId = parseInt(brandId);
      if (minPrice) params.MinPrice = parseFloat(minPrice);
      if (maxPrice) params.MaxPrice = parseFloat(maxPrice);

      const response = await api.get('/Products', { params });
      setProducts(response.data.items || []);
      setTotalCount(response.data.totalCount || 0);
      setTotalPages(response.data.totalPages || 1);
    } catch (error) {
      console.error('Error fetching products catalog:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const updateParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set('pageNumber', '1'); // reset to page 1 on filter
    setSearchParams(newParams);
  };

  const handleApplyPriceFilter = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (minPriceInput) newParams.set('minPrice', minPriceInput);
    else newParams.delete('minPrice');

    if (maxPriceInput) newParams.set('maxPrice', maxPriceInput);
    else newParams.delete('maxPrice');

    newParams.set('pageNumber', '1');
    setSearchParams(newParams);
  };

  const handleApplySearch = (e) => {
    e.preventDefault();
    updateParam('search', searchInput);
  };

  const handleAddToCart = async (variantId, productName) => {
    try {
      await addToCart(variantId, 1);
      triggerToast(`${productName} added to cart!`);
    } catch (err) {
      triggerToast('Could not add to cart.', true);
    }
  };

  const triggerToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="container" style={{ display: 'flex', gap: '2rem', paddingBottom: '4rem' }}>
      {/* Sidebar Filters */}
      <aside style={{ width: '280px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Reset Filters Option */}
        {(categoryId || brandId || search || minPrice || maxPrice) && (
          <button
            onClick={() => {
              setSearchParams(new URLSearchParams());
              setMinPriceInput('');
              setMaxPriceInput('');
              setSearchInput('');
            }}
            className="btn btn-secondary"
            style={{ width: '100%', padding: '0.6rem', color: '#ef4444', borderColor: '#ef4444', fontWeight: 700 }}
          >
            ✕ Reset All Filters
          </button>
        )}

        {/* Search */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            Search Keyword
          </h3>
          <form onSubmit={handleApplySearch} style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              className="input-field"
              placeholder="Search catalog..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{ padding: '0.5rem' }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 0.75rem' }}>Go</button>
          </form>
        </div>

        {/* Categories Filter */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <Filter size={18} /> Categories
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <button
              onClick={() => updateParam('categoryId', '')}
              style={{
                textAlign: 'left',
                padding: '0.25rem 0.5rem',
                borderRadius: 'var(--radius-sm)',
                fontWeight: !categoryId ? 700 : 500,
                color: !categoryId ? 'var(--accent)' : 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <div key={cat.categoryId} style={{ display: 'flex', flexDirection: 'column' }}>
                <button
                  onClick={() => updateParam('categoryId', cat.categoryId.toString())}
                  style={{
                    textAlign: 'left',
                    padding: '0.25rem 0.5rem',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: categoryId === cat.categoryId.toString() ? 700 : 500,
                    color: categoryId === cat.categoryId.toString() ? 'var(--accent)' : 'var(--text-primary)',
                    cursor: 'pointer'
                  }}
                >
                  {cat.name}
                </button>
                {cat.subCategories && cat.subCategories.map(sub => (
                  <button
                    key={sub.categoryId}
                    onClick={() => updateParam('categoryId', sub.categoryId.toString())}
                    style={{
                      textAlign: 'left',
                      padding: '0.25rem 0.5rem 0.25rem 1.25rem',
                      fontSize: '0.85rem',
                      fontWeight: categoryId === sub.categoryId.toString() ? 700 : 500,
                      color: categoryId === sub.categoryId.toString() ? 'var(--accent)' : 'var(--text-secondary)',
                      cursor: 'pointer'
                    }}
                  >
                    — {sub.name}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Brands Filter */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            Brands
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <button
              onClick={() => updateParam('brandId', '')}
              style={{
                textAlign: 'left',
                padding: '0.25rem 0.5rem',
                borderRadius: 'var(--radius-sm)',
                fontWeight: !brandId ? 700 : 500,
                color: !brandId ? 'var(--accent)' : 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              All Brands
            </button>
            {brands.map((b) => (
              <button
                key={b.brandId}
                onClick={() => updateParam('brandId', b.brandId.toString())}
                style={{
                  textAlign: 'left',
                  padding: '0.25rem 0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  fontWeight: brandId === b.brandId.toString() ? 700 : 500,
                  color: brandId === b.brandId.toString() ? 'var(--accent)' : 'var(--text-primary)',
                  cursor: 'pointer'
                }}
              >
                {b.name}
              </button>
            ))}
          </div>
        </div>

        {/* Price Range Filter */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            Price Range (৳)
          </h3>
          <form onSubmit={handleApplyPriceFilter} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input
                type="number"
                className="input-field"
                placeholder="Min"
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                style={{ padding: '0.5rem' }}
              />
              <span>to</span>
              <input
                type="number"
                className="input-field"
                placeholder="Max"
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                style={{ padding: '0.5rem' }}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem' }}>
              Apply Range
            </button>
          </form>
        </div>
      </aside>

      {/* Product Listings area */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Controls header */}
        <div className="glass-panel" style={{
          padding: '1.25rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <p style={{ color: 'var(--text-secondary)' }}>
            Showing <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{products.length}</span> of <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{totalCount}</span> products
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <ArrowUpDown size={16} /> Sort By:
            </span>
            <select
              value={sortBy}
              onChange={(e) => updateParam('sortBy', e.target.value)}
              className="input-field"
              style={{ width: '160px', padding: '0.5rem 1.5rem 0.5rem 0.5rem', backgroundPosition: 'right 0.5rem center' }}
            >
              <option value="newest">Newest Arrival</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name">Alphabetical</option>
            </select>
          </div>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="product-grid">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div key={idx} className="glass-panel skeleton" style={{ height: '380px', borderRadius: 'var(--radius-md)' }} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="glass-panel" style={{
            padding: '5rem',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1rem',
            color: 'var(--text-secondary)'
          }}>
            <SlidersHorizontal size={48} />
            <p>No products match your criteria. Clean filters and try again.</p>
            <button onClick={() => setSearchParams({})} className="btn btn-secondary">Clear Filters</button>
          </div>
        ) : (
          <>
            <div className="product-grid">
              {products.map((prod) => {
                const primaryImage = prod.images?.find(i => i.isPrimary)?.imageUrl || prod.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400';
                const defaultVariant = prod.variants?.find(v => v.isActive && v.stockQuantity > 0) || prod.variants?.[0];

                return (
                  <div key={prod.productId} className="glass-panel card-hover" style={{
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    position: 'relative',
                    border: '1px solid var(--border)',
                    background: 'var(--glass-bg)'
                  }}>
                    <Link to={`/product/${prod.slug}`} style={{ position: 'relative', display: 'block', height: '220px', overflow: 'hidden' }}>
                      <img
                        src={primaryImage}
                        alt={prod.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                        className="prod-img"
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'; }}
                      />
                    </Link>

                    <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 700, textTransform: 'uppercase' }}>
                          {prod.categoryName || 'General'}
                        </span>
                        <Link to={`/product/${prod.slug}`}>
                          <h3 style={{ fontSize: '0.95rem', marginTop: '0.25rem', fontWeight: 600, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {prod.name}
                          </h3>
                        </Link>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Price</span>
                          <h4 style={{ fontSize: '1.15rem', fontWeight: 800 }}>৳{(prod.basePrice).toLocaleString()}</h4>
                        </div>

                        {defaultVariant ? (
                          <button
                            onClick={() => handleAddToCart(defaultVariant.variantId, prod.name)}
                            className="btn btn-primary"
                            style={{ padding: '0.5rem 0.75rem', fontSize: '0.8rem' }}
                          >
                            Add to Cart
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: '#ef4444', fontWeight: 600 }}>Out of Stock</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem' }}>
                <button
                  disabled={pageNumber <= 1}
                  onClick={() => updateParam('pageNumber', (pageNumber - 1).toString())}
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem 1rem' }}
                >
                  Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => updateParam('pageNumber', p.toString())}
                    className={`btn ${pageNumber === p ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '0.5rem 1rem', minWidth: '40px' }}
                  >
                    {p}
                  </button>
                ))}
                <button
                  disabled={pageNumber >= totalPages}
                  onClick={() => updateParam('pageNumber', (pageNumber + 1).toString())}
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem 1rem' }}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Toast Alert */}
      {toast && (
        <div className="toast-container">
          <div className={`toast ${toast.isError ? 'toast-error' : 'toast-success'}`}>
            <span>{toast.msg}</span>
          </div>
        </div>
      )}

      <style>{`
        .card-hover:hover .prod-img {
          transform: scale(1.05);
        }
        .card-hover {
          transition: var(--transition-smooth);
        }
        .card-hover:hover {
          transform: translateY(-4px);
          border-color: rgba(16, 185, 129, 0.2);
          box-shadow: 0 10px 20px rgba(0,0,0,0.3);
        }
      `}</style>
    </div>
  );
}
