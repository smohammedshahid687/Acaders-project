import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  ShoppingBag, 
  Sparkles, 
  CreditCard, 
  User, 
  Mail, 
  MapPin, 
  Check, 
  AlertTriangle, 
  Loader2, 
  Award,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const navigate = useNavigate();
  const { cartItems, cartTotal, clearCart } = useCart();
  
  // State for Customer Details
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card'); // card, paypal, cod
  
  // State for order processing
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [placedOrderDetails, setPlacedOrderDetails] = useState(null);
  
  // Validation Errors
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    document.title = "Gourmet Checkout - BiteDash";
    
    // Attempt to pre-fill from session storage
    try {
      const savedUser = sessionStorage.getItem('registeredUser') || sessionStorage.getItem('currentUser');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed.fullName) setFullName(parsed.fullName);
        if (parsed.email) setEmail(parsed.email);
      }
    } catch (e) {
      console.warn("Could not read credentials for pre-fill:", e);
    }
  }, []);

  const validateForm = () => {
    const errors = {};
    if (!fullName.trim()) {
      errors.fullName = "Full Name is required";
    } else if (fullName.trim().length < 3) {
      errors.fullName = "Name must be at least 3 characters";
    }

    if (!email.trim()) {
      errors.email = "Email address is required";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        errors.email = "Please enter a valid email format";
      }
    }

    if (!address.trim()) {
      errors.address = "Delivery address is required";
    } else if (address.trim().length < 10) {
      errors.address = "Please enter a complete address (minimum 10 characters)";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) return;
    if (cartItems.length === 0) return;

    setLoading(true);

    // Map cart items to API schemas
    const orderItemsPayload = cartItems.map(item => ({
      dish_name: item.name,
      price: item.price,
      quantity: item.quantity
    }));

    const orderPayload = {
      restaurant_name: cartItems[0].restaurantName || "Gourmet Kitchen",
      total_price: cartTotal,
      customer_name: fullName.trim(),
      customer_email: email.trim(),
      delivery_address: address.trim(),
      payment_method: paymentMethod,
      items: orderItemsPayload
    };

    try {
      const response = await fetch("http://localhost:8000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${sessionStorage.getItem('jwt_token')}`
        },
        body: JSON.stringify(orderPayload)
      });

      if (!response.ok) {
        if (response.status === 401) {
          sessionStorage.removeItem('jwt_token');
          sessionStorage.removeItem('currentUser');
          navigate('/login', { state: { error: "Session expired. Please sign in again to complete checkout." } });
          return;
        }
        throw new Error("Failed to place order. Server returned error status.");
      }

      const data = await response.json();
      setPlacedOrderDetails(data);
      setOrderSuccess(true);
      
      // Clear global cart state
      clearCart();
    } catch (err) {
      console.error("Order submission failure:", err);
      setError(err.message || "Something went wrong while connecting to the gourmet ordering server.");
    } finally {
      setLoading(false);
    }
  };

  // If order was placed successfully, show beautiful animated overlay
  if (orderSuccess && placedOrderDetails) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex items-center justify-center p-4">
        {/* Confetti background particles & success card */}
        <div className="bg-white max-w-lg w-full rounded-3xl border border-gray-100 p-8 text-center shadow-2xl relative overflow-hidden animate-[scale-in_0.4s_ease-out]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full blur-2xl" />
          
          {/* Animated Green Checkmark Ring */}
          <div className="w-20 h-20 bg-green-50 text-green-500 border border-green-200 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl font-bold shadow-lg shadow-green-500/15 animate-[bounce_1s_infinite]">
            <Check className="w-10 h-10" />
          </div>

          <span className="text-brand-primary text-xs font-black uppercase tracking-wider">Order Placed Successfully!</span>
          <h2 className="text-2xl sm:text-3xl font-black text-brand-secondary mt-1">Your Chef is Ready!</h2>
          <p className="text-gray-400 text-xs font-semibold mt-2 px-4 leading-relaxed">
            Thank you for ordering with BiteDash. Your payment was verified, and our kitchen team is now handcrafting your gourmet dishes.
          </p>

          {/* Details Box */}
          <div className="bg-gray-50/80 rounded-2xl p-5 my-6 text-left border border-gray-100 text-xs space-y-3">
            <div className="flex justify-between items-center pb-2.5 border-b border-gray-150/50">
              <span className="text-gray-400 font-bold">Order ID</span>
              <span className="font-black text-brand-secondary text-right">#BD-00{placedOrderDetails.id}</span>
            </div>
            <div className="flex justify-between items-center pb-2.5 border-b border-gray-150/50">
              <span className="text-gray-400 font-bold">Kitchen</span>
              <span className="font-black text-brand-secondary text-right">{placedOrderDetails.restaurant_name}</span>
            </div>
            <div className="flex justify-between items-center pb-2.5 border-b border-gray-150/50">
              <span className="text-gray-400 font-bold">Deliver To</span>
              <span className="font-extrabold text-brand-secondary truncate max-w-[200px] text-right">{placedOrderDetails.delivery_address}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400 font-bold">Total Charged</span>
              <span className="font-black text-brand-primary text-base">${placedOrderDetails.total_price.toFixed(2)}</span>
            </div>
          </div>

          {/* Return CTA */}
          <button 
            onClick={() => navigate(`/order-status/${placedOrderDetails.id}`)}
            className="w-full py-4 bg-brand-primary text-white font-extrabold rounded-2xl hover:bg-orange-600 transition-colors shadow-lg shadow-brand-primary/20 cursor-pointer text-xs"
          >
            Track Order Status
          </button>
        </div>
      </div>
    );
  }

  // Handle Empty Cart Guard
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 max-w-md w-full text-center shadow-xl">
          <div className="w-16 h-16 bg-orange-50 text-brand-primary rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl font-bold border border-orange-100 shadow-sm shadow-brand-primary/10">
            🛒
          </div>
          <h3 className="text-xl font-black text-brand-secondary">Checkout is Empty</h3>
          <p className="text-gray-400 text-xs font-semibold mt-2 leading-relaxed">
            You don't have any culinary delicacies in your basket yet. Search local kitchens to fill up!
          </p>
          <button 
            onClick={() => navigate('/customer-dashboard')}
            className="mt-6 w-full py-3.5 bg-brand-primary text-white font-extrabold rounded-2xl hover:bg-orange-600 transition-colors shadow-lg shadow-brand-primary/20 cursor-pointer text-xs flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Browse Gourmet Kitchens</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 font-sans pb-20 relative">
      {/* Top Navbar */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/customer-dashboard" className="flex items-center gap-2 cursor-pointer group">
              <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center text-white font-bold shadow-md shadow-brand-primary/20 group-hover:scale-105 transition-transform duration-300">
                ⚡
              </div>
              <span className="text-lg font-black text-brand-secondary">BiteDash</span>
            </Link>

            <div className="flex items-center gap-4">
              <Link 
                to="/customer-dashboard"
                className="flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-brand-primary transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Dashboard</span>
              </Link>

              <div className="flex items-center gap-2 px-3 py-1.5 bg-brand-primary/10 text-brand-primary rounded-full text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Secure Checkout</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Page title */}
        <div className="text-left mb-8">
          <span className="text-brand-primary font-bold text-xs uppercase tracking-wider">Finalise Your Feast</span>
          <h1 className="text-3xl font-black text-brand-secondary mt-1">Gourmet Checkout</h1>
          <p className="text-gray-400 text-xs font-medium mt-1">Gourmet signature dishes ready from {cartItems[0].restaurantName}.</p>
        </div>

        {/* Responsive Grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT PANEL: Billing & Delivery Details Form */}
          <div className="lg:col-span-7 space-y-6">
            <form onSubmit={handlePlaceOrder} className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-150/60 shadow-xs space-y-6">
              
              <div className="text-left border-b border-gray-100 pb-3">
                <h3 className="text-base font-black text-brand-secondary">Delivery Coordinates</h3>
                <p className="text-gray-400 text-[11px] font-medium mt-0.5">Please fill in your current details so we can deliver warm dishes.</p>
              </div>

              {/* Error Warning Block */}
              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 border border-red-100 animate-shake">
                  <AlertTriangle className="w-4.5 h-4.5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Full Name field */}
              <div className="text-left space-y-2">
                <label className="text-xs font-bold text-gray-500 block">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <User className="w-4.5 h-4.5" />
                  </div>
                  <input 
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (formErrors.fullName) setFormErrors(prev => ({ ...prev, fullName: null }));
                    }}
                    placeholder="Enter your full name"
                    className={`w-full pl-10 pr-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white rounded-2xl border text-xs font-semibold focus:outline-none transition-all ${
                      formErrors.fullName 
                        ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-100' 
                        : 'border-gray-200 focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10'
                    }`}
                  />
                </div>
                {formErrors.fullName && (
                  <p className="text-[10px] text-red-500 font-extrabold flex items-center gap-1 pl-1">
                    <span>⚠️</span> {formErrors.fullName}
                  </p>
                )}
              </div>

              {/* Email Address field */}
              <div className="text-left space-y-2">
                <label className="text-xs font-bold text-gray-500 block">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Mail className="w-4.5 h-4.5" />
                  </div>
                  <input 
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (formErrors.email) setFormErrors(prev => ({ ...prev, email: null }));
                    }}
                    placeholder="you@example.com"
                    className={`w-full pl-10 pr-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white rounded-2xl border text-xs font-semibold focus:outline-none transition-all ${
                      formErrors.email 
                        ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-100' 
                        : 'border-gray-200 focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10'
                    }`}
                  />
                </div>
                {formErrors.email && (
                  <p className="text-[10px] text-red-500 font-extrabold flex items-center gap-1 pl-1">
                    <span>⚠️</span> {formErrors.email}
                  </p>
                )}
              </div>

              {/* Delivery Address field */}
              <div className="text-left space-y-2">
                <label className="text-xs font-bold text-gray-500 block">Delivery Address</label>
                <div className="relative">
                  <div className="absolute top-3.5 left-3.5 flex items-start pointer-events-none text-gray-400">
                    <MapPin className="w-4.5 h-4.5" />
                  </div>
                  <textarea 
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      if (formErrors.address) setFormErrors(prev => ({ ...prev, address: null }));
                    }}
                    placeholder="Enter your full street address, apartment number, and zip code"
                    rows="3"
                    className={`w-full pl-10 pr-4 py-3.5 bg-gray-50/50 hover:bg-gray-50 focus:bg-white rounded-2xl border text-xs font-semibold focus:outline-none transition-all resize-none ${
                      formErrors.address 
                        ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-100' 
                        : 'border-gray-200 focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10'
                    }`}
                  />
                </div>
                {formErrors.address && (
                  <p className="text-[10px] text-red-500 font-extrabold flex items-center gap-1 pl-1">
                    <span>⚠️</span> {formErrors.address}
                  </p>
                )}
              </div>

              {/* Payment Methods Selection */}
              <div className="text-left space-y-3 pt-2">
                <label className="text-xs font-bold text-gray-500 block">Preferred Payment Option</label>
                <div className="grid grid-cols-3 gap-3">
                  
                  {/* Credit Card Selector */}
                  <div 
                    onClick={() => setPaymentMethod('card')}
                    className={`p-4 rounded-2xl border cursor-pointer flex flex-col items-center justify-center gap-2 text-center transition-all ${
                      paymentMethod === 'card'
                        ? 'border-brand-primary bg-brand-primary/5 text-brand-primary shadow-xs ring-2 ring-brand-primary/20'
                        : 'border-gray-200 hover:border-gray-300 text-gray-500'
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span className="text-[10.5px] font-black">Credit Card</span>
                  </div>

                  {/* PayPal Selector */}
                  <div 
                    onClick={() => setPaymentMethod('paypal')}
                    className={`p-4 rounded-2xl border cursor-pointer flex flex-col items-center justify-center gap-2 text-center transition-all ${
                      paymentMethod === 'paypal'
                        ? 'border-brand-primary bg-brand-primary/5 text-brand-primary shadow-xs ring-2 ring-brand-primary/20'
                        : 'border-gray-200 hover:border-gray-300 text-gray-500'
                    }`}
                  >
                    <span className="text-sm font-black italic">PayPal</span>
                    <span className="text-[10.5px] font-black">Online Wallet</span>
                  </div>

                  {/* Cash on Delivery Selector */}
                  <div 
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-4 rounded-2xl border cursor-pointer flex flex-col items-center justify-center gap-2 text-center transition-all ${
                      paymentMethod === 'cod'
                        ? 'border-brand-primary bg-brand-primary/5 text-brand-primary shadow-xs ring-2 ring-brand-primary/20'
                        : 'border-gray-200 hover:border-gray-300 text-gray-500'
                    }`}
                  >
                    <span className="text-sm">💵</span>
                    <span className="text-[10.5px] font-black">Cash on Delivery</span>
                  </div>

                </div>
              </div>

            </form>
          </div>

          {/* RIGHT PANEL: Order Summary Columns */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-150/60 shadow-xs flex flex-col justify-between">
              
              {/* Card Title */}
              <div className="text-left border-b border-gray-100 pb-3 mb-5">
                <h3 className="text-base font-black text-brand-secondary flex items-center gap-1.5">
                  <ShoppingBag className="w-4.5 h-4.5 text-brand-primary" />
                  <span>Basket Summary</span>
                </h3>
              </div>

              {/* Items List */}
              <div className="max-h-[220px] overflow-y-auto pr-1 divide-y divide-gray-100/60 mb-5">
                {cartItems.map((item) => (
                  <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center gap-3 justify-between text-left">
                    <div className="flex gap-2.5 flex-1 min-w-0">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-200/50">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <h4 className="font-extrabold text-[12.5px] text-brand-secondary truncate leading-snug">
                          {item.name}
                        </h4>
                        <p className="text-[10px] text-gray-400 font-bold">Qty {item.quantity} × ${item.price.toFixed(2)}</p>
                      </div>
                    </div>
                    <span className="text-[12.5px] font-black text-brand-secondary">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Calculations Block */}
              <div className="border-t border-gray-100 pt-5 space-y-3.5">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-gray-500">
                    <span>Subtotal</span>
                    <span className="text-brand-secondary">${cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-gray-500">
                    <span>Delivery</span>
                    <span className="text-green-600 font-extrabold flex items-center gap-1 text-[11px]">
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" /> FREE (VIP Status)
                    </span>
                  </div>
                  <div className="border-t border-dashed border-gray-150 my-2 pt-3 flex justify-between text-base font-black text-brand-secondary">
                    <span>Total Cost</span>
                    <span className="text-brand-primary text-lg">${cartTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Place Order submit trigger button */}
                <button 
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="w-full py-4 bg-brand-primary hover:bg-orange-600 disabled:bg-gray-300 text-white font-extrabold rounded-2xl text-xs transition-all shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending Order to Kitchen...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Confirm & Place Order</span>
                    </>
                  )}
                </button>

                {/* Additional Trust Indicators */}
                <div className="pt-2 flex items-center justify-center gap-1 text-[10px] text-gray-400 font-semibold">
                  <span>🔒 Tamper-Proof Hygienic Packaging Guaranteed</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
