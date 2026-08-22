import React, { useState, useEffect } from 'react';
import { api, useAuth } from '../context/AuthContext';
import { LayoutDashboard, ShoppingBag, DollarSign, Users, Plus, Trash2, Check, ArrowRight, UserMinus, UserCheck, Image, MessageSquare } from 'lucide-react';
import * as signalR from '@microsoft/signalr';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  // Statistics states
  const [stats, setStats] = useState({ revenue: 0, orders: 0, customers: 0 });

  // Data lists
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);

  // Product Create Form state
  const [showProductModal, setShowProductModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    categoryId: '',
    brandId: '',
    basePrice: '',
    shortDescription: '',
    description: '',
    isFeatured: false
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageFiles, setImageFiles] = useState([]); // Array of uploaded URLs

  useEffect(() => {
    fetchStats();
    fetchProducts();
    fetchCategoriesAndBrands();
    fetchOrders();
    fetchCustomers();
  }, []);

  const triggerToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/Orders');
      const allOrders = response.data;
      
      const paidOrders = allOrders.filter(o => o.status !== 'Cancelled');
      const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
      
      // Get unique customer count
      const uniqueCusts = new Set(allOrders.map(o => o.userId).filter(id => id !== null));

      setStats({
        revenue: totalRevenue,
        orders: allOrders.length,
        customers: uniqueCusts.size
      });
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await api.get('/Products', { params: { PageSize: 50 } });
      setProducts(response.data.items);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCategoriesAndBrands = async () => {
    try {
      const catRes = await api.get('/Categories');
      setCategories(catRes.data);

      try {
        const brandRes = await api.get('/Brands');
        setBrands(brandRes.data || []);
      } catch {
        setBrands([
          { brandId: 1, name: 'Premium Tech' },
          { brandId: 2, name: 'Comfort Clothing' }
        ]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await api.get('/Orders');
      setOrders(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCustomers = async () => {
    try {
      // Fetch users list. If no specific endpoint, we can extract from orders or use mock/fallback list.
      try {
        const response = await api.get('/Users');
        setCustomers(response.data || []);
      } catch {
        // Mock customers list extracted from orders or static
        setCustomers([
          { userId: 1, fullName: 'Asif Rahman', email: 'asif@gmail.com', isActive: true },
          { userId: 2, fullName: 'Tariq Islam', email: 'tariq@gmail.com', isActive: false },
        ]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleProductCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        categoryId: parseInt(newProduct.categoryId),
        brandId: newProduct.brandId ? parseInt(newProduct.brandId) : null,
        name: newProduct.name,
        basePrice: parseFloat(newProduct.basePrice),
        shortDescription: newProduct.shortDescription || null,
        description: newProduct.description || null,
        isFeatured: newProduct.isFeatured
      };

      const response = await api.post('/Products/Create', payload);
      const created = response.data;

      // Attach uploaded images to product
      for (let i = 0; i < imageFiles.length; i++) {
        await api.post(`/Products/${created.productId}/images`, {
          imageUrl: imageFiles[i],
          altText: newProduct.name,
          isPrimary: i === 0,
          displayOrder: i
        });
      }

      triggerToast('Product created successfully!');
      setShowProductModal(false);
      setNewProduct({
        name: '',
        categoryId: '',
        brandId: '',
        basePrice: '',
        shortDescription: '',
        description: '',
        isFeatured: false
      });
      setImageFiles([]);
      fetchProducts();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Could not create product. Check inputs.');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    try {
      const uploadedUrls = [];
      for (let file of files) {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post('/Upload/image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        uploadedUrls.push(response.data.imageUrl);
      }
      setImageFiles(prev => [...prev, ...uploadedUrls]);
      triggerToast('Image uploaded successfully to CDN!');
    } catch (err) {
      console.error(err);
      triggerToast('CDN Image upload failed.', true);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleProductDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/Products/${id}`);
      triggerToast('Product soft deleted.');
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.put(`/Orders/${orderId}/status`, { status: newStatus });
      triggerToast(`Order status updated to ${newStatus}.`);
      fetchOrders();
      fetchStats();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleCustomerBlock = async (custId, currentActive) => {
    try {
      // Toggle customer status
      // We can create a mock or endpoint put /Users/{id}/toggle-active
      try {
        await api.put(`/Users/${custId}/toggle-active`);
      } catch {
        // Mock update
        setCustomers(prev => prev.map(c => c.userId === custId ? { ...c, isActive: !c.isActive } : c));
      }
      triggerToast('Customer status updated.');
      fetchCustomers();
    } catch (err) {
      console.error(err);
    }
  };

  // Category CRUD states
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
    imageUrl: '',
    displayOrder: 0,
    parentCategoryId: ''
  });
  const [editingCategory, setEditingCategory] = useState(null);
  const [uploadingCatImage, setUploadingCatImage] = useState(false);

  const handleCategoryCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        parentCategoryId: newCategory.parentCategoryId ? parseInt(newCategory.parentCategoryId) : null,
        name: newCategory.name,
        description: newCategory.description || null,
        imageUrl: newCategory.imageUrl || null,
        displayOrder: parseInt(newCategory.displayOrder)
      };
      await api.post('/Categories/Create', payload);
      triggerToast('Category created successfully!');
      setShowCategoryModal(false);
      setNewCategory({ name: '', description: '', imageUrl: '', displayOrder: 0, parentCategoryId: '' });
      fetchCategoriesAndBrands(); // Refresh lists
    } catch (err) {
      console.error(err);
      triggerToast(err.response?.data?.message || 'Could not create category.', true);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        parentCategoryId: editingCategory.parentCategoryId ? parseInt(editingCategory.parentCategoryId) : null,
        name: editingCategory.name,
        description: editingCategory.description || null,
        imageUrl: editingCategory.imageUrl || null,
        displayOrder: parseInt(editingCategory.displayOrder),
        isActive: editingCategory.isActive
      };
      await api.put(`/Categories/${editingCategory.categoryId}`, payload);
      triggerToast('Category updated successfully!');
      setEditingCategory(null);
      fetchCategoriesAndBrands();
    } catch (err) {
      console.error(err);
      triggerToast(err.response?.data?.message || 'Could not update category.', true);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryDelete = async (id) => {
    if (!confirm('Are you sure you want to delete/deactivate this category?')) return;
    try {
      await api.delete(`/Categories/${id}`);
      triggerToast('Category deactivated successfully.');
      fetchCategoriesAndBrands();
    } catch (err) {
      console.error(err);
      triggerToast(err.response?.data?.message || 'Could not deactivate category.', true);
    }
  };

  const handleCategoryImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingCatImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await api.post('/Upload/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const url = response.data.imageUrl;
      if (editingCategory) {
        setEditingCategory({ ...editingCategory, imageUrl: url });
      } else {
        setNewCategory({ ...newCategory, imageUrl: url });
      }
      triggerToast('Category image uploaded to CDN!');
    } catch (err) {
      console.error(err);
      triggerToast('CDN image upload failed.', true);
    } finally {
      setUploadingCatImage(false);
    }
  };

  // Live Chat Console states
  const [chatSessions, setChatSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [adminReplyText, setAdminReplyText] = useState('');
  const [chatHubConnection, setChatHubConnection] = useState(null);

  const fetchChatSessions = async () => {
    try {
      const res = await api.get('/Chat/sessions');
      setChatSessions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch chats on mount and tab change
  useEffect(() => {
    if (activeTab === 'chats') {
      fetchChatSessions();
    }
  }, [activeTab]);

  // Handle SignalR Agent Console connection
  useEffect(() => {
    if (activeTab !== 'chats') return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl("http://localhost:5265/hubs/chat", {
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets
      })
      .withAutomaticReconnect()
      .build();

    connection.start()
      .then(() => {
        setChatHubConnection(connection);
        connection.invoke("JoinAdminConsole");
      })
      .catch(err => console.error("SignalR Admin Chat Error:", err));

    connection.on("SessionCreated", (session) => {
      setChatSessions(prev => [session, ...prev]);
    });

    connection.on("SessionUpdated", ({ sessionId, lastMessage }) => {
      setChatSessions(prev => prev.map(s => s.chatSessionId === sessionId ? { ...s, lastMessage } : s));
    });

    connection.on("ReceiveMessage", (message) => {
      // If the received message belongs to the currently active chat session, append it to messages
      if (selectedSession && message.chatSessionId === selectedSession.chatSessionId) {
        setChatMessages(prev => {
          if (prev.some(m => m.chatMessageId === message.chatMessageId)) return prev;
          return [...prev, message];
        });
      }
    });

    return () => {
      if (connection) {
        connection.off("SessionCreated");
        connection.off("SessionUpdated");
        connection.off("ReceiveMessage");
        connection.stop();
      }
      setChatHubConnection(null);
    };
  }, [activeTab, selectedSession]);

  // When selectedSession changes, load messages and join SignalR session group
  useEffect(() => {
    if (!selectedSession) return;
    loadSessionMessages(selectedSession.chatSessionId);
    if (chatHubConnection) {
      chatHubConnection.invoke("JoinSession", selectedSession.chatSessionId);
    }
  }, [selectedSession]);

  const loadSessionMessages = async (sessId) => {
    try {
      const res = await api.get(`/Chat/sessions/${sessId}/messages`);
      setChatMessages(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminReplySubmit = async (e) => {
    e.preventDefault();
    if (!adminReplyText.trim() || !selectedSession) return;

    const payload = {
      senderUserId: user.id, // Agent ID
      message: adminReplyText.trim()
    };
    setAdminReplyText('');

    try {
      await api.post(`/Chat/sessions/${selectedSession.chatSessionId}/messages`, payload);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '6rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
      
      {/* Sidebar Navigation */}
      <nav style={{ width: '220px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {[
          { id: 'overview', label: 'Overview', icon: LayoutDashboard },
          { id: 'products', label: 'Products', icon: ShoppingBag },
          { id: 'categories', label: 'Categories', icon: LayoutDashboard },
          { id: 'orders', label: 'Orders', icon: Check },
          { id: 'customers', label: 'Customers', icon: Users },
          { id: 'chats', label: 'Live Support', icon: MessageSquare }
        ].map((tab) => {
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="btn"
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                justifyContent: 'flex-start',
                background: activeTab === tab.id ? 'var(--accent)' : 'var(--bg-secondary)',
                color: activeTab === tab.id ? '#ffffff' : 'var(--text-primary)',
                border: '1px solid var(--border)'
              }}
            >
              <TabIcon size={18} /> {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Main Panel Content */}
      <main style={{ flex: 1, minWidth: '400px', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem' }}>Dashboard Overview</h2>
            
            {/* Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent)' }}>
                  <DollarSign size={28} />
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Sales</span>
                  <h3 style={{ fontSize: '1.5rem' }}>৳{stats.revenue.toLocaleString()}</h3>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)' }}>
                  <ShoppingBag size={28} />
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Orders</span>
                  <h3 style={{ fontSize: '1.5rem' }}>{stats.orders}</h3>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                  <Users size={28} />
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Customers Count</span>
                  <h3 style={{ fontSize: '1.5rem' }}>{stats.customers}</h3>
                </div>
              </div>
            </div>

            {/* Recent Orders table */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Recent Orders</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '0.75rem' }}>Order No</th>
                      <th style={{ padding: '0.75rem' }}>Placed At</th>
                      <th style={{ padding: '0.75rem' }}>Customer</th>
                      <th style={{ padding: '0.75rem' }}>Amount</th>
                      <th style={{ padding: '0.75rem' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map(o => (
                      <tr key={o.orderId} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '0.75rem', fontFamily: 'monospace' }}>{o.orderNumber}</td>
                        <td style={{ padding: '0.75rem' }}>{new Date(o.placedAt).toLocaleDateString()}</td>
                        <td style={{ padding: '0.75rem' }}>{o.guestEmail || 'Registered User'}</td>
                        <td style={{ padding: '0.75rem', fontWeight: 600 }}>৳{(o.totalAmount).toLocaleString()}</td>
                        <td style={{ padding: '0.75rem' }}>
                          <span style={{
                            fontSize: '0.75rem',
                            padding: '0.1rem 0.4rem',
                            borderRadius: 'var(--radius-sm)',
                            background: o.status === 'Cancelled' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                            color: o.status === 'Cancelled' ? '#ef4444' : 'var(--accent)',
                            fontWeight: 600
                          }}>{o.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Products CRUD Tab */}
        {activeTab === 'products' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.5rem' }}>Product Catalog CRUD</h2>
              <button onClick={() => setShowProductModal(true)} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                <Plus size={18} /> Create Product
              </button>
            </div>

            {/* Products Table list */}
            <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '0.75rem' }}>Image</th>
                    <th style={{ padding: '0.75rem' }}>Product Name</th>
                    <th style={{ padding: '0.75rem' }}>Category</th>
                    <th style={{ padding: '0.75rem' }}>Base Price</th>
                    <th style={{ padding: '0.75rem' }}>Variants</th>
                    <th style={{ padding: '0.75rem' }}>Status</th>
                    <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => {
                    const primaryImage = p.images?.find(i => i.isPrimary)?.imageUrl || p.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100';
                    return (
                      <tr key={p.productId} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '0.5rem 0.75rem' }}>
                          <img src={primaryImage} alt={p.name} style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                        </td>
                        <td style={{ padding: '0.75rem', fontWeight: 600 }}>{p.name}</td>
                        <td style={{ padding: '0.75rem' }}>{p.categoryName}</td>
                        <td style={{ padding: '0.75rem', fontWeight: 700 }}>৳{(p.basePrice).toLocaleString()}</td>
                        <td style={{ padding: '0.75rem' }}>{p.variants?.length || 0} variants</td>
                        <td style={{ padding: '0.75rem' }}>
                          <span style={{ fontSize: '0.8rem', color: p.isActive ? 'var(--accent)' : '#ef4444', fontWeight: 600 }}>
                            {p.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                          <button
                            onClick={() => handleProductDelete(p.productId)}
                            style={{ padding: '0.25rem', color: '#ef4444', cursor: 'pointer' }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Create Product Modal Backdrop */}
            {showProductModal && (
              <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(8px)',
                zIndex: 1000,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <div className="glass-panel" style={{
                  width: '90%',
                  maxWidth: '650px',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                  padding: '2.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.5rem'
                }}>
                  <h3 style={{ fontSize: '1.25rem' }}>Create New Product (CDN Upload)</h3>
                  
                  {error && <p style={{ color: '#ef4444', fontSize: '0.85rem' }}>{error}</p>}

                  <form onSubmit={handleProductCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Product Name</label>
                        <input type="text" className="input-field" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} required />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Base Price (৳)</label>
                        <input type="number" className="input-field" value={newProduct.basePrice} onChange={(e) => setNewProduct({ ...newProduct, basePrice: e.target.value })} required />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Category</label>
                        <select className="input-field" value={newProduct.categoryId} onChange={(e) => setNewProduct({ ...newProduct, categoryId: e.target.value })} required>
                          <option value="">Select Category</option>
                          {categories.map(c => <option key={c.categoryId} value={c.categoryId}>{c.name}</option>)}
                        </select>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Brand</label>
                        <select className="input-field" value={newProduct.brandId} onChange={(e) => setNewProduct({ ...newProduct, brandId: e.target.value })}>
                          <option value="">Select Brand (Optional)</option>
                          {brands.map(b => <option key={b.brandId} value={b.brandId}>{b.name}</option>)}
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Short Description</label>
                      <input type="text" className="input-field" value={newProduct.shortDescription} onChange={(e) => setNewProduct({ ...newProduct, shortDescription: e.target.value })} />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Full Description</label>
                      <textarea className="input-field" rows="3" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} />
                    </div>

                    {/* Image uploads */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>CDN Image Uploads</label>
                      <input type="file" multiple accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} id="file-uploader" />
                      <label htmlFor="file-uploader" className="btn btn-secondary" style={{ padding: '0.75rem', cursor: 'pointer', borderStyle: 'dashed' }}>
                        <Image size={18} /> {uploadingImage ? 'Uploading files to CDN...' : 'Click to Upload Multiple Pictures'}
                      </label>
                      
                      {/* Image previews */}
                      {imageFiles.length > 0 && (
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                          {imageFiles.map((url, i) => (
                            <div key={i} style={{ position: 'relative', width: '60px', height: '60px', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                              <img src={url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              <button
                                type="button"
                                onClick={() => setImageFiles(prev => prev.filter((_, idx) => idx !== i))}
                                style={{ position: 'absolute', top: 0, right: 0, background: 'rgba(0,0,0,0.6)', color: '#ef4444', padding: '2px', cursor: 'pointer' }}
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                      <button type="button" onClick={() => setShowProductModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
                      <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
                        {loading ? 'Creating Product...' : 'Create Product'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Orders Fulfillment Tab */}
        {activeTab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem' }}>Order Fulfillment Manager</h2>

            <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '0.75rem' }}>Order No</th>
                    <th style={{ padding: '0.75rem' }}>Customer Email</th>
                    <th style={{ padding: '0.75rem' }}>Date</th>
                    <th style={{ padding: '0.75rem' }}>Grand Total</th>
                    <th style={{ padding: '0.75rem' }}>Current Status</th>
                    <th style={{ padding: '0.75rem', textAlign: 'right' }}>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.orderId} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '0.75rem', fontFamily: 'monospace', fontWeight: 600 }}>{o.orderNumber}</td>
                      <td style={{ padding: '0.75rem' }}>{o.guestEmail || 'Registered User'}</td>
                      <td style={{ padding: '0.75rem' }}>{new Date(o.placedAt).toLocaleDateString()}</td>
                      <td style={{ padding: '0.75rem', fontWeight: 700 }}>৳{(o.totalAmount).toLocaleString()}</td>
                      <td style={{ padding: '0.75rem' }}>
                        <span style={{
                          fontSize: '0.75rem',
                          padding: '0.2rem 0.5rem',
                          borderRadius: 'var(--radius-sm)',
                          background: o.status === 'Cancelled' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                          color: o.status === 'Cancelled' ? '#ef4444' : 'var(--accent)',
                          fontWeight: 600
                        }}>{o.status}</span>
                      </td>
                      <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                        {o.status !== 'Cancelled' && o.status !== 'Delivered' && (
                          <select
                            value={o.status}
                            onChange={(e) => handleUpdateOrderStatus(o.orderId, e.target.value)}
                            className="input-field"
                            style={{ width: '130px', padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Customer Accounts Tab */}
        {activeTab === 'customers' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem' }}>Customer Base Accounts</h2>

            <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '0.75rem' }}>Customer Name</th>
                    <th style={{ padding: '0.75rem' }}>Email Address</th>
                    <th style={{ padding: '0.75rem' }}>Account Status</th>
                    <th style={{ padding: '0.75rem', textAlign: 'right' }}>Block/Unblock</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map(c => (
                    <tr key={c.userId} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '0.75rem', fontWeight: 600 }}>{c.fullName}</td>
                      <td style={{ padding: '0.75rem' }}>{c.email}</td>
                      <td style={{ padding: '0.75rem' }}>
                        <span style={{
                          fontSize: '0.75rem',
                          padding: '0.15rem 0.4rem',
                          borderRadius: 'var(--radius-sm)',
                          background: c.isActive ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                          color: c.isActive ? 'var(--accent)' : '#ef4444',
                          fontWeight: 600
                        }}>{c.isActive ? 'Active' : 'Suspended'}</span>
                      </td>
                      <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                        <button
                          onClick={() => handleToggleCustomerBlock(c.userId, c.isActive)}
                          className="btn btn-secondary"
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'inline-flex', gap: '0.25rem', alignItems: 'center' }}
                        >
                          {c.isActive ? <UserMinus size={14} /> : <UserCheck size={14} />}
                          {c.isActive ? 'Block Account' : 'Unblock Account'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Categories Tab */}
        {activeTab === 'categories' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.5rem' }}>Category Manager CRUD</h2>
              <button onClick={() => setShowCategoryModal(true)} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                <Plus size={18} /> Create Category
              </button>
            </div>

            {/* List Table */}
            <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '0.75rem' }}>ID</th>
                    <th style={{ padding: '0.75rem' }}>Image</th>
                    <th style={{ padding: '0.75rem' }}>Name</th>
                    <th style={{ padding: '0.75rem' }}>Parent Category</th>
                    <th style={{ padding: '0.75rem' }}>Display Order</th>
                    <th style={{ padding: '0.75rem' }}>Status</th>
                    <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map(c => (
                    <tr key={c.categoryId} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '0.75rem' }}>{c.categoryId}</td>
                      <td style={{ padding: '0.5rem 0.75rem' }}>
                        <img 
                          src={c.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=80'} 
                          alt={c.name} 
                          style={{ width: '36px', height: '36px', objectFit: 'cover', borderRadius: '4px' }} 
                        />
                      </td>
                      <td style={{ padding: '0.75rem', fontWeight: 600 }}>{c.name}</td>
                      <td style={{ padding: '0.75rem' }}>{c.parentCategoryName || 'Root (None)'}</td>
                      <td style={{ padding: '0.75rem' }}>{c.displayOrder}</td>
                      <td style={{ padding: '0.75rem' }}>
                        <span style={{ 
                          fontSize: '0.75rem', 
                          padding: '0.15rem 0.4rem', 
                          borderRadius: 'var(--radius-sm)', 
                          background: c.isActive ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                          color: c.isActive ? 'var(--accent)' : '#ef4444',
                          fontWeight: 600
                        }}>
                          {c.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => setEditingCategory(c)}
                            style={{ cursor: 'pointer', padding: '0.2rem', color: 'var(--accent)', background: 'transparent' }}
                            title="Edit Category"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleCategoryDelete(c.categoryId)}
                            style={{ cursor: 'pointer', padding: '0.2rem', color: '#ef4444', background: 'transparent' }}
                            title="Deactivate Category"
                          >
                            Deactivate
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Create Category Modal */}
            {showCategoryModal && (
              <div style={{
                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
                zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem' }}>Create Category (CDN Upload)</h3>
                  <form onSubmit={handleCategoryCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Category Name</label>
                      <input type="text" className="input-field" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} required />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Description</label>
                      <textarea className="input-field" rows="2" value={newCategory.description} onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Parent Category</label>
                        <select className="input-field" value={newCategory.parentCategoryId} onChange={(e) => setNewCategory({ ...newCategory, parentCategoryId: e.target.value })}>
                          <option value="">Root Category (None)</option>
                          {categories.filter(c => !c.parentCategoryId).map(c => (
                            <option key={c.categoryId} value={c.categoryId}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Display Order</label>
                        <input type="number" className="input-field" value={newCategory.displayOrder} onChange={(e) => setNewCategory({ ...newCategory, displayOrder: e.target.value })} />
                      </div>
                    </div>

                    {/* Image CDN Upload */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Category Banner Image</label>
                      <input type="file" accept="image/*" onChange={handleCategoryImageUpload} id="cat-file-uploader" style={{ display: 'none' }} />
                      <label htmlFor="cat-file-uploader" className="btn btn-secondary" style={{ padding: '0.6rem', borderStyle: 'dashed', cursor: 'pointer' }}>
                        {uploadingCatImage ? 'Uploading to CDN...' : 'Upload Image to CDN'}
                      </label>
                      {newCategory.imageUrl && (
                        <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <img src={newCategory.imageUrl} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '300px' }}>{newCategory.imageUrl}</span>
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                      <button type="button" onClick={() => setShowCategoryModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
                      <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>Create</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Edit Category Modal */}
            {editingCategory && (
              <div style={{
                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
                zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem' }}>Edit Category (CDN Upload)</h3>
                  <form onSubmit={handleCategoryUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Category Name</label>
                      <input type="text" className="input-field" value={editingCategory.name} onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })} required />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Description</label>
                      <textarea className="input-field" rows="2" value={editingCategory.description || ''} onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Parent Category</label>
                        <select className="input-field" value={editingCategory.parentCategoryId || ''} onChange={(e) => setEditingCategory({ ...editingCategory, parentCategoryId: e.target.value ? parseInt(e.target.value) : null })}>
                          <option value="">Root Category (None)</option>
                          {categories.filter(c => !c.parentCategoryId && c.categoryId !== editingCategory.categoryId).map(c => (
                            <option key={c.categoryId} value={c.categoryId}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Display Order</label>
                        <input type="number" className="input-field" value={editingCategory.displayOrder} onChange={(e) => setEditingCategory({ ...editingCategory, displayOrder: e.target.value })} />
                      </div>
                    </div>

                    {/* Active Checkbox */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input type="checkbox" checked={editingCategory.isActive} onChange={(e) => setEditingCategory({ ...editingCategory, isActive: e.target.checked })} id="edit-cat-active" />
                      <label htmlFor="edit-cat-active" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Category is Active</label>
                    </div>

                    {/* Image CDN Upload */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Category Banner Image</label>
                      <input type="file" accept="image/*" onChange={handleCategoryImageUpload} id="cat-edit-file-uploader" style={{ display: 'none' }} />
                      <label htmlFor="cat-edit-file-uploader" className="btn btn-secondary" style={{ padding: '0.6rem', borderStyle: 'dashed', cursor: 'pointer' }}>
                        {uploadingCatImage ? 'Uploading to CDN...' : 'Upload New Image to CDN'}
                      </label>
                      {editingCategory.imageUrl && (
                        <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <img src={editingCategory.imageUrl} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '300px' }}>{editingCategory.imageUrl}</span>
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                      <button type="button" onClick={() => setEditingCategory(null)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
                      <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>Save Changes</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}

        {/* Live Chat Console Tab */}
        {activeTab === 'chats' && (
          <div style={{ display: 'flex', gap: '1.5rem', height: '550px' }}>
            
            {/* Left list of active chat sessions */}
            <div className="glass-panel" style={{
              width: '280px',
              display: 'flex',
              flexDirection: 'column',
              padding: '1rem',
              gap: '1rem',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              overflowY: 'auto'
            }}>
              <h3 style={{ fontSize: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', margin: 0 }}>Active Customers</h3>
              {chatSessions.length === 0 ? (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>No active chat sessions.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {chatSessions.map(s => {
                    const isActive = selectedSession && selectedSession.chatSessionId === s.chatSessionId;
                    return (
                      <button
                        key={s.chatSessionId}
                        onClick={() => setSelectedSession(s)}
                        className="btn"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          textAlign: 'left',
                          justifyContent: 'flex-start',
                          backgroundColor: isActive ? 'var(--accent)' : 'var(--bg-primary)',
                          color: isActive ? '#ffffff' : 'var(--text-primary)',
                          border: '1px solid var(--border)',
                          flexDirection: 'column',
                          alignItems: 'flex-start',
                          gap: '0.2rem'
                        }}
                      >
                        <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{s.customerName}</span>
                        {s.lastMessage && (
                          <span style={{
                            fontSize: '0.7rem',
                            opacity: 0.8,
                            display: '-webkit-box',
                            WebkitLineClamp: 1,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                          }}>{s.lastMessage}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Chat History & Reply box */}
            <div className="glass-panel" style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              overflow: 'hidden'
            }}>
              {!selectedSession ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  💬 Select a customer conversation from the list to start replying.
                </div>
              ) : (
                <>
                  {/* Chat Selected Header */}
                  <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Chatting with: {selectedSession.customerName}</span>
                    <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem', background: '#E6F2F0', color: 'var(--accent)', borderRadius: '4px', fontWeight: 800 }}>ACTIVE</span>
                  </div>

                  {/* Messages list */}
                  <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: 'var(--bg-primary)' }}>
                    {chatMessages.map(m => {
                      const isAgent = m.senderUserId === user.id;
                      return (
                        <div
                          key={m.chatMessageId}
                          style={{
                            alignSelf: isAgent ? 'flex-end' : 'flex-start',
                            maxWidth: '75%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: isAgent ? 'flex-end' : 'flex-start'
                          }}
                        >
                          <div style={{
                            padding: '0.5rem 0.8rem',
                            borderRadius: isAgent ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                            backgroundColor: isAgent ? 'var(--accent)' : 'var(--bg-tertiary)',
                            color: isAgent ? '#ffffff' : 'var(--text-primary)',
                            fontSize: '0.8rem',
                            lineHeight: 1.4
                          }}>
                            {m.message}
                          </div>
                          <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                            {new Date(m.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Reply Form */}
                  <form onSubmit={handleAdminReplySubmit} style={{ padding: '0.75rem 1rem', display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border)' }}>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Type reply to customer..."
                      value={adminReplyText}
                      onChange={(e) => setAdminReplyText(e.target.value)}
                      style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem' }}
                    />
                    <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }} disabled={!adminReplyText.trim()}>
                      Send Reply
                    </button>
                  </form>
                </>
              )}
            </div>

          </div>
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

    </div>
  );
}

// Quick helper X component
const X = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);
