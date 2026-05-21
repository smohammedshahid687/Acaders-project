import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Clock, 
  MapPin, 
  ShoppingBag, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  ChevronRight,
  Shield, 
  Maximize2,
  Sliders,
  DollarSign
} from 'lucide-react';

const API_BASE = "http://localhost:8000";

// Order steps mapping
const STEPS = [
  { id: 'placed', label: 'Placed', icon: '📝', description: 'Order received by BiteDash' },
  { id: 'preparing', label: 'Preparing', icon: '🍳', description: 'Chef is preparing your meal' },
  { id: 'delivering', label: 'Delivering', icon: '🚴', description: 'Rider is on the way to you' },
  { id: 'delivered', label: 'Delivered', icon: '🏡', description: 'Delivered! Enjoy your meal' }
];

export default function OrderStatus() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSandbox, setShowSandbox] = useState(false);

  // Poll for order changes every 4 seconds
  useEffect(() => {
    document.title = `Track Order #BD-00${id} - BiteDash`;
    
    fetchOrderDetails();
    
    const interval = setInterval(() => {
      fetchOrderDetails(true); // silent fetch (no loading spinner)
    }, 4000);

    return () => clearInterval(interval);
  }, [id]);

  const fetchOrderDetails = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/orders/${id}`, {
        headers: {
          "Authorization": `Bearer ${sessionStorage.getItem('jwt_token')}`
        }
      });
      if (!response.ok) {
        if (response.status === 401) {
          sessionStorage.removeItem('jwt_token');
          sessionStorage.removeItem('currentUser');
          navigate('/login', { state: { error: "Session expired. Please sign in again to track orders." } });
          return;
        }
        if (response.status === 404) {
          throw new Error("Order not found in our database records.");
        }
        throw new Error("Failed to load tracking details from backend.");
      }
      const data = await response.json();
      setOrder(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      if (!isSilent) setLoading(false);
    }
  };

  // Admin Sandbox Simulator action
  const simulateStatusChange = async (newStatus) => {
    try {
      const response = await fetch(`${API_BASE}/api/orders/${id}/status`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionStorage.getItem('jwt_token')}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (!response.ok) {
        if (response.status === 401) {
          sessionStorage.removeItem('jwt_token');
          sessionStorage.removeItem('currentUser');
          navigate('/login', { state: { error: "Session expired. Please sign in again." } });
          return;
        }
        throw new Error("Simulator failed to update status");
      }
      const updated = await response.json();
      setOrder(updated);
    } catch (err) {
      alert("Sandbox simulation error: " + err.message);
    }
  };

  // Determine current active step index based on status string
  const getStepIndex = (status) => {
    const s = status ? status.toLowerCase() : '';
    if (s === 'pending' || s === 'placed') return 0;
    if (s === 'preparing' || s === 'accepted') return 1;
    if (s === 'delivering') return 2;
    if (s === 'delivered') return 3;
    if (s === 'rejected') return -1; // Special rejected state
    return 0;
  };

  const currentStepIdx = order ? getStepIndex(order.status) : 0;

  // Get estimated delivery metadata
  const getEstimateMetadata = (status) => {
    const s = status ? status.toLowerCase() : '';
    if (s === 'pending' || s === 'placed') {
      return { time: "25 - 35 mins", text: "Awaiting Chef's confirmation and catalog validation..." };
    }
    if (s === 'preparing' || s === 'accepted') {
      return { time: "15 - 20 mins", text: "Your dishes are being handcrafted using premium fresh ingredients." };
    }
    if (s === 'delivering') {
      return { time: "5 - 10 mins", text: "Your order is packed in a thermal tamper-proof bag and on its way!" };
    }
    if (s === 'delivered') {
      return { time: "0 mins", text: "Delivered! Thank you for ordering hot culinary flavors with BiteDash." };
    }
    return { time: "N/A", text: "This order was cancelled or declined." };
  };

  const estimate = order ? getEstimateMetadata(order.status) : { time: "Loading...", text: "" };

  return (
    <div className="min-h-screen bg-gray-50/50 font-sans pb-20 relative selection:bg-brand-primary selection:text-white">
      
      {/* Top Navbar */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-35 shadow-xs">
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
                className="flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-brand-primary transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Dashboard</span>
              </Link>
              
              <div className="flex items-center gap-2 px-3 py-1.5 bg-brand-primary/10 text-brand-primary rounded-full text-xs font-bold">
                <Shield className="w-3.5 h-3.5" />
                <span>Real-Time Tracker</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400 font-bold text-sm">Opening real-time tracking pipeline...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-3xl p-8 text-center max-w-lg mx-auto space-y-4 shadow-sm text-left">
            <div className="text-3xl text-center">🛑</div>
            <h3 className="text-lg font-black text-red-800 text-center">Tracking Failed</h3>
            <p className="text-red-600 text-xs font-semibold leading-relaxed">{error}</p>
            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => fetchOrderDetails()} 
                className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-extrabold transition-colors cursor-pointer text-center"
              >
                Retry Fetch
              </button>
              <Link 
                to="/customer-dashboard"
                className="flex-1 px-6 py-3 border border-gray-200 text-gray-600 hover:bg-white rounded-xl text-xs font-bold transition-colors cursor-pointer text-center"
              >
                Browse Flavors
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            
            {/* Header banner */}
            <div className="bg-white border border-gray-150/60 rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6 text-left">
              <div>
                <span className="text-brand-primary font-bold text-xs uppercase tracking-wider">Order Status</span>
                <h1 className="text-2xl sm:text-3xl font-black text-brand-secondary mt-1 tracking-tight">
                  Track Feast #BD-00{order.id}
                </h1>
                <p className="text-gray-400 text-xs font-medium mt-1 leading-relaxed">
                  Gourmet dishes from <strong className="text-gray-700 font-bold">{order.restaurant_name}</strong>
                </p>
              </div>

              {/* Time Remaining Pill */}
              {order.status !== 'Rejected' && (
                <div className="bg-brand-primary/5 border border-brand-primary/20 rounded-2xl p-4 flex items-center gap-3.5 w-full sm:w-auto self-stretch sm:self-auto shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center text-white shadow-md shadow-brand-primary/25">
                    <Clock className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Time Remaining</p>
                    <p className="text-lg font-black text-brand-secondary mt-0.5">{estimate.time}</p>
                  </div>
                </div>
              )}
            </div>

            {/* PROGRESS VISUAL TRACKER BAR */}
            {order.status === 'Rejected' ? (
              <div className="bg-red-50 border border-red-200 rounded-3xl p-6 sm:p-8 flex items-center gap-4 text-left shadow-xs">
                <div className="w-12 h-12 bg-red-100 rounded-full text-red-500 flex items-center justify-center text-2xl font-bold flex-shrink-0">
                  ⚠️
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-red-800">Order Rejected by Kitchen</h3>
                  <p className="text-xs text-red-600 font-semibold mt-1">
                    We apologize, but this chef has declined the order. Your authorization payment was successfully rolled back and refunded to your wallet.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-150/60 rounded-3xl p-6 sm:p-8 shadow-xs text-left space-y-8">
                
                {/* Stepper container */}
                <div className="relative">
                  
                  {/* Background Progress bar line */}
                  <div className="absolute top-5 left-8 right-8 h-1 bg-gray-100 -translate-y-1/2 z-0 hidden sm:block" />
                  
                  {/* Foreground Active line */}
                  <div 
                    className="absolute top-5 left-8 h-1 bg-brand-primary -translate-y-1/2 z-0 hidden sm:block transition-all duration-700 ease-out" 
                    style={{ width: `${(currentStepIdx / (STEPS.length - 1)) * 90}%` }}
                  />

                  {/* Steps */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative z-10">
                    {STEPS.map((step, idx) => {
                      const isCompleted = idx < currentStepIdx;
                      const isActive = idx === currentStepIdx;
                      const isUpcoming = idx > currentStepIdx;

                      return (
                        <div key={step.id} className="flex sm:flex-col items-start sm:items-center text-left sm:text-center gap-4 sm:gap-2">
                          
                          {/* Visual Step Node */}
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-base shadow-sm transition-all duration-300 relative ${
                            isCompleted 
                              ? 'bg-green-500 text-white border border-green-400' 
                              : isActive 
                                ? 'bg-brand-primary text-white border-4 border-orange-100 scale-110 shadow-lg shadow-brand-primary/20 ring-4 ring-brand-primary/10' 
                                : 'bg-gray-50 border border-gray-200 text-gray-400'
                          }`}>
                            {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : step.icon}
                          </div>

                          {/* Labels */}
                          <div className="space-y-0.5">
                            <h4 className={`text-xs font-black uppercase tracking-wider ${
                              isActive ? 'text-brand-primary' : 'text-brand-secondary'
                            }`}>
                              {step.label}
                            </h4>
                            <p className="text-[10px] text-gray-400 font-semibold leading-relaxed max-w-[150px] sm:mx-auto">
                              {step.description}
                            </p>
                          </div>

                        </div>
                      );
                    })}
                  </div>

                </div>

                {/* Sub status details box */}
                <div className="p-4 bg-gray-50/50 border border-gray-100 rounded-2xl flex items-center gap-3.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-brand-primary animate-ping flex-shrink-0" />
                  <p className="text-xs font-extrabold text-brand-secondary leading-relaxed">
                    {estimate.text}
                  </p>
                </div>

              </div>
            )}

            {/* ORDER ITEMS & COORDINATES DUAL GRID */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start text-left">
              
              {/* Shipping Details */}
              <div className="md:col-span-5 bg-white border border-gray-150/60 rounded-3xl p-6 shadow-xs space-y-5">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">
                  Delivery Coordinates
                </h3>

                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 flex-shrink-0">
                      👤
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Recipient Name</p>
                      <p className="text-xs font-extrabold text-brand-secondary mt-0.5">{order.customer_name}</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 flex-shrink-0">
                      📍
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Shipping Destination</p>
                      <p className="text-xs font-extrabold text-brand-secondary leading-relaxed mt-0.5">
                        {order.delivery_address}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 flex-shrink-0">
                      💵
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Payment Method</p>
                      <p className="text-xs font-extrabold text-brand-secondary uppercase mt-0.5">{order.payment_method}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items Summary */}
              <div className="md:col-span-7 bg-white border border-gray-150/60 rounded-3xl p-6 shadow-xs space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2 flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-brand-primary" />
                  <span>Feast checklist</span>
                </h3>

                <div className="divide-y divide-gray-100 max-h-[200px] overflow-y-auto pr-1">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="py-3 flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-brand-primary/10 border border-brand-primary/30 flex items-center justify-center text-[7px] text-brand-primary">✓</span>
                        <span className="font-extrabold text-brand-secondary">{item.dish_name}</span>
                      </div>
                      <span className="font-extrabold text-gray-400">Qty {item.quantity} × ${item.price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-dashed border-gray-150 pt-4 flex justify-between items-center text-sm font-black text-brand-secondary">
                  <span>Grand Total Paid</span>
                  <span className="text-brand-primary text-base font-black">${order.total_price.toFixed(2)}</span>
                </div>
              </div>

            </div>

            {/* DEV SANDBOX SIMULATOR CONTROLS */}
            <div className="bg-white border border-dashed border-brand-primary/20 rounded-3xl p-5 text-center shadow-xs">
              <button 
                onClick={() => setShowSandbox(!showSandbox)}
                className="mx-auto flex items-center gap-2 px-4 py-2 bg-brand-primary/5 hover:bg-brand-primary/10 text-brand-primary border border-brand-primary/20 rounded-full text-xs font-extrabold transition-all cursor-pointer shadow-sm shadow-brand-primary/5"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>{showSandbox ? 'Collapse Admin Sandbox Panel' : 'Expand Sandbox Status Simulator'}</span>
              </button>

              {showSandbox && (
                <div className="mt-4 pt-4 border-t border-gray-150/40 animate-fade-in text-left">
                  <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 text-xs space-y-3.5">
                    <p className="font-bold text-slate-700 flex items-center gap-1.5">
                      <span>🧪</span>
                      <strong>Dev Sandbox Order Status Controls</strong>
                    </p>
                    <p className="text-slate-500 leading-relaxed font-semibold">
                      Transition this order's status in the MySQL database instantly to test the progress tracker animations.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1.5">
                      <button 
                        onClick={() => simulateStatusChange('Pending')}
                        className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-300 font-extrabold rounded-lg text-slate-700 cursor-pointer transition-colors shadow-xs"
                      >
                        1. Placed (Pending)
                      </button>
                      <button 
                        onClick={() => simulateStatusChange('Preparing')}
                        className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-300 font-extrabold rounded-lg text-slate-700 cursor-pointer transition-colors shadow-xs"
                      >
                        2. Preparing
                      </button>
                      <button 
                        onClick={() => simulateStatusChange('Delivering')}
                        className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-300 font-extrabold rounded-lg text-slate-700 cursor-pointer transition-colors shadow-xs"
                      >
                        3. Delivering
                      </button>
                      <button 
                        onClick={() => simulateStatusChange('Delivered')}
                        className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-300 font-extrabold rounded-lg text-slate-700 cursor-pointer transition-colors shadow-xs"
                      >
                        4. Delivered
                      </button>
                      <button 
                        onClick={() => simulateStatusChange('Rejected')}
                        className="px-3.5 py-2 bg-red-50 hover:bg-red-100 border border-red-200 font-extrabold rounded-lg text-red-600 cursor-pointer transition-colors"
                      >
                        🚨 Cancel (Rejected)
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

      </main>
    </div>
  );
}
