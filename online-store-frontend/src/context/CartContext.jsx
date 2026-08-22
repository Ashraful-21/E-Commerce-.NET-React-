import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { token, user } = useAuth();
  const [cart, setCart] = useState({ items: [], subtotal: 0 });
  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionId] = useState(null);

  // Initialize Session ID for Guest
  useEffect(() => {
    let sId = localStorage.getItem('cartSessionId');
    if (!sId) {
      sId = 'sess_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      localStorage.setItem('cartSessionId', sId);
    }
    setSessionId(sId);
  }, []);

  // Fetch Cart on mount or user change
  useEffect(() => {
    if (sessionId) {
      fetchCart();
    }
  }, [token, sessionId]);

  // Handle Cart merging upon login
  useEffect(() => {
    if (user && sessionId) {
      mergeGuestCart();
    }
  }, [user]);

  const mergeGuestCart = async () => {
    try {
      await api.post(`/Carts/merge?sessionId=${sessionId}`);
      // Generate a new guest session id after merge to prevent re-merges
      const newSessId = 'sess_' + Math.random().toString(36).substring(2, 15);
      localStorage.setItem('cartSessionId', newSessId);
      setSessionId(newSessId);
      fetchCart();
    } catch (error) {
      console.error('Error merging cart:', error);
    }
  };

  const fetchCart = async () => {
    setLoading(true);
    try {
      const params = {};
      if (!token) {
        params.sessionId = sessionId;
      }
      const response = await api.get('/Carts', { params });
      setCart(response.data);
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (variantId, quantity = 1) => {
    try {
      const payload = { variantId, quantity };
      if (!token) {
        payload.sessionId = sessionId;
      }
      const response = await api.post('/Carts/items', payload);
      setCart(response.data);
      return true;
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  };

  const updateQuantity = async (variantId, quantity) => {
    try {
      const payload = { quantity };
      if (!token) {
        payload.sessionId = sessionId;
      }
      const response = await api.put(`/Carts/items/${variantId}`, payload);
      setCart(response.data);
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const removeFromCart = async (variantId) => {
    try {
      const params = {};
      if (!token) {
        params.sessionId = sessionId;
      }
      const response = await api.delete(`/Carts/items/${variantId}`, { params });
      setCart(response.data);
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const clearCartState = () => {
    setCart({ items: [], subtotal: 0 });
  };

  return (
    <CartContext.Provider value={{ cart, loading, sessionId, addToCart, updateQuantity, removeFromCart, fetchCart, clearCartState }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
