import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, Sparkles, CreditCard } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartDrawer() {
  const navigate = useNavigate();
  const { 
    cartItems, 
    isCartOpen, 
    setIsCartOpen, 
    addToCart, 
    removeFromCart, 
    removeItemCompletely, 
    clearCart, 
    cartTotal 
  } = useCart();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-brand-secondary/60 backdrop-blur-md transition-opacity animate-fade-in"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex">
        {/* Drawer Body */}
        <div className="w-screen max-w-md bg-white shadow-2xl p-6 sm:p-8 flex flex-col justify-between h-full animate-slide-in-right border-l border-gray-100">
          
          {/* Header */}
          <div>
            <div className="flex justify-between items-center pb-5 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 bg-brand-primary rounded-xl flex items-center justify-center text-white font-bold shadow-md shadow-brand-primary/20">
                  🛒
                </div>
                <div>
                  <h2 className="text-lg font-black text-brand-secondary">Your Cart</h2>
                  {cartItems.length > 0 && (
                    <p className="text-[10px] text-gray-400 font-bold mt-0.5 uppercase tracking-wider">
                      From {cartItems[0].restaurantName}
                    </p>
                  )}
                </div>
              </div>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="w-10 h-10 rounded-full bg-gray-50 hover:bg-red-50 text-gray-400 hover:text-red-500 flex items-center justify-center border border-gray-200/50 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 my-6 overflow-y-auto pr-1 space-y-4">
            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center text-gray-300 mb-4 border border-dashed border-gray-200">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-base font-black text-brand-secondary">Your cart is empty</h3>
                <p className="text-gray-400 text-xs font-semibold mt-1 max-w-[240px]">
                  Add signature dishes from gourmet kitchens to satisfy your cravings.
                </p>
              </div>
            ) : (
              cartItems.map((item) => (
                <div 
                  key={item.id}
                  className="flex gap-4 p-4 bg-gray-50/50 rounded-2xl border border-gray-100 hover:border-gray-200 transition-all group"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-200/50">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>

                  <div className="flex-1 flex flex-col justify-between text-left">
                    <div>
                      <h4 className="font-extrabold text-sm text-brand-secondary line-clamp-1 leading-snug">
                        {item.name}
                      </h4>
                      <p className="text-xs font-black text-brand-primary mt-0.5">${item.price.toFixed(2)}</p>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center bg-white border border-gray-200 rounded-xl px-1.5 py-1 gap-3">
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="w-5 h-5 rounded-md hover:bg-gray-100 flex items-center justify-center text-gray-500 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-black text-brand-secondary">{item.quantity}</span>
                        <button 
                          onClick={() => addToCart(item, item.restaurantId, item.restaurantName)}
                          className="w-5 h-5 rounded-md hover:bg-gray-100 flex items-center justify-center text-gray-500 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button 
                        onClick={() => removeItemCompletely(item.id)}
                        className="text-gray-400 hover:text-red-500 p-1 rounded-lg hover:bg-red-50 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Calculations */}
          <div className="border-t border-gray-100 pt-6 space-y-4">
            {cartItems.length > 0 && (
              <>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-gray-500">
                    <span>Subtotal</span>
                    <span>${cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-gray-500">
                    <span>Delivery</span>
                    <span className="text-green-600 font-extrabold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> FREE (VIP)
                    </span>
                  </div>
                  <div className="border-t border-dashed border-gray-150 my-2 pt-2 flex justify-between text-base font-black text-brand-secondary">
                    <span>Total</span>
                    <span className="text-brand-primary">${cartTotal.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={clearCart}
                    className="flex-1 py-3.5 border border-gray-200 hover:border-red-200 text-gray-500 hover:text-red-500 font-bold rounded-2xl text-xs transition-colors cursor-pointer"
                  >
                    Clear
                  </button>
                  <button 
                    onClick={handleCheckout}
                    className="flex-[2.5] py-3.5 bg-brand-primary hover:bg-orange-600 text-white font-extrabold rounded-2xl text-xs transition-all shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Checkout Now</span>
                  </button>
                </div>
              </>
            )}

            {cartItems.length === 0 && (
              <button 
                onClick={() => setIsCartOpen(false)}
                className="w-full py-4 bg-brand-secondary text-white font-extrabold rounded-2xl hover:bg-slate-900 transition-colors shadow-lg shadow-brand-secondary/10 cursor-pointer text-xs"
              >
                Start Exploring
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
