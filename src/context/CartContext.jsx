import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(undefined);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = sessionStorage.getItem('bitedash_cart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (e) {
      console.warn("Could not read cart from sessionStorage:", e);
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem('bitedash_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.warn("Could not save cart to sessionStorage:", e);
    }
  }, [cartItems]);

  const addToCart = (item, restaurantId, restaurantName) => {
    setCartItems((prevItems) => {
      // Check if adding from another restaurant
      const differentRestaurant = prevItems.some((i) => i.restaurantId !== restaurantId);
      
      let baseItems = prevItems;
      if (differentRestaurant) {
        // Automatically clear cart of other restaurant items to match real food delivery patterns
        baseItems = [];
      }

      const existingItem = baseItems.find((i) => i.id === item.id);

      if (existingItem) {
        return baseItems.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      
      return [
        ...baseItems,
        {
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          quantity: 1,
          restaurantId,
          restaurantName
        }
      ];
    });
  };

  const removeFromCart = (itemId) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.id === itemId);
      if (existingItem && existingItem.quantity > 1) {
        return prevItems.map((i) =>
          i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i
        );
      }
      return prevItems.filter((i) => i.id !== itemId);
    });
  };

  const removeItemCompletely = (itemId) => {
    setCartItems((prevItems) => prevItems.filter((i) => i.id !== itemId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartTotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        removeItemCompletely,
        clearCart,
        cartTotal,
        cartCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
