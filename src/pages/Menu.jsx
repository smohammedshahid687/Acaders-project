import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  ShoppingBag, 
  Sparkles, 
  Clock, 
  Plus, 
  Check, 
  Award,
  ChevronRight
} from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Menu() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, cartCount, setIsCartOpen } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addedItems, setAddedItems] = useState({});

  const fetchRestaurantDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`http://localhost:8000/api/restaurants/${id}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Gourmet kitchen not found");
        }
        throw new Error("Failed to load the menu");
      }
      const data = await response.json();
      setRestaurant(data);
    } catch (err) {
      console.error(err);
      setError(err.message || "Could not connect to the gourmet kitchen server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurantDetails();
  }, [id]);

  useEffect(() => {
    if (restaurant) {
      document.title = `${restaurant.name} - BiteDash Menu`;
    }
  }, [restaurant]);

  const handleQuickAdd = (dish) => {
    if (!restaurant) return;
    addToCart(dish, restaurant.id, restaurant.name);
    
    setAddedItems(prev => ({
      ...prev,
      [dish.id]: true
    }));
    
    setTimeout(() => {
      setAddedItems(prev => ({
        ...prev,
        [dish.id]: false
      }));
    }, 1500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-primary"></div>
        <p className="text-gray-500 text-xs font-semibold mt-4">Loading gourmet signature menu...</p>
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 max-w-md w-full text-center shadow-xl">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl font-bold shadow-md shadow-red-500/10">
            ⚠️
          </div>
          <h3 className="text-xl font-black text-brand-secondary">Menu Unavailable</h3>
          <p className="text-gray-500 text-xs font-semibold mt-2 leading-relaxed">
            {error || "We couldn't retrieve the menu details for this kitchen."}
          </p>
          <button 
            onClick={() => navigate('/customer-dashboard')}
            className="mt-6 w-full py-3.5 bg-brand-primary text-white font-extrabold rounded-2xl hover:bg-orange-600 transition-colors shadow-lg shadow-brand-primary/20 cursor-pointer text-xs flex items-center justify-center gap-1.5 animate-pulse"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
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
                className="hidden sm:flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-brand-primary transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Dashboard</span>
              </Link>

              {/* Cart Button */}
              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 text-gray-500 hover:text-brand-primary transition-colors cursor-pointer mr-2"
              >
                <ShoppingBag className="w-5.5 h-5.5" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-brand-primary text-white text-[10px] font-black rounded-full flex items-center justify-center animate-bounce shadow-md shadow-brand-primary/30">
                    {cartCount}
                  </span>
                )}
              </button>

              <div className="flex items-center gap-2 px-3 py-1.5 bg-brand-primary/10 text-brand-primary rounded-full text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Menu Explorer</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400 font-semibold mb-6 text-left">
          <Link to="/customer-dashboard" className="hover:text-brand-primary transition-colors">Kitchens</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-gray-600 font-bold">{restaurant.name}</span>
        </div>

        {/* Restaurant Premium Header Card */}
        <div className="relative h-64 sm:h-80 w-full rounded-3xl overflow-hidden mb-10 shadow-xl bg-gray-150 border border-gray-100">
          <img 
            src={restaurant.image} 
            alt={restaurant.name} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-secondary/90 via-brand-secondary/40 to-transparent" />
          
          <div className="absolute top-6 left-6 flex gap-2">
            <span className="bg-white/90 backdrop-blur-md text-brand-secondary font-extrabold text-[10px] px-3.5 py-1.5 rounded-full uppercase tracking-wider shadow-sm border border-white/20">
              {restaurant.cuisine}
            </span>
          </div>

          <div className="absolute bottom-8 left-8 right-8 text-white text-left">
            <h1 className="text-3xl sm:text-4xl font-black">{restaurant.name}</h1>
            
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-gray-300 mt-3">
              <div className="flex items-center gap-1 bg-amber-500 text-white font-black px-2.5 py-1 rounded-lg text-[10.5px]">
                ★ {restaurant.rating.toFixed(1)}
              </div>
              <span className="text-white/20">|</span>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-brand-primary" />
                <span>{restaurant.delivery_time || restaurant.deliveryTime}</span>
              </div>
              <span className="text-white/20">|</span>
              <span>Avg Price: {restaurant.average_price || restaurant.averagePrice}</span>
              <span className="text-white/20">|</span>
              <div className="flex items-center gap-1 text-green-400 font-bold">
                <Award className="w-4 h-4" /> Free Delivery
              </div>
            </div>
          </div>
        </div>

        {/* Menu Items Grid */}
        <div className="space-y-6">
          <div className="text-left border-b border-gray-200/60 pb-3 flex justify-between items-end">
            <div>
              <h2 className="text-xl font-black text-brand-secondary">Signature Dishes</h2>
              <p className="text-gray-400 text-xs font-medium mt-1 font-sans">Masterfully prepared using fresh, hand-picked ingredients.</p>
            </div>
            <span className="text-xs text-gray-400 font-bold uppercase tracking-wider font-sans">{restaurant.dishes.length} Items</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {restaurant.dishes.map((dish) => (
              <div 
                key={dish.id} 
                className="bg-white p-5 rounded-3xl border border-gray-150/60 flex gap-4 hover:shadow-xl hover:shadow-brand-secondary/5 transition-all duration-300 relative group"
              >
                {/* Dish image */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-200/50">
                  <img 
                    src={dish.image} 
                    alt={dish.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out" 
                  />
                </div>

                {/* Dish content */}
                <div className="flex-1 flex flex-col justify-between text-left">
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-base text-brand-secondary group-hover:text-brand-primary transition-colors duration-300">
                      {dish.name}
                    </h3>
                    <p className="text-xs text-gray-400 font-medium line-clamp-2 sm:line-clamp-3 leading-relaxed">
                      {dish.desc}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                    <span className="text-base font-black text-brand-primary">
                      ${dish.price.toFixed(2)}
                    </span>
                    
                    <button 
                      onClick={() => handleQuickAdd(dish)}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all duration-300 ${
                        addedItems[dish.id]
                          ? 'bg-green-500 text-white scale-105 shadow-md shadow-green-500/25'
                          : 'bg-brand-primary/10 hover:bg-brand-primary text-brand-primary hover:text-white'
                      }`}
                    >
                      {addedItems[dish.id] ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added!</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}
