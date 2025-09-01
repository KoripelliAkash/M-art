import { authenticatedRequest } from './api';

export const getCartItems = async () => {
  return authenticatedRequest('/api/cart');
};

export const addCartItem = async (productId, quantity) => {
  return authenticatedRequest('/api/cart', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
};

export const updateCartItem = async (productId, quantity) => {
  return authenticatedRequest('/api/cart', {
    method: 'PUT',
    body: JSON.stringify({ productId, quantity }),
  });
};

export const removeCartItem = async (productId) => {
  return authenticatedRequest('/api/cart', {
    method: 'DELETE',
    body: JSON.stringify({ productId }),
  });
};