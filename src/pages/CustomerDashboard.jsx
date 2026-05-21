import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  LogOut, 
  ShoppingBag, 
  Heart, 
  Sparkles, 
  User, 
  Clock, 
  CreditCard,
  MapPin,
  ChevronRight,
  TrendingUp,
  Award,
  X,
  Plus,
  Minus,
  Check
} from 'lucide-react';
import RestaurantCard from '../components/RestaurantCard';
import { useCart } from '../context/CartContext';

const RestaurantCardSkeleton = () => (
  <div className="bg-white rounded-3xl overflow-hidden border border-gray-100/80 shadow-xs animate-pulse flex flex-col h-full">
    <div className="aspect-[16/10] bg-gray-200 w-full" />
    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
      <div className="space-y-2.5">
        <div className="h-5 bg-gray-200 rounded-lg w-2/3" />
        <div className="flex items-center gap-3">
          <div className="h-4 bg-gray-200 rounded-md w-12" />
          <div className="h-4 bg-gray-200 rounded-md w-16" />
          <div className="h-4 bg-gray-200 rounded-md w-16" />
        </div>
      </div>
      <div className="mt-5 pt-4 border-t border-gray-100/80">
        <div className="h-10 bg-gray-200 rounded-2xl w-full" />
      </div>
    </div>
  </div>
);

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState({ fullName: 'Valued Customer', email: '' });
  const { cartCount, setIsCartOpen } = useCart();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRestaurants = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("http://localhost:8000/api/restaurants");
      if (!response.ok) {
        throw new Error(`Failed to fetch restaurants (status: ${response.status})`);
      }
      const data = await response.json();
      const mappedData = data.map(r => ({
        id: r.id,
        name: r.name,
        cuisine: r.cuisine,
        image: r.image,
        rating: r.rating,
        deliveryTime: r.delivery_time,
        averagePrice: r.average_price,
        dishes: r.dishes
      }));
      setRestaurants(mappedData);
    } catch (err) {
      console.error("API error:", err);
      setError(err.message || "Could not connect to the gourmet kitchen server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "Browse Local Flavors";
    try {
      const savedUser = sessionStorage.getItem('registeredUser');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
      }
    } catch (e) {
      console.warn("Could not read from sessionStorage:", e);
    }
    fetchRestaurants();
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('currentUser');
    navigate('/');
  };



  if (error) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 max-w-md w-full text-center shadow-xl">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl font-bold shadow-md shadow-red-500/10">
            ⚠️
          </div>
          <h3 className="text-xl font-black text-brand-secondary">Connection Error</h3>
          <p className="text-gray-500 text-xs font-semibold mt-2 leading-relaxed">
            {error}
          </p>
          <button 
            onClick={fetchRestaurants}
            className="mt-6 w-full py-3.5 bg-brand-primary text-white font-extrabold rounded-2xl hover:bg-orange-600 transition-colors shadow-lg shadow-brand-primary/20 cursor-pointer text-xs"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 font-sans selection:bg-brand-primary selection:text-white pb-20 relative">
      {/* Top Navbar */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="flex items-center gap-2 cursor-pointer group">
              <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center text-white font-bold shadow-md shadow-brand-primary/20 group-hover:scale-105 transition-transform duration-300">
                ⚡
              </div>
              <span className="text-lg font-black text-brand-secondary">BiteDash</span>
            </Link>

            <div className="flex items-center gap-4">
              {/* Animated Cart Counter Badge */}
              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 text-gray-500 hover:text-brand-primary transition-colors cursor-pointer mr-2 bg-transparent border-0"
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
                <span>Customer Portal</span>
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
        {/* Header Greeting */}
        <div className="bg-gradient-to-r from-brand-secondary to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl mb-10">
          <div className="absolute top-0 right-0 w-48 h-48 bg-brand-primary/10 rounded-full blur-3xl" />
          <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <span className="text-brand-primary font-bold text-xs uppercase tracking-wider">Browse Local Flavors</span>
              <h1 className="text-2xl sm:text-3xl font-black mt-1">Hello, {user.fullName}!</h1>
              <p className="text-gray-300 text-xs sm:text-sm font-medium mt-1">Explore culinary masterpieces and order hot meals from local kitchens.</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center text-lg shadow-lg">🍔</div>
              <div className="text-left">
                <p className="text-xs font-bold">VIP Status Active</p>
                <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Free Delivery on all orders</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {/* Stat card 1 */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-brand-primary flex-shrink-0">
              <ShoppingBag className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Orders</p>
              <h3 className="text-2xl font-black text-brand-secondary mt-1">12</h3>
            </div>
          </div>

          {/* Stat card 2 */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-green-600 flex-shrink-0">
              <CreditCard className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Cashback Saved</p>
              <h3 className="text-2xl font-black text-brand-secondary mt-1">$24.50</h3>
            </div>
          </div>

          {/* Stat card 3 */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center text-red-500 flex-shrink-0">
              <Heart className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Saved Kitchens</p>
              <h3 className="text-2xl font-black text-brand-secondary mt-1">4</h3>
            </div>
          </div>

          {/* Stat card 4 */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 flex-shrink-0">
              <Award className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Loyalty Points</p>
              <h3 className="text-2xl font-black text-brand-secondary mt-1">450</h3>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Showcase: Local Flavors 6-Restaurant Grid */}
          <div className="lg:col-span-8 space-y-6">
            <div>
              <h2 className="text-xl font-black text-brand-secondary flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-brand-primary" />
                <span>Trending Gourmet Kitchens</span>
              </h2>
              <p className="text-gray-500 text-xs font-semibold">Chef-curated dishes delivered straight to your doorstep.</p>
            </div>

            {/* RESTAURANT GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {loading ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <RestaurantCardSkeleton key={idx} />
                ))
              ) : (
                restaurants.map((restaurant) => (
                  <RestaurantCard 
                    key={restaurant.id}
                    name={restaurant.name}
                    cuisine={restaurant.cuisine}
                    image={restaurant.image}
                    rating={restaurant.rating}
                    deliveryTime={restaurant.deliveryTime}
                    averagePrice={restaurant.averagePrice}
                    onViewMenu={() => navigate(`/menu/${restaurant.id}`)}
                  />
                ))
              )}
            </div>
          </div>

          {/* Sidebar Columns */}
          <div className="lg:col-span-4 space-y-8">
            {/* Recent Orders Mini Card */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-xs">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-black text-brand-secondary flex items-center gap-2">
                  <Clock className="w-4.5 h-4.5 text-brand-primary" />
                  <span>Recent Orders</span>
                </h3>
                <button className="text-[10px] font-bold text-brand-primary hover:underline">View All</button>
              </div>

              <div className="divide-y divide-gray-100/70 space-y-4">
                {/* Mini Order 1 */}
                <div className="pt-4 first:pt-0 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">🍔</span>
                    <div>
                      <p className="text-xs font-black text-brand-secondary">Burger Craft & Co.</p>
                      <p className="text-[10px] text-gray-400 font-semibold mt-0.5">May 20 • $18.99</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-green-50 text-green-600 rounded-md text-[9px] font-extrabold">Delivered</span>
                </div>

                {/* Mini Order 2 */}
                <div className="pt-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">🍕</span>
                    <div>
                      <p className="text-xs font-black text-brand-secondary">The Pizza Press</p>
                      <p className="text-[10px] text-gray-400 font-semibold mt-0.5">May 15 • $15.50</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-green-50 text-green-600 rounded-md text-[9px] font-extrabold">Delivered</span>
                </div>
              </div>
            </div>

            {/* Favorites Side Column */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-xs">
              <h3 className="text-base font-black text-brand-secondary mb-4 flex items-center gap-2">
                <Heart className="w-4.5 h-4.5 text-red-500 fill-red-500" />
                <span>Your Favorite Kitchens</span>
              </h3>
              
              <div className="space-y-3">
                {/* Favorite 1 */}
                <div className="flex items-center justify-between p-3.5 hover:bg-gray-50 rounded-2xl transition-colors border border-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-primary/10 rounded-xl flex items-center justify-center text-brand-primary font-bold">🍔</div>
                    <div className="text-left">
                      <p className="text-xs font-black text-brand-secondary">Burger Craft & Co.</p>
                      <p className="text-[10px] text-gray-400">4.9 ★ (1.2k+ reviews)</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      const r = restaurants.find(x => x.name === "Burger Craft & Co.");
                      if (r) navigate(`/menu/${r.id}`);
                    }}
                    className="text-[10px] bg-brand-primary/10 text-brand-primary font-extrabold px-3 py-1.5 rounded-xl hover:bg-brand-primary hover:text-white transition-all cursor-pointer"
                  >
                    View
                  </button>
                </div>

                {/* Favorite 2 */}
                <div className="flex items-center justify-between p-3.5 hover:bg-gray-50 rounded-2xl transition-colors border border-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-primary/10 rounded-xl flex items-center justify-center text-brand-primary font-bold">🍣</div>
                    <div className="text-left">
                      <p className="text-xs font-black text-brand-secondary">Sushi Master & Grill</p>
                      <p className="text-[10px] text-gray-400">4.9 ★ (2.1k+ reviews)</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      const r = restaurants.find(x => x.name === "Sushi Master & Grill");
                      if (r) navigate(`/menu/${r.id}`);
                    }}
                    className="text-[10px] bg-brand-primary/10 text-brand-primary font-extrabold px-3 py-1.5 rounded-xl hover:bg-brand-primary hover:text-white transition-all cursor-pointer"
                  >
                    View
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>


    </div>
  );
}

