import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, Search, Heart, User, LogOut, LayoutDashboard, Moon, Sun, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../context/AuthContext';

export default function Header({ onCartToggle }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const { cart } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDark, setIsDark] = useState(false);
  
  // Dropdown states
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);
  
  const accountMenuRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setShowAccountDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  };

  const handleLogout = () => {
    logout();
    setShowAccountDropdown(false);
    navigate('/');
  };

  // Helper to get initials
  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <header className="glass-panel" style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      borderRadius: '0 0 var(--radius-md) var(--radius-md)',
      borderWidth: '0 0 1px 0',
      backgroundColor: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border)'
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '75px',
        gap: '1rem'
      }}>
        
        {/* Brand Logo / site name (GroceryPOS) */}
        <Link to="/" style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem', cursor: 'pointer' }}>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            GroceryPOS
          </span>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontWeight: 500, letterSpacing: '0.02em' }}>
            One Place for All Your Choices
          </span>
        </Link>

        {/* Categories Navigation Links */}
        <nav className="desktop-only-nav" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <Link to="/catalog" className="nav-item" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>All Products</Link>
          <Link to="/catalog?categoryId=1" className="nav-item" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>Grocery</Link>
          <Link to="/catalog?categoryId=2" className="nav-item" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>Beverages</Link>
          <Link to="/catalog?categoryId=3" className="nav-item" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>Personal Care</Link>
          <Link to="/catalog?categoryId=4" className="nav-item" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>Household</Link>
        </nav>

        {/* Search bar input pill shape */}
        <form onSubmit={handleSearchSubmit} className="desktop-only-search" style={{ position: 'relative', width: '280px' }}>
          <input
            type="text"
            className="input-field"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              padding: '0.5rem 2.5rem 0.5rem 1.25rem', 
              fontSize: '0.85rem',
              borderRadius: '9999px',
              backgroundColor: 'var(--bg-primary)',
              borderColor: 'var(--border)'
            }}
          />
          <button type="submit" style={{
            position: 'absolute',
            right: '0.85rem',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center'
          }}>
            <Search size={16} />
          </button>
        </form>

        {/* Action icons / widgets */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          
          {/* Light/Dark Toggle */}
          <button onClick={toggleTheme} style={{ color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }} title="Toggle Theme">
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Lang Selector */}
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', cursor: 'default' }}>বাং</span>

          {/* Wishlist */}
          <Link to="/dashboard" style={{ color: 'var(--text-primary)', display: 'flex', alignItems: 'center' }} title="Wishlist">
            <Heart size={20} />
          </Link>

          {/* Cart sliding drawer toggle */}
          <button onClick={onCartToggle} style={{ position: 'relative', cursor: 'pointer', color: 'var(--text-primary)', display: 'flex', alignItems: 'center' }} title="Cart">
            <ShoppingBag size={20} />
            {cart.items.length > 0 && (
              <span style={{
                position: 'absolute',
                top: '-6px',
                right: '-6px',
                background: 'var(--accent)',
                color: '#ffffff',
                borderRadius: '50%',
                width: '16px',
                height: '16px',
                fontSize: '0.65rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {cart.items.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
          </button>

          {/* ACCOUNT MENU DROPDOWN (Main Feature requirement) */}
          <div ref={accountMenuRef} style={{ position: 'relative' }}>
            <button 
              onClick={() => setShowAccountDropdown(!showAccountDropdown)} 
              style={{ 
                cursor: 'pointer', 
                color: 'var(--text-primary)', 
                display: 'flex', 
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                border: '1.5px solid var(--border)',
                background: user ? 'var(--accent)' : 'transparent',
                color: user ? '#ffffff' : 'var(--text-primary)',
                fontWeight: 700,
                fontSize: '0.85rem'
              }}
              title="Account Options"
            >
              {user ? (
                <span>{getInitials(user.fullName)}</span>
              ) : (
                <User size={18} />
              )}
            </button>

            {showAccountDropdown && (
              <div className="glass-panel dropdown-menu" style={{
                position: 'absolute',
                top: 'calc(100% + 10px)',
                right: 0,
                width: '260px',
                padding: '0.75rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                zIndex: 101,
                border: '1px solid var(--border)',
                boxShadow: 'var(--shadow-lg)'
              }}>
                {/* CASE A: Anonymous User */}
                {!user ? (
                  <>
                    <Link 
                      to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`}
                      onClick={() => setShowAccountDropdown(false)}
                      className="dropdown-item"
                      style={{ padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}
                    >
                      Login
                    </Link>
                    <Link 
                      to={`/login?mode=register&redirect=${encodeURIComponent(location.pathname + location.search)}`}
                      onClick={() => setShowAccountDropdown(false)}
                      className="dropdown-item"
                      style={{ padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}
                    >
                      Register
                    </Link>
                  </>
                ) : (
                  /* CASE B & C: Logged In User */
                  <>
                    {/* User Profile Header Block */}
                    <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '0.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                          {user.fullName}
                        </span>
                        {user.isAdmin && (
                          <span style={{ fontSize: '0.6rem', padding: '0.15rem 0.4rem', borderRadius: '4px', background: '#FEF3C7', color: '#D97706', fontWeight: 800 }}>
                            Admin
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {user.email}
                      </span>
                    </div>

                    {/* CASE C: Admin - extra Dashboard option */}
                    {user.isAdmin && (
                      <Link 
                        to="/admin" 
                        onClick={() => setShowAccountDropdown(false)}
                        className="dropdown-item"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', fontWeight: 600, color: 'var(--accent)' }}
                      >
                        <LayoutDashboard size={16} /> Dashboard
                      </Link>
                    )}

                    <Link 
                      to="/dashboard" 
                      onClick={() => setShowAccountDropdown(false)}
                      className="dropdown-item"
                      style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                    >
                      My Orders
                    </Link>
                    <Link 
                      to="/dashboard" 
                      onClick={() => setShowAccountDropdown(false)}
                      className="dropdown-item"
                      style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                    >
                      My Profile
                    </Link>
                    
                    <div style={{ height: '1px', backgroundColor: 'var(--border)', margin: '0.25rem 0' }} />
                    
                    <button 
                      onClick={handleLogout}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', width: '100%', textAlign: 'left', cursor: 'pointer', color: '#ef4444', fontSize: '0.9rem' }}
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Mobile hamburger menu toggle */}
          <button 
            className="mobile-only-toggle" 
            onClick={() => setShowMobileNav(!showMobileNav)}
            style={{ color: 'var(--text-primary)', cursor: 'pointer', display: 'none' }}
          >
            {showMobileNav ? <X size={24} /> : <Menu size={24} />}
          </button>

        </div>
      </div>

      {/* Mobile nav links block */}
      {showMobileNav && (
        <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: 'var(--bg-secondary)' }}>
          <Link to="/catalog" onClick={() => setShowMobileNav(false)} style={{ fontWeight: 600 }}>All Products</Link>
          <Link to="/catalog?categoryId=1" onClick={() => setShowMobileNav(false)} style={{ fontWeight: 600 }}>Grocery</Link>
          <Link to="/catalog?categoryId=2" onClick={() => setShowMobileNav(false)} style={{ fontWeight: 600 }}>Beverages</Link>
          <Link to="/catalog?categoryId=3" onClick={() => setShowMobileNav(false)} style={{ fontWeight: 600 }}>Personal Care</Link>
          <Link to="/catalog?categoryId=4" onClick={() => setShowMobileNav(false)} style={{ fontWeight: 600 }}>Household</Link>
        </div>
      )}

      <style>{`
        .nav-item {
          transition: var(--transition-smooth);
          border-bottom: 2px solid transparent;
          padding-bottom: 2px;
        }
        .nav-item:hover {
          color: var(--accent) !important;
          border-bottom-color: var(--accent);
        }
        .dropdown-item {
          transition: var(--transition-smooth);
        }
        .dropdown-item:hover {
          background-color: var(--bg-tertiary);
          color: var(--accent) !important;
        }
        @media (max-width: 768px) {
          .desktop-only-nav, .desktop-only-search {
            display: none !important;
          }
          .mobile-only-toggle {
            display: flex !important;
          }
        }
      `}</style>
    </header>
  );
}
