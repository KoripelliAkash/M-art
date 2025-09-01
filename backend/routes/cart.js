const express = require('express');
const supabase = require('../config/supabase');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get cart items
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { data: cartItems, error } = await supabase
      .from('cart')
      .select(`
        quantity,
        products (*)
      `)
      .eq('user_id', req.user.id);

    if (error) {
      throw error;
    }

    // Format the response
    const formattedItems = cartItems.map(item => ({
      product_id: item.products.id,
      name: item.products.name,
      description: item.products.description,
      price: item.products.price,
      image_url: item.products.image_url,
      quantity: item.quantity
    }));

    res.json(formattedItems);
  } catch (error) {
    console.error('Error fetching cart items:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add to cart
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    // Check if product exists
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('*')
      .eq('id', productId)
      .single();

    if (productError) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if item already exists in cart
    const { data: existingItem, error: existingError } = await supabase
      .from('cart')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('product_id', productId)
      .single();

    let result;

    if (existingItem) {
      // Update quantity if item exists
      const newQuantity = existingItem.quantity + quantity;
      const { data, error } = await supabase
        .from('cart')
        .update({ quantity: newQuantity })
        .eq('id', existingItem.id)
        .select(`
          quantity,
          products (*)
        `)
        .single();

      if (error) throw error;
      result = data;
    } else {
      // Add new item to cart
      const { data, error } = await supabase
        .from('cart')
        .insert([{
          user_id: req.user.id,
          product_id: productId,
          quantity: quantity
        }])
        .select(`
          quantity,
          products (*)
        `)
        .single();

      if (error) throw error;
      result = data;
    }

    // Format the response
    const formattedItem = {
      product_id: result.products.id,
      name: result.products.name,
      description: result.products.description,
      price: result.products.price,
      image_url: result.products.image_url,
      quantity: result.quantity
    };

    res.json(formattedItem);
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update cart item quantity
router.put('/', authenticateToken, async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (quantity < 1) {
      return res.status(400).json({ error: 'Quantity must be at least 1' });
    }

    // Get the cart item
    const { data: cartItem, error: cartError } = await supabase
      .from('cart')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('product_id', productId)
      .single();

    if (cartError) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    // Update quantity
    const { data, error } = await supabase
      .from('cart')
      .update({ quantity: quantity })
      .eq('id', cartItem.id)
      .select(`
        quantity,
        products (*)
      `)
      .single();

    if (error) throw error;

    // Format the response
    const formattedItem = {
      product_id: data.products.id,
      name: data.products.name,
      description: data.products.description,
      price: data.products.price,
      image_url: data.products.image_url,
      quantity: data.quantity
    };

    res.json(formattedItem);
  } catch (error) {
    console.error('Error updating cart:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Remove from cart
router.delete('/', authenticateToken, async (req, res) => {
  try {
    const { productId } = req.body;

    const { error } = await supabase
      .from('cart')
      .delete()
      .eq('user_id', req.user.id)
      .eq('product_id', productId);

    if (error) {
      throw error;
    }

    res.status(204).send();
  } catch (error) {
    console.error('Error removing from cart:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Clear cart
router.delete('/clear', authenticateToken, async (req, res) => {
  try {
    const { error } = await supabase
      .from('cart')
      .delete()
      .eq('user_id', req.user.id);

    if (error) {
      throw error;
    }

    res.status(204).send();
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;