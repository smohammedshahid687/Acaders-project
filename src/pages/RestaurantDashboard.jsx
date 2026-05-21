import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  LogOut, 
  Store, 
  Sparkles, 
  DollarSign, 
  TrendingUp, 
  ListOrdered, 
  PlusCircle, 
  Star,
  Settings,
  Bell,
  CheckCircle2,
  Clock,
  Trash2,
  Edit2,
  Plus,
  X,
  Image as ImageIcon,
  Tag,
  FileText
} from 'lucide-react';

const API_BASE = "http://localhost:8000";

// Pre-seeded high-quality food image options for the chef to choose from
const IMAGE_PRESETS = [
  { label: "Burger", url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80" },
  { label: "Pizza", url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=300&q=80" },
  { label: "Sushi", url: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=300&q=80" },
  { label: "Pasta", url: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=300&q=80" },
  { label: "Salad", url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=300&q=80" },
  { label: "Dessert", url: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=300&q=80" }
];

export default function RestaurantDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState({ fullName: 'Chef Partner', email: 'burger@bitedash.com' });
  const [restaurant, setRestaurant] = useState(null);
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [activeOrdersTab, setActiveOrdersTab] = useState('pending'); // 'pending' or 'active'


  // Form & Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('add'); // 'add' or 'edit'
  const [editingDishId, setEditingDishId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    desc: '',
    image: IMAGE_PRESETS[0].url
  });
  const [formErrors, setFormErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState(null);

  // Load user session & managed kitchen details on mount
  useEffect(() => {
    document.title = "Manage Your Business";
    
    // 1. Read registered or logged in user session
    let currentUserEmail = 'burger@bitedash.com';
    try {
      const savedUser = sessionStorage.getItem('currentUser');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        if (parsed.email) {
          currentUserEmail = parsed.email;
        }
      } else {
        const registered = sessionStorage.getItem('registeredUser');
        if (registered) {
          const parsedReg = JSON.parse(registered);
          setUser(parsedReg);
          if (parsedReg.email) {
            currentUserEmail = parsedReg.email;
          }
        }
      }
    } catch (e) {
      console.warn("Could not read from sessionStorage:", e);
    }

    // 2. Fetch the restaurant profile managed by this email from backend
    fetchRestaurant(currentUserEmail);
  }, []);

  const fetchRestaurant = async (email) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/api/restaurants/managed/${encodeURIComponent(email)}`, {
        headers: {
          "Authorization": `Bearer ${sessionStorage.getItem('jwt_token')}`
        }
      });
      if (!response.ok) {
        if (response.status === 401) {
          sessionStorage.removeItem('jwt_token');
          sessionStorage.removeItem('currentUser');
          navigate('/login', { state: { error: "Your session has expired. Please sign in again to manage your kitchen." } });
          return;
        }
        throw new Error(`Failed to load restaurant profile. Status: ${response.status}`);
      }
      const data = await response.json();
      setRestaurant(data);
      setDishes(data.dishes || []);
      
      // Load live orders for this restaurant
      if (data.name) {
        fetchOrders(data.name);
      }
    } catch (err) {
      console.error("Error loading restaurant:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async (restaurantName) => {
    setOrdersLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/restaurant/orders?restaurant_name=${encodeURIComponent(restaurantName)}`, {
        headers: {
          "Authorization": `Bearer ${sessionStorage.getItem('jwt_token')}`
        }
      });
      if (!response.ok) {
        if (response.status === 401) {
          sessionStorage.removeItem('jwt_token');
          sessionStorage.removeItem('currentUser');
          navigate('/login', { state: { error: "Your session has expired. Please sign in again." } });
          return;
        }
        throw new Error("Failed to load live orders");
      }
      const data = await response.json();
      setOrders(data || []);
    } catch (err) {
      console.error("Error loading orders:", err);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionStorage.getItem('jwt_token')}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!res.ok) {
        if (res.status === 401) {
          sessionStorage.removeItem('jwt_token');
          sessionStorage.removeItem('currentUser');
          navigate('/login', { state: { error: "Your session has expired. Please sign in again." } });
          return;
        }
        throw new Error("Failed to update order status.");
      }
      const updatedOrder = await res.json();

      // Update local state reactively
      setOrders(prev => prev.map(o => o.id === orderId ? updatedOrder : o));
      
      let statusMsg = '';
      if (newStatus === 'Accepted' || newStatus === 'Preparing') {
        statusMsg = 'Accepted & Preparing 🍳';
      } else if (newStatus === 'Delivering') {
        statusMsg = 'Dispatched for Delivery 🚴';
      } else if (newStatus === 'Delivered') {
        statusMsg = 'Marked as Delivered 🏡';
      } else if (newStatus === 'Rejected') {
        statusMsg = 'Rejected ❌';
      } else {
        statusMsg = `${newStatus} ✅`;
      }
      
      showToast(`Order #${orderId} successfully updated: ${statusMsg}`);
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    }
  };


  const showToast = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('currentUser');
    navigate('/');
  };

  // Trigger form for Adding a new item
  const openAddModal = () => {
    setFormMode('add');
    setEditingDishId(null);
    setFormData({
      name: '',
      price: '',
      desc: '',
      image: IMAGE_PRESETS[0].url
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  // Trigger form for Editing an existing item
  const openEditModal = (dish) => {
    setFormMode('edit');
    setEditingDishId(dish.id);
    setFormData({
      name: dish.name,
      price: dish.price.toString(),
      desc: dish.desc || '',
      image: dish.image || IMAGE_PRESETS[0].url
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const selectImagePreset = (url) => {
    setFormData(prev => ({
      ...prev,
      image: url
    }));
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = "Dish name is required";
    } else if (formData.name.length < 3) {
      errors.name = "Dish name must be at least 3 characters";
    }

    const parsedPrice = parseFloat(formData.price);
    if (!formData.price.trim()) {
      errors.price = "Price is required";
    } else if (isNaN(parsedPrice) || parsedPrice <= 0) {
      errors.price = "Price must be a valid positive number";
    }

    if (!formData.desc.trim()) {
      errors.desc = "Description/Category tag is required";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle Save (Create / Update) Dish submit
  const handleSaveDish = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      if (formMode === 'add') {
        // POST /api/restaurants/{restaurant_id}/dishes
        const res = await fetch(`${API_BASE}/api/restaurants/${restaurant.id}/dishes`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${sessionStorage.getItem('jwt_token')}`
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            price: parseFloat(formData.price),
            desc: formData.desc.trim(),
            image: formData.image
          })
        });

        if (!res.ok) {
          if (res.status === 401) {
            sessionStorage.removeItem('jwt_token');
            sessionStorage.removeItem('currentUser');
            navigate('/login', { state: { error: "Your session has expired. Please sign in again." } });
            return;
          }
          throw new Error("Failed to add menu item.");
        }
        const newDish = await res.json();
        
        // Add to local state instantly
        setDishes(prev => [...prev, newDish]);
        showToast(`🎉 "${newDish.name}" successfully added to your menu!`);
      } else {
        // PUT /api/dishes/{dish_id}
        const res = await fetch(`${API_BASE}/api/dishes/${editingDishId}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${sessionStorage.getItem('jwt_token')}`
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            price: parseFloat(formData.price),
            desc: formData.desc.trim(),
            image: formData.image
          })
        });

        if (!res.ok) {
          if (res.status === 401) {
            sessionStorage.removeItem('jwt_token');
            sessionStorage.removeItem('currentUser');
            navigate('/login', { state: { error: "Your session has expired. Please sign in again." } });
            return;
          }
          throw new Error("Failed to update menu item.");
        }
        const updatedDish = await res.json();

        // Update local state instantly
        setDishes(prev => prev.map(d => d.id === editingDishId ? updatedDish : d));
        showToast(`✏️ "${updatedDish.name}" successfully updated!`);
      }
      setIsFormOpen(false);
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Delete Dish
  const handleDeleteDish = async (dish) => {
    if (!window.confirm(`Are you sure you want to delete "${dish.name}" from your menu?`)) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/dishes/${dish.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem('jwt_token')}`
        }
      });

      if (!res.ok) {
        if (res.status === 401) {
          sessionStorage.removeItem('jwt_token');
          sessionStorage.removeItem('currentUser');
          navigate('/login', { state: { error: "Your session has expired. Please sign in again." } });
          return;
        }
        throw new Error("Failed to delete menu item.");
      }

      // Remove from local state instantly
      setDishes(prev => prev.filter(d => d.id !== dish.id));
      showToast(`🗑️ "${dish.name}" was successfully removed.`);
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 font-sans selection:bg-brand-primary selection:text-white">
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-20 right-6 z-50 animate-slide-in-right">
          <div className={`rounded-2xl px-6 py-4 shadow-xl flex items-center gap-3 border ${
            notification.type === 'error' 
              ? 'bg-red-50 border-red-200 text-red-700' 
              : 'bg-green-50 border-green-200 text-green-700'
          }`}>
            <span className="text-lg">{notification.type === 'error' ? '⚠️' : '✓'}</span>
            <span className="font-extrabold text-xs sm:text-sm">{notification.message}</span>
          </div>
        </div>
      )}

      {/* Top Navbar */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="flex items-center gap-2 cursor-pointer group">
              <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center text-white font-bold shadow-md shadow-brand-primary/20 group-hover:scale-105 transition-transform duration-300">
                ⚡
              </div>
              <span className="text-lg font-black text-brand-secondary">BiteDash</span>
            </Link>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-brand-primary/10 text-brand-primary rounded-full text-xs font-bold">
                <Store className="w-3.5 h-3.5" />
                <span>Kitchen Partner Portal</span>
              </div>
              
              <button 
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 hover:border-red-200 text-gray-600 hover:text-red-500 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400 font-bold text-sm">Loading your gourmet dashboard...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-3xl p-8 text-center max-w-xl mx-auto space-y-4">
            <div className="text-3xl">🛑</div>
            <h3 className="text-lg font-black text-red-800">Failed to Load Dashboard</h3>
            <p className="text-red-600 text-xs font-semibold">{error}</p>
            <button 
              onClick={() => fetchRestaurant(user.email)} 
              className="px-6 py-2.5 bg-red-600 text-white rounded-xl text-xs font-extrabold hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* Restaurant Cover Banner */}
            <div className="bg-gradient-to-r from-brand-secondary to-slate-900 rounded-3xl text-white relative overflow-hidden shadow-xl mb-10 border border-gray-800">
              <div 
                className="absolute inset-0 bg-cover bg-center opacity-15 mix-blend-overlay scale-105"
                style={{ backgroundImage: `url(${restaurant.image})` }}
              />
              <div className="absolute top-0 right-0 w-80 h-80 bg-brand-primary/10 rounded-full blur-3xl" />
              
              <div className="relative z-10 p-6 sm:p-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white/20 bg-slate-800 shadow-xl flex-shrink-0">
                    <img src={restaurant.image} alt={restaurant.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-left">
                    <span className="text-brand-primary font-black text-[10px] uppercase tracking-widest bg-brand-primary/10 px-2.5 py-1 rounded-full border border-brand-primary/20">
                      {restaurant.cuisine}
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-black mt-2 tracking-tight">{restaurant.name}</h1>
                    <div className="flex items-center gap-3 text-xs font-semibold text-gray-300 mt-1">
                      <span className="flex items-center gap-0.5 text-orange-400">
                        <Star className="w-3.5 h-3.5 fill-current" /> {restaurant.rating}
                      </span>
                      <span>•</span>
                      <span>{restaurant.delivery_time} average delivery</span>
                      <span>•</span>
                      <span>{restaurant.average_price}</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center gap-3 w-full sm:w-auto">
                  <div className="w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center text-lg shadow-lg">🍳</div>
                  <div className="text-left">
                    <p className="text-xs font-bold">Kitchen Open</p>
                    <p className="text-[10px] text-green-400 font-semibold mt-0.5">Receiving orders live</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-brand-primary flex-shrink-0">
                  <DollarSign className="w-5.5 h-5.5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Today's Revenue</p>
                  <h3 className="text-2xl font-black text-brand-secondary mt-1">$482.50</h3>
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-green-600 flex-shrink-0">
                  <ListOrdered className="w-5.5 h-5.5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Orders</p>
                  <h3 className="text-2xl font-black text-brand-secondary mt-1">4</h3>
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 flex-shrink-0">
                  <Star className="w-5.5 h-5.5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Customer Rating</p>
                  <h3 className="text-2xl font-black text-brand-secondary mt-1">{restaurant.rating}</h3>
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 flex-shrink-0">
                  <TrendingUp className="w-5.5 h-5.5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Menu Size</p>
                  <h3 className="text-2xl font-black text-brand-secondary mt-1">{dishes.length} items</h3>
                </div>
              </div>
            </div>

            {/* Dashboard Contents Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Menu Items Table */}
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-xs">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div className="text-left">
                      <h2 className="text-lg font-black text-brand-secondary">Menu Catalog</h2>
                      <p className="text-xs text-gray-400 font-semibold mt-0.5">Manage details, pricing, and visual representations of your culinary options.</p>
                    </div>
                    <button 
                      onClick={openAddModal}
                      className="py-2.5 px-4 bg-brand-primary text-white font-extrabold rounded-xl hover:bg-orange-600 shadow-md shadow-brand-primary/20 transition-transform active:scale-98 cursor-pointer flex items-center gap-1.5 text-xs self-stretch sm:self-auto justify-center"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Menu Item</span>
                    </button>
                  </div>

                  {dishes.length === 0 ? (
                    <div className="py-16 text-center border-2 border-dashed border-gray-100 rounded-2xl">
                      <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-200">🍽️</div>
                      <h3 className="font-extrabold text-sm text-brand-secondary">No dishes in your catalog yet</h3>
                      <p className="text-gray-400 text-xs font-semibold mt-1">Get started by creating your first specialty chef menu item!</p>
                      <button 
                        onClick={openAddModal}
                        className="mt-4 px-4 py-2 border border-brand-primary text-brand-primary hover:bg-brand-primary/5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                      >
                        Create Specialty Dish
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-100 text-left">
                        <thead>
                          <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">
                            <th className="pb-4 font-black">Dish</th>
                            <th className="pb-4 font-black">Category/Tag</th>
                            <th className="pb-4 font-black">Price</th>
                            <th className="pb-4 text-right font-black">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {dishes.map((dish) => (
                            <tr key={dish.id} className="group hover:bg-gray-50/30 transition-colors">
                              {/* Name and Image */}
                              <td className="py-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 border border-gray-200/50 flex-shrink-0">
                                    <img src={dish.image} alt={dish.name} className="w-full h-full object-cover" />
                                  </div>
                                  <div>
                                    <h4 className="text-xs sm:text-sm font-black text-brand-secondary leading-snug group-hover:text-brand-primary transition-colors">
                                      {dish.name}
                                    </h4>
                                    <p className="text-[10px] text-gray-400 font-semibold mt-0.5 line-clamp-1 max-w-[200px] sm:max-w-xs leading-relaxed">
                                      {dish.desc || 'No description provided.'}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              
                              {/* Category / Description Tag */}
                              <td className="py-4">
                                <span className="text-[10px] font-black text-brand-secondary bg-gray-100 px-2 py-0.5 rounded-md border border-gray-200/30 uppercase tracking-wide">
                                  {dish.desc && dish.desc.length < 15 ? dish.desc : "House Special"}
                                </span>
                              </td>

                              {/* Price */}
                              <td className="py-4">
                                <span className="text-xs sm:text-sm font-black text-brand-primary">${dish.price.toFixed(2)}</span>
                              </td>

                              {/* Action buttons */}
                              <td className="py-4 text-right">
                                <div className="flex justify-end gap-1.5">
                                  <button 
                                    onClick={() => openEditModal(dish)}
                                    className="p-2 bg-gray-50 hover:bg-orange-50 text-gray-400 hover:text-brand-primary rounded-xl border border-gray-200/50 cursor-pointer transition-colors"
                                    title="Edit dish"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteDish(dish)}
                                    className="p-2 bg-gray-50 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-xl border border-gray-200/50 cursor-pointer transition-colors"
                                    title="Delete dish"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Incoming Live & Active Orders Queue */}
              <div className="lg:col-span-4 space-y-6 text-left">
                <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-xs">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-base font-black text-brand-secondary flex items-center gap-2">
                      <Bell className="w-4.5 h-4.5 text-brand-primary animate-pulse" />
                      <span>Live Orders Queue</span>
                    </h2>
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
                  </div>

                  {/* Tabs */}
                  <div className="flex border-b border-gray-100 mb-4 text-xs font-bold">
                    <button
                      onClick={() => setActiveOrdersTab('pending')}
                      className={`flex-1 pb-3 text-center transition-colors relative cursor-pointer focus:outline-none ${
                        activeOrdersTab === 'pending'
                          ? 'text-brand-primary font-black border-b-2 border-brand-primary'
                          : 'text-gray-400 hover:text-brand-secondary'
                      }`}
                    >
                      Pending ({orders.filter(o => o.status === 'Pending' || o.status === 'Placed').length})
                    </button>
                    <button
                      onClick={() => setActiveOrdersTab('active')}
                      className={`flex-1 pb-3 text-center transition-colors relative cursor-pointer focus:outline-none ${
                        activeOrdersTab === 'active'
                          ? 'text-brand-primary font-black border-b-2 border-brand-primary'
                          : 'text-gray-400 hover:text-brand-secondary'
                      }`}
                    >
                      Active ({orders.filter(o => o.status === 'Preparing' || o.status === 'Accepted' || o.status === 'Delivering').length})
                    </button>
                  </div>

                  <div className="space-y-4">
                    {ordersLoading ? (
                      <div className="flex flex-col items-center justify-center py-8 space-y-2">
                        <div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
                        <p className="text-[10px] text-gray-400 font-bold">Checking live queue...</p>
                      </div>
                    ) : activeOrdersTab === 'pending' ? (
                      orders.filter(o => o.status === 'Pending' || o.status === 'Placed').length === 0 ? (
                        <div className="py-8 text-center border-2 border-dashed border-gray-100 rounded-2xl">
                          <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-2 text-xl border border-gray-200">
                            🧑‍🍳
                          </div>
                          <h4 className="font-extrabold text-xs text-brand-secondary">All caught up!</h4>
                          <p className="text-gray-400 text-[10px] font-semibold mt-0.5">No pending customer orders right now.</p>
                        </div>
                      ) : (
                        orders.filter(o => o.status === 'Pending' || o.status === 'Placed').map((order) => (
                          <div key={order.id} className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100 space-y-3 relative overflow-hidden transition-all hover:shadow-xs text-left">
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="font-extrabold text-xs text-brand-secondary">Order #BD-00{order.id}</span>
                                  <span className="text-[8px] bg-amber-50 text-amber-600 font-black px-1.5 py-0.5 rounded border border-amber-100 uppercase tracking-wide">
                                    Pending
                                  </span>
                                </div>
                                <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                                  {order.customer_name} • {order.payment_method.toUpperCase()}
                                </p>
                              </div>
                              <span className="font-black text-brand-primary text-xs">${order.total_price.toFixed(2)}</span>
                            </div>

                            {/* Order Items list */}
                            <div className="bg-white/60 rounded-xl p-2.5 border border-gray-200/40 space-y-1">
                              {order.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center text-[10px] sm:text-xs">
                                  <span className="font-semibold text-gray-600">{item.dish_name}</span>
                                  <span className="font-extrabold text-brand-secondary">x{item.quantity}</span>
                                </div>
                              ))}
                            </div>

                            {/* Delivery Address */}
                            {order.delivery_address && (
                              <p className="text-[9px] text-gray-400 font-semibold leading-normal truncate" title={order.delivery_address}>
                                📍 {order.delivery_address}
                              </p>
                            )}

                            <div className="flex gap-2 pt-1">
                              <button 
                                onClick={() => handleUpdateOrderStatus(order.id, 'Preparing')}
                                className="flex-1 text-[10px] bg-brand-primary text-white font-extrabold py-2 rounded-lg hover:bg-orange-600 transition-colors cursor-pointer text-center shadow-xs shadow-brand-primary/10"
                              >
                                Accept
                              </button>
                              <button 
                                onClick={() => handleUpdateOrderStatus(order.id, 'Rejected')}
                                className="flex-1 text-[10px] border border-gray-200 text-gray-500 font-bold py-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer text-center"
                              >
                                Reject
                              </button>
                            </div>
                          </div>
                        ))
                      )
                    ) : (
                      orders.filter(o => o.status === 'Preparing' || o.status === 'Accepted' || o.status === 'Delivering').length === 0 ? (
                        <div className="py-8 text-center border-2 border-dashed border-gray-100 rounded-2xl">
                          <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-2 text-xl border border-gray-200">
                            🚴
                          </div>
                          <h4 className="font-extrabold text-xs text-brand-secondary">No active orders</h4>
                          <p className="text-gray-400 text-[10px] font-semibold mt-0.5">Accept pending orders to see active queue.</p>
                        </div>
                      ) : (
                        orders.filter(o => o.status === 'Preparing' || o.status === 'Accepted' || o.status === 'Delivering').map((order) => {
                          const isPreparing = order.status === 'Preparing' || order.status === 'Accepted';
                          
                          return (
                            <div key={order.id} className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100 space-y-3 relative overflow-hidden transition-all hover:shadow-xs text-left animate-[fade-in_0.3s_ease-out]">
                              <div className="flex justify-between items-start gap-2">
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-extrabold text-xs text-brand-secondary">Order #BD-00{order.id}</span>
                                    <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border uppercase tracking-wide ${
                                      isPreparing 
                                        ? 'bg-blue-50 border-blue-100 text-blue-600'
                                        : 'bg-indigo-50 border-indigo-100 text-indigo-600'
                                    }`}>
                                      {isPreparing ? 'Preparing' : 'Delivering'}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                                    {order.customer_name} • {order.payment_method.toUpperCase()}
                                  </p>
                                </div>
                                <span className="font-black text-brand-primary text-xs">${order.total_price.toFixed(2)}</span>
                              </div>

                              {/* Order Items list */}
                              <div className="bg-white/60 rounded-xl p-2.5 border border-gray-200/40 space-y-1">
                                {order.items.map((item, idx) => (
                                  <div key={idx} className="flex justify-between items-center text-[10px] sm:text-xs">
                                    <span className="font-semibold text-gray-600">{item.dish_name}</span>
                                    <span className="font-extrabold text-brand-secondary">x{item.quantity}</span>
                                  </div>
                                ))}
                              </div>

                              {/* Delivery Address */}
                              {order.delivery_address && (
                                <p className="text-[9px] text-gray-400 font-semibold leading-normal truncate" title={order.delivery_address}>
                                  📍 {order.delivery_address}
                                </p>
                              )}

                              <div className="pt-1">
                                {isPreparing ? (
                                  <button 
                                    onClick={() => handleUpdateOrderStatus(order.id, 'Delivering')}
                                    className="w-full text-[10px] bg-blue-600 text-white font-extrabold py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer text-center shadow-xs"
                                  >
                                    🚴 Dispatch (Mark Delivering)
                                  </button>
                                ) : (
                                  <button 
                                    onClick={() => handleUpdateOrderStatus(order.id, 'Delivered')}
                                    className="w-full text-[10px] bg-green-600 text-white font-extrabold py-2 rounded-lg hover:bg-green-700 transition-colors cursor-pointer text-center shadow-xs"
                                  >
                                    🏡 Complete (Mark Delivered)
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )
                    )}
                  </div>

                </div>

                {/* Extra Quick Action Settings */}
                <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-xs space-y-4">
                  <h3 className="text-sm font-black text-brand-secondary flex items-center gap-2">
                    <Settings className="w-4 h-4 text-brand-primary" />
                    <span>Kitchen Options</span>
                  </h3>
                  
                  <button 
                    onClick={() => showToast("Store settings is a mock feature for this sandbox environment.")}
                    className="w-full py-3.5 border border-gray-200 hover:border-brand-primary text-gray-700 hover:text-brand-primary font-bold rounded-2xl hover:bg-brand-primary/5 transition-all active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 text-xs"
                  >
                    <Store className="w-3.5 h-3.5" />
                    <span>Modify Store Profile</span>
                  </button>
                </div>
              </div>

            </div>
          </>
        )}

      </main>

      {/* DYNAMIC CRUD SLIDING MODAL / OVERLAY */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
          
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-brand-secondary/60 backdrop-blur-md transition-opacity animate-fade-in"
            onClick={() => setIsFormOpen(false)}
          />

          {/* Modal Container */}
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-gray-100 relative z-10 animate-fade-in-up flex flex-col justify-between max-h-[90vh] overflow-y-auto text-left">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-black text-brand-secondary">
                  {formMode === 'add' ? 'Add Specialty Dish' : 'Edit Menu Item'}
                </h3>
                <p className="text-gray-400 text-[10px] font-semibold mt-0.5 uppercase tracking-widest">
                  {restaurant?.name} Catalog
                </p>
              </div>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-50 hover:bg-red-50 text-gray-400 hover:text-red-500 flex items-center justify-center border border-gray-150 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleSaveDish} className="space-y-5 my-5 flex-1">
              
              {/* DISH NAME */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Dish Title</label>
                <div className="relative">
                  <Store className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input 
                    type="text" 
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g., Rosemary Sourdough Pizza"
                    className={`w-full pl-11 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-4 focus:ring-brand-primary/10 font-bold text-xs sm:text-sm text-gray-800 placeholder-gray-400 transition-all ${
                      formErrors.name ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-brand-primary'
                    }`}
                  />
                </div>
                {formErrors.name && (
                  <p className="text-red-500 text-[10px] font-bold mt-1 pl-1">⚠️ {formErrors.name}</p>
                )}
              </div>

              {/* PRICE */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Price ($ USD)</label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input 
                    type="text" 
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="14.99"
                    className={`w-full pl-11 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-4 focus:ring-brand-primary/10 font-bold text-xs sm:text-sm text-gray-800 placeholder-gray-400 transition-all ${
                      formErrors.price ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-brand-primary'
                    }`}
                  />
                </div>
                {formErrors.price && (
                  <p className="text-red-500 text-[10px] font-bold mt-1 pl-1">⚠️ {formErrors.price}</p>
                )}
              </div>

              {/* DESCRIPTION / CATEGORY TAG */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Description / Category Tag</label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-gray-400 absolute left-4 top-3" />
                  <textarea 
                    name="desc"
                    value={formData.desc}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="e.g., Organic arugula, white cream honey drizzle, shredded buffalo mozzarella."
                    className={`w-full pl-11 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-4 focus:ring-brand-primary/10 font-medium text-xs sm:text-sm text-gray-800 placeholder-gray-400 transition-all ${
                      formErrors.desc ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-brand-primary'
                    }`}
                  />
                </div>
                {formErrors.desc && (
                  <p className="text-red-500 text-[10px] font-bold mt-1 pl-1">⚠️ {formErrors.desc}</p>
                )}
              </div>

              {/* DYNAMIC IMAGE CHIPS SELECTOR */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Assign Dish Image</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => selectImagePreset(preset.url)}
                      className={`h-11 rounded-lg overflow-hidden relative border-2 transition-all cursor-pointer ${
                        formData.image === preset.url 
                          ? 'border-brand-primary ring-2 ring-brand-primary/20 scale-[1.03]' 
                          : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                      title={preset.label}
                    >
                      <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-[8px] text-white font-extrabold">
                        {preset.label}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <ImageIcon className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input 
                    type="text" 
                    name="image"
                    value={formData.image}
                    onChange={handleInputChange}
                    placeholder="Or paste a custom image URL here"
                    className="w-full pl-11 pr-4 py-3 border border-gray-205 rounded-xl focus:outline-none focus:ring-4 focus:ring-brand-primary/10 font-bold text-xs text-gray-800 placeholder-gray-400 transition-all"
                  />
                </div>
              </div>

              {/* BUTTON ACTIONS */}
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button 
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 py-3 border border-gray-200 text-gray-500 font-bold rounded-xl text-xs hover:bg-gray-50 transition-colors cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSaving}
                  className="flex-[2] py-3 bg-brand-primary text-white font-extrabold rounded-xl text-xs hover:bg-orange-600 shadow-md shadow-brand-primary/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Saving Dish...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{formMode === 'add' ? 'Add to Catalog' : 'Save Changes'}</span>
                    </>
                  )}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
