import { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    // Retrieve from local storage if available
    const savedCart = localStorage.getItem('cartItems');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product) => {
    setCartItems(prev => {
      const existingItem = prev.find(item => item._id === product._id);
      if (existingItem) {
        return prev.map(item => 
          item._id === product._id 
            ? { ...item, qty: item.qty + 1 } 
            : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCartItems(prev => prev.filter(item => item._id !== id));
  };

  const updateQuantity = (id, increase) => {
    setCartItems(prev => prev.map(item => {
      if (item._id === id) {
        let newQty = item.qty + (increase ? 1 : -1);
        if (newQty < 1) newQty = 1;
        return { ...item, qty: newQty };
      }
      return item;
    }));
  };
  
  const clearCart = () => setCartItems([]);

  const cartTotalAmount = cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const cartItemCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

  return (
    <CartContext.Provider value={{ 
      cartItems, 
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      clearCart,
      cartTotalAmount,
      cartItemCount
    }}>
      {children}
    </CartContext.Provider>
  );
};
