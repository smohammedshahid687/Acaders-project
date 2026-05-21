import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Search,
  ShoppingBag,
  Star,
  Clock,
  ArrowRight,
  ShieldCheck,
  Menu,
  X,
  ChevronRight,
  Sparkles,
  TrendingUp,
  Smartphone,
  Mail,
  Heart,
  Lock,
  CheckCircle2,
  ThumbsUp,
  Award
} from 'lucide-react';

// Popular restaurant datasets
const RESTAURANTS = [
  {
    id: 1,
    name: 'Burger Craft & Co.',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
    cuisine: 'Gourmet Burgers • American',
    rating: 4.9,
    reviews: '1.2k+',
    time: '15-25 min',
    price: '$$',
    tag: 'Free Delivery',
    discount: '20% OFF',
    category: 'burgers',
  },
  {
    id: 2,
    name: 'The Pizza Press',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80',
    cuisine: 'Artisanal Pizza • Italian',
    rating: 4.8,
    reviews: '850+',
    time: '20-30 min',
    price: '$$',
    tag: 'Trending',
    discount: 'Buy 1 Get 1 Free',
    category: 'pizza',
  },
  {
    id: 3,
    name: 'Sushi Master & Grill',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&auto=format&fit=crop&q=80',
    cuisine: 'Sushi • Japanese • Fresh',
    rating: 4.9,
    reviews: '2.1k+',
    time: '25-35 min',
    price: '$$$',
    tag: 'Top Rated',
    discount: 'Complimentary Roll',
    category: 'sushi',
  },
  {
    id: 4,
    name: 'Green & Lean Bowls',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=80',
    cuisine: 'Healthy • Salads • Organic',
    rating: 4.7,
    reviews: '640+',
    time: '10-20 min',
    price: '$$',
    tag: 'Fastest',
    discount: '10% OFF',
    category: 'healthy',
  },
  {
    id: 5,
    name: 'Sweet Delights Bakery',
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&auto=format&fit=crop&q=80',
    cuisine: 'Desserts • Cakes • Coffee',
    rating: 4.8,
    reviews: '410+',
    time: '15-25 min',
    price: '$',
    tag: 'Local Favorite',
    discount: 'Free Cupcake on $15+',
    category: 'desserts',
  },
  {
    id: 6,
    name: 'Bella Italia Pasta',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80',
    cuisine: 'Fresh Pasta • Italian',
    rating: 4.6,
    reviews: '720+',
    time: '20-30 min',
    price: '$$',
    tag: 'Best Seller',
    discount: 'Free Delivery',
    category: 'pasta',
  }
];

const CATEGORIES = [
  { id: 'all', name: 'All Foods', icon: '🍽️' },
  { id: 'burgers', name: 'Burgers', icon: '🍔' },
  { id: 'pizza', name: 'Pizza', icon: '🍕' },
  { id: 'sushi', name: 'Sushi', icon: '🍣' },
  { id: 'healthy', name: 'Healthy', icon: '🥗' },
  { id: 'desserts', name: 'Desserts', icon: '🍰' },
  { id: 'pasta', name: 'Pasta', icon: '🍝' }
];

const ADDRESS_SUGGESTIONS = [
  '123 Gourmet Blvd, Downtown Food District',
  '456 Appetite Way, Culinary Heights',
  '789 Feast Street, Culinary Park',
  '101 Hunger Lane, Sweetwater Crossing'
];

export default function LandingPage() {
  // UI & Interaction States
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [addressQuery, setAddressQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [favorites, setFavorites] = useState([1, 3]); // IDs of pre-favorited items
  
  // Form submission states
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [addressSaved, setAddressSaved] = useState('');
  
  // Hero section animation helper
  const [heroIndex, setHeroIndex] = useState(0);
  const heroDishes = [
    {
      img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80',
      title: 'Delicious Healthy Bowls',
      badge: 'Fresh & Green'
    },
    {
      img: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop&q=80',
      title: 'Hot Crispy Artisanal Pizza',
      badge: 'Best Seller'
    },
    {
      img: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80',
      title: 'Premium Smoked Ribs',
      badge: 'Chef Special'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroDishes.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // Filter restaurants by category
  const filteredRestaurants = selectedCategory === 'all'
    ? RESTAURANTS
    : RESTAURANTS.filter(r => r.category === selectedCategory);

  // Toggle Favorite
  const toggleFavorite = (id) => {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter(favId => favId !== id));
    } else {
      setFavorites([...favorites, id]);
    }
  };

  // Handle Newsletter Form
  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setTimeout(() => {
        setNewsletterEmail('');
      }, 3000);
    }
  };

  // Handle address select
  const selectAddress = (addr) => {
    setAddressQuery(addr);
    setAddressSaved(addr);
    setSearchFocused(false);
  };

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col selection:bg-brand-primary selection:text-white">
      
      {/* --- NAVBAR --- */}
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer group">
              <div className="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-primary/30 group-hover:scale-105 transition-transform duration-300">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-brand-secondary via-brand-primary to-orange-500 bg-clip-text text-transparent group-hover:opacity-90 transition-opacity">
                BiteDash
              </span>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center space-x-8 font-medium">
              <a href="#" className="text-brand-primary hover:opacity-100 transition-opacity">Home</a>
              <a href="#menu" className="text-gray-600 hover:text-brand-primary transition-colors">Explore Menu</a>
              <a href="#features" className="text-gray-600 hover:text-brand-primary transition-colors">Our Promise</a>
              <a href="#app" className="text-gray-600 hover:text-brand-primary transition-colors">Mobile App</a>
            </div>

            {/* Desktop CTAs */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Interactive Cart Button */}
              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative p-2.5 text-gray-700 hover:text-brand-primary bg-gray-100 hover:bg-brand-primary/10 rounded-full transition-all duration-300 active:scale-95"
                title="View Basket"
              >
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 bg-brand-primary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-bounce shadow-md">
                  3
                </span>
              </button>

              <Link 
                to="/login"
                className="px-5 py-2.5 text-gray-700 font-semibold hover:text-brand-primary hover:bg-gray-50 rounded-xl transition-colors duration-300 text-center"
              >
                Sign In
              </Link>
              
              <Link 
                to="/register"
                className="px-6 py-2.5 bg-brand-primary text-white font-semibold rounded-xl hover:bg-brand-primary-hover shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 text-center"
              >
                Sign Up
              </Link>
            </div>

            {/* Mobile Menu & Cart Buttons */}
            <div className="flex md:hidden items-center gap-3">
              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 text-gray-700 bg-gray-100 rounded-lg"
              >
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute -top-1.5 -right-1.5 bg-brand-primary text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  3
                </span>
              </button>
              
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 text-gray-700 hover:text-brand-primary bg-gray-100 rounded-lg focus:outline-none transition-colors"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <div className={`md:hidden absolute top-20 left-0 w-full bg-white border-b border-gray-100 shadow-xl transition-all duration-300 ease-in-out ${isMobileMenuOpen ? 'opacity-100 max-h-96 py-6' : 'opacity-0 max-h-0 overflow-hidden py-0'}`}>
          <div className="px-4 space-y-4 font-medium flex flex-col">
            <a 
              href="#" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-brand-primary px-3 py-2 rounded-lg bg-brand-primary/5"
            >
              Home
            </a>
            <a 
              href="#menu" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-gray-700 hover:text-brand-primary px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Explore Menu
            </a>
            <a 
              href="#features" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-gray-700 hover:text-brand-primary px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Our Promise
            </a>
            <a 
              href="#app" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-gray-700 hover:text-brand-primary px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Mobile App
            </a>
            
            <hr className="border-gray-100 my-2" />
            
            <div className="flex gap-4 px-3 pt-2">
              <Link 
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex-1 py-3 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors text-center"
              >
                Sign In
              </Link>
              <Link 
                to="/register"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex-1 py-3 bg-brand-primary text-white font-semibold rounded-xl hover:bg-brand-primary-hover shadow-lg shadow-brand-primary/10 transition-colors text-center"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <section className="relative bg-white overflow-hidden py-10 lg:py-20">
        {/* Soft floating background shapes */}
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-brand-primary/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-32 w-96 h-96 bg-orange-400/5 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-brand-primary/10 text-brand-primary rounded-full text-sm font-semibold tracking-wide border border-brand-primary/10 animate-fade-in-down">
                <Sparkles className="w-4 h-4 text-orange-500 animate-spin" />
                <span>Super Fast Delivery Guaranteed!</span>
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-brand-secondary tracking-tight leading-tight sm:leading-none">
                Craving? We Deliver Your Favorites <span className="bg-gradient-to-r from-brand-primary to-orange-500 bg-clip-text text-transparent">Hot & Fresh</span>
              </h1>
              
              <p className="text-gray-600 text-lg sm:text-xl max-w-2xl mx-auto lg:mx-0 font-normal">
                Discover local culinary gems, order in seconds, and track your delicious meal straight to your dining table. Satisfaction in every bite.
              </p>

              {/* Address Search / CTA container */}
              <div className="max-w-xl mx-auto lg:mx-0 relative z-30">
                <div className={`flex flex-col sm:flex-row items-stretch bg-white border p-2 rounded-2xl sm:rounded-full gap-2 transition-all duration-300 shadow-md hover:shadow-lg ${searchFocused ? 'border-brand-primary ring-4 ring-brand-primary/10' : 'border-gray-200'}`}>
                  
                  {/* Interactive input field */}
                  <div className="flex-1 flex items-center gap-3 px-3 min-w-0">
                    <MapPin className="w-6 h-6 text-brand-primary flex-shrink-0" />
                    <input 
                      type="text" 
                      placeholder="Enter your delivery address..."
                      value={addressQuery}
                      onChange={(e) => setAddressQuery(e.target.value)}
                      onFocus={() => setSearchFocused(true)}
                      className="w-full py-2 bg-transparent text-gray-800 placeholder-gray-400 font-medium focus:outline-none focus:ring-0"
                    />
                    {addressQuery && (
                      <button 
                        onClick={() => { setAddressQuery(''); setAddressSaved(''); }}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  {/* Primary CTA Inside Input */}
                  <a 
                    href="#menu"
                    className="sm:px-8 py-3.5 bg-brand-primary text-white font-bold rounded-xl sm:rounded-full hover:bg-brand-primary-hover flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 transition-all duration-300 group"
                  >
                    <span>Explore Menu</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </a>
                </div>

                {/* Simulated Auto-Suggestions Dropdown */}
                {searchFocused && (
                  <>
                    <div className="fixed inset-0 z-20" onClick={() => setSearchFocused(false)} />
                    <div className="absolute left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-2xl p-2 z-30 animate-fade-in-up">
                      <div className="px-3 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                        Popular Locations Near You
                      </div>
                      <div className="mt-1 divide-y divide-gray-50">
                        {ADDRESS_SUGGESTIONS.map((suggestion, idx) => (
                          <button
                            key={idx}
                            onClick={() => selectAddress(suggestion)}
                            className="w-full text-left px-3 py-3 hover:bg-brand-primary/5 text-gray-700 hover:text-brand-primary font-medium flex items-center gap-3.5 rounded-xl transition-colors duration-200"
                          >
                            <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 group-hover:text-brand-primary" />
                            <span className="truncate">{suggestion}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {addressSaved && (
                  <p className="mt-3 text-sm text-green-600 flex items-center justify-center lg:justify-start gap-1.5 font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Delivery location saved to cookie: </span>
                    <span className="underline italic truncate max-w-xs">{addressSaved}</span>
                  </p>
                )}
              </div>

              {/* Trust badging and mini metrics */}
              <div className="pt-4 grid grid-cols-3 gap-4 border-t border-gray-100 max-w-md mx-auto lg:mx-0">
                <div>
                  <h4 className="text-2xl sm:text-3xl font-extrabold text-brand-secondary">500+</h4>
                  <p className="text-xs sm:text-sm font-semibold text-gray-500">Premium Kitchens</p>
                </div>
                <div>
                  <h4 className="text-2xl sm:text-3xl font-extrabold text-brand-secondary">10k+</h4>
                  <p className="text-xs sm:text-sm font-semibold text-gray-500">Daily Deliveries</p>
                </div>
                <div>
                  <h4 className="text-2xl sm:text-3xl font-extrabold text-brand-secondary">4.9★</h4>
                  <p className="text-xs sm:text-sm font-semibold text-gray-500">App Rating</p>
                </div>
              </div>
            </div>

            {/* Right Graphic Showcase */}
            <div className="lg:col-span-5 relative mt-6 lg:mt-0 flex justify-center items-center">
              
              {/* Rotating glowing halo */}
              <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full border-2 border-dashed border-brand-primary/20 animate-[spin_80s_linear_infinite]" />
              
              {/* Main premium meal frame */}
              <div className="relative z-10 w-72 h-72 sm:w-96 sm:h-96 rounded-full overflow-hidden border-8 border-white shadow-2xl shadow-brand-secondary/10 group">
                <img 
                  src={heroDishes[heroIndex].img} 
                  alt={heroDishes[heroIndex].title} 
                  className="w-full h-full object-cover transform scale-105 hover:scale-110 transition-transform duration-1000 ease-out"
                />
                
                {/* Visual Glass Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-brand-secondary/80 via-transparent to-transparent opacity-90" />
                <div className="absolute bottom-6 left-6 right-6 text-white text-left">
                  <span className="px-2.5 py-1 bg-brand-primary/95 text-[10px] font-extrabold tracking-widest uppercase rounded-full shadow-md">
                    {heroDishes[heroIndex].badge}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold mt-2 truncate">
                    {heroDishes[heroIndex].title}
                  </h3>
                </div>
              </div>

              {/* Floating Badge 1: Speed Delivery */}
              <div className="absolute -top-4 -left-4 sm:top-12 sm:-left-8 bg-white/95 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-3.5 z-20 animate-bounce [animation-duration:3.5s] hover:scale-105 transition-transform">
                <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-500">
                  <Clock className="w-5.5 h-5.5 animate-pulse" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Avg Delivery</p>
                  <p className="text-sm sm:text-base font-extrabold text-brand-secondary">18 Mins Max</p>
                </div>
              </div>

              {/* Floating Badge 2: Quality trust */}
              <div className="absolute -bottom-6 -right-2 sm:-bottom-4 sm:-right-6 bg-white/95 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-3.5 z-20 hover:scale-105 transition-transform">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-green-600">
                  <ShieldCheck className="w-5.5 h-5.5" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Food Safety</p>
                  <p className="text-sm sm:text-base font-extrabold text-brand-secondary">100% Certified</p>
                </div>
              </div>

              {/* Floating Badge 3: Happy Customer */}
              <div className="absolute top-1/2 -right-6 sm:-right-8 bg-brand-secondary/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl shadow-xl flex items-center gap-2.5 z-20 text-white hover:scale-105 transition-transform">
                <span className="text-lg">⭐</span>
                <div className="text-left">
                  <p className="text-xs font-bold">"Amazing Taste!"</p>
                  <p className="text-[10px] text-gray-300">Alex M. • 5 mins ago</p>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* --- VISUAL FEATURES SECTION --- */}
      <section id="features" className="py-16 sm:py-24 bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-secondary tracking-tight">
              Why Hungry Customers <span className="text-brand-primary">Choose BiteDash</span>
            </h2>
            <p className="text-gray-600 text-lg">
              We coordinate directly with local restaurants and our specialized fleet of drivers to guarantee that every single meal arrives perfect.
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
            
            {/* Feature 1 */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 text-center group">
              <div className="w-16 h-16 mx-auto bg-brand-primary/10 rounded-2xl flex items-center justify-center text-brand-primary mb-6 group-hover:scale-110 transition-transform">
                <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-brand-secondary mb-3">Ultra-Fast Hot Delivery</h3>
              <p className="text-gray-500 font-medium leading-relaxed">
                Our optimized routing software pairs your order with the closest delivery specialist. Your food doesn't have time to get cold.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 text-center group">
              <div className="w-16 h-16 mx-auto bg-orange-100 rounded-2xl flex items-center justify-center text-orange-500 mb-6 group-hover:scale-110 transition-transform">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-brand-secondary mb-3">Trusted Top-Tier Kitchens</h3>
              <p className="text-gray-500 font-medium leading-relaxed">
                We strict-curate our partners. We only list restaurants with high cleanliness, quality guidelines, and high customer review scores.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 text-center group">
              <div className="w-16 h-16 mx-auto bg-green-100 rounded-2xl flex items-center justify-center text-green-600 mb-6 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-brand-secondary mb-3">Tamper-Proof Guarantee</h3>
              <p className="text-gray-500 font-medium leading-relaxed">
                All food parcels are protected by dynamic, heat-insulated, tamper-evident food security stickers. Pure safety, guaranteed.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* --- MENU CATEGORIES GRID --- */}
      <section id="menu" className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div className="text-left space-y-3">
              <span className="text-sm font-extrabold text-brand-primary uppercase tracking-widest">Gourmet Choices</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-secondary tracking-tight">
                Explore Popular Categories
              </h2>
            </div>
            
            {/* Filter Category pills - Horizontal Scroll on Mobile */}
            <div className="flex items-center gap-3 overflow-x-auto pb-3 md:pb-0 scrollbar-none -mx-4 px-4 md:mx-0 md:px-0">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-5 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 flex-shrink-0 cursor-pointer transition-all duration-300 ${
                    selectedCategory === cat.id
                      ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20 scale-105'
                      : 'bg-gray-100 hover:bg-gray-200/80 text-gray-700'
                  }`}
                >
                  <span className="text-lg">{cat.icon}</span>
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* --- RESTAURANTS LISTING GRID --- */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredRestaurants.map((res) => {
              const isFav = favorites.includes(res.id);
              return (
                <div 
                  key={res.id} 
                  className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col group"
                >
                  {/* Visual Card Header */}
                  <div className="relative aspect-video w-full overflow-hidden bg-gray-100">
                    <img 
                      src={res.image} 
                      alt={res.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    
                    {/* Dark gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    
                    {/* Hover-triggered promotional banners */}
                    <div className="absolute top-4 left-4 flex flex-col gap-2">
                      <span className="px-3.5 py-1.5 bg-brand-secondary text-white text-xs font-extrabold rounded-xl shadow-lg">
                        {res.tag}
                      </span>
                      <span className="px-3 py-1 bg-brand-primary text-white text-[11px] font-extrabold rounded-lg shadow-lg">
                        {res.discount}
                      </span>
                    </div>

                    {/* Interactive Heart Button */}
                    <button 
                      onClick={() => toggleFavorite(res.id)}
                      className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-white/95 hover:bg-white flex items-center justify-center shadow-lg transition-transform duration-200 active:scale-90"
                      title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      <Heart 
                        className={`w-5 h-5 transition-colors ${
                          isFav ? 'fill-brand-primary text-brand-primary' : 'text-gray-400 hover:text-brand-primary'
                        }`} 
                      />
                    </button>
                  </div>

                  {/* Visual Card Details */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xl font-bold text-brand-secondary truncate hover:text-brand-primary transition-colors cursor-pointer">
                          {res.name}
                        </h3>
                        <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded-lg text-green-700 font-extrabold text-xs">
                          <Star className="w-3.5 h-3.5 fill-green-600 text-green-600" />
                          <span>{res.rating}</span>
                        </div>
                      </div>
                      
                      <p className="text-gray-500 font-medium text-sm mt-1">
                        {res.cuisine}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between text-xs sm:text-sm font-semibold text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-brand-primary" />
                        <span>{res.time}</span>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <span className="text-brand-primary font-bold">{res.price}</span>
                        <span className="text-gray-300">•</span>
                        <span>{res.reviews} reviews</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Empty search fallback */}
          {filteredRestaurants.length === 0 && (
            <div className="bg-gray-50 rounded-3xl p-12 text-center max-w-md mx-auto space-y-4 border border-dashed border-gray-200">
              <span className="text-4xl">🍕</span>
              <h3 className="text-lg font-bold text-brand-secondary">No Restaurants Found</h3>
              <p className="text-gray-500 text-sm">We are currently onboarding kitchens in this category. Check back shortly!</p>
              <button 
                onClick={() => setSelectedCategory('all')}
                className="px-5 py-2 bg-brand-primary text-white font-bold text-xs rounded-xl"
              >
                Show All Categories
              </button>
            </div>
          )}

          <div className="text-center mt-16">
            <button 
              onClick={() => alert("Explore Menu functionality: No backend integrated yet.")}
              className="inline-flex items-center gap-2 px-8 py-4 bg-brand-secondary hover:bg-brand-secondary/90 text-white font-bold rounded-2xl shadow-xl transition-transform hover:-translate-y-0.5"
            >
              <span>Explore All 500+ Kitchens</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

        </div>
      </section>

      {/* --- APP DOWNLOAD PROMO SECTION --- */}
      <section id="app" className="py-20 lg:py-28 bg-brand-secondary text-white relative overflow-hidden">
        {/* Abstract vector overlays */}
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-brand-primary/10 rounded-full blur-3xl" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left promo details */}
            <div className="lg:col-span-6 space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 rounded-full text-xs font-bold tracking-wider uppercase">
                <Smartphone className="w-4 h-4 text-brand-primary animate-bounce" />
                <span>Mobile App Showcase</span>
              </div>
              
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                The BiteDash App is <span className="text-brand-primary">In Your Pocket!</span>
              </h2>
              
              <p className="text-gray-300 text-lg leading-relaxed">
                Unlock exclusive mobile discount codes, real-time live map tracking, immediate push status reminders, and curated custom dish suggestions.
              </p>

              {/* Quality value bullets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-primary">✓</div>
                  <span className="font-medium text-sm text-gray-200">Real-Time Driver Tracking</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-primary">✓</div>
                  <span className="font-medium text-sm text-gray-200">One-Tap Fast Reordering</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-primary">✓</div>
                  <span className="font-medium text-sm text-gray-200">Exclusive App Discounts</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-primary">✓</div>
                  <span className="font-medium text-sm text-gray-200">24/7 Priority Live Support</span>
                </div>
              </div>

              {/* Interactive Mock Download Badges */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-4">
                {/* App Store */}
                <button 
                  onClick={() => alert("Redirecting to iOS App Store...")}
                  className="flex items-center gap-3 bg-white hover:bg-gray-100 text-black px-6 py-3 rounded-2xl shadow-lg transition-transform hover:-translate-y-0.5 font-sans active:translate-y-0"
                >
                  <span className="text-3xl">🍎</span>
                  <div className="text-left leading-tight">
                    <p className="text-[10px] text-gray-500 font-bold uppercase">Download on the</p>
                    <p className="text-sm font-extrabold">App Store</p>
                  </div>
                </button>

                {/* Google Play */}
                <button 
                  onClick={() => alert("Redirecting to Android Google Play Store...")}
                  className="flex items-center gap-3 bg-white hover:bg-gray-100 text-black px-6 py-3 rounded-2xl shadow-lg transition-transform hover:-translate-y-0.5 font-sans active:translate-y-0"
                >
                  <span className="text-3xl">🤖</span>
                  <div className="text-left leading-tight">
                    <p className="text-[10px] text-gray-500 font-bold uppercase">Get it on</p>
                    <p className="text-sm font-extrabold">Google Play</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Right side graphic app preview */}
            <div className="lg:col-span-6 flex justify-center relative">
              {/* Abstract circular backdrop */}
              <div className="absolute w-80 h-80 bg-brand-primary/10 rounded-full blur-2xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              
              {/* Premium Device Frame Mockup */}
              <div className="relative border-[10px] border-slate-700/90 rounded-[50px] w-64 h-[500px] bg-slate-900 shadow-2xl overflow-hidden hover:scale-105 transition-transform duration-500">
                {/* Speaker grill / camera notch */}
                <div className="absolute top-0 inset-x-0 h-6 bg-slate-700 flex items-center justify-center z-30">
                  <div className="w-16 h-3 bg-slate-900 rounded-full" />
                </div>
                
                {/* Simulated Screen Content */}
                <div className="absolute inset-0 pt-8 pb-4 px-3 flex flex-col justify-between bg-gradient-to-br from-brand-secondary to-slate-900 z-20 text-white font-sans text-left">
                  
                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-6 bg-brand-primary rounded-md flex items-center justify-center text-[10px]">⚡</div>
                      <span className="text-xs font-extrabold tracking-wide">BiteDash Mobile</span>
                    </div>
                    <span className="text-[10px] bg-green-500 text-white px-2 py-0.5 rounded-full font-bold">LIVE</span>
                  </div>

                  {/* Core Simulated App Card */}
                  <div className="flex-1 flex flex-col justify-center py-6 space-y-4">
                    <div className="bg-white/10 p-3.5 rounded-2xl border border-white/10 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-300 font-bold">Estimated Delivery</span>
                        <span className="text-brand-primary font-extrabold">12 Mins Remaining</span>
                      </div>
                      {/* Delivery Slider status bar */}
                      <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                        <div className="bg-brand-primary w-3/4 h-full rounded-full animate-pulse" />
                      </div>
                    </div>

                    <div className="bg-white/5 p-3.5 rounded-2xl border border-white/5 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center text-lg">🍔</div>
                      <div>
                        <p className="text-xs font-bold">Double Patty Truffle Burger</p>
                        <p className="text-[10px] text-gray-400">Order from Burger Craft & Co.</p>
                      </div>
                    </div>

                    {/* Simulating a live driver mapping card */}
                    <div className="bg-white/10 p-3 rounded-2xl border border-white/15 text-center flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-base">🛵</span>
                        <span className="text-[10px] font-bold text-gray-300">Driver "Mike" is on route</span>
                      </div>
                      <button className="text-[8px] bg-brand-primary text-white font-extrabold px-2 py-1 rounded-lg uppercase">
                        Call Driver
                      </button>
                    </div>
                  </div>

                  {/* App footer button */}
                  <button className="w-full py-3 bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-bold rounded-xl text-center shadow-lg transition-transform active:scale-95">
                    Order Successful • Track Package
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* --- INTERACTIVE NEWSLETTER SECTION --- */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-gradient-to-tr from-brand-secondary to-slate-900 rounded-3xl p-8 sm:p-16 text-white relative overflow-hidden shadow-2xl">
            
            {/* Decorative background blur shapes */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/10 rounded-full blur-xl" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-orange-400/10 rounded-full blur-xl" />
            
            <div className="relative z-10 space-y-6 max-w-2xl mx-auto">
              <span className="text-brand-primary font-bold text-xs tracking-widest uppercase">Newsletter Rewards</span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Unlock 20% Off Your First Order
              </h2>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
                Join our premium VIP email club. We send weekly curated coupon codes, local restaurant updates, and exclusive weekend discounts. No spam.
              </p>

              {newsletterSubscribed ? (
                <div className="bg-white/10 border border-white/20 p-6 rounded-2xl flex items-center justify-center gap-3 animate-fade-in">
                  <CheckCircle2 className="w-8 h-8 text-green-400" />
                  <div className="text-left">
                    <h4 className="font-bold text-lg">Check Your Email Inbox!</h4>
                    <p className="text-xs text-gray-300">We just emailed you a 20% discount coupon code: <span className="font-mono text-brand-primary font-extrabold">BITEFIRST20</span></p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 pt-2">
                  <div className="flex-1 relative">
                    <Mail className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input 
                      type="email" 
                      placeholder="Enter your primary email address..."
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-white/10 hover:bg-white/15 focus:bg-white text-white focus:text-slate-900 placeholder-gray-400 border border-white/20 rounded-2xl focus:outline-none focus:ring-4 focus:ring-brand-primary/30 transition-all font-semibold"
                    />
                  </div>
                  <button 
                    type="submit"
                    className="px-8 py-4 bg-brand-primary text-white font-extrabold rounded-2xl hover:bg-brand-primary-hover shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 transition-transform active:scale-95 cursor-pointer"
                  >
                    Subscribe Now
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-brand-secondary text-gray-400 border-t border-white/5">
        
        {/* Main Footer Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
            
            {/* Column 1: Brand details */}
            <div className="lg:col-span-4 space-y-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center text-white font-bold">⚡</div>
                <span className="text-xl font-bold tracking-tight text-white">BiteDash</span>
              </div>
              <p className="text-sm text-gray-400 leading-relaxed">
                Connecting hungry food enthusiasts with the ultimate gourmet kitchens in their neighborhood. Modern mobile delivery, perfected.
              </p>
              
              {/* Social handles */}
              <div className="flex items-center space-x-4">
                <a href="#" className="p-2.5 bg-white/5 hover:bg-brand-primary hover:text-white rounded-xl transition-all flex items-center justify-center" title="Facebook">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a href="#" className="p-2.5 bg-white/5 hover:bg-brand-primary hover:text-white rounded-xl transition-all flex items-center justify-center" title="Twitter">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </a>
                <a href="#" className="p-2.5 bg-white/5 hover:bg-brand-primary hover:text-white rounded-xl transition-all flex items-center justify-center" title="Instagram">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                </a>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div className="lg:col-span-2.5 lg:col-start-6 space-y-5 text-left">
              <h4 className="text-white font-bold text-sm uppercase tracking-wider">Quick Links</h4>
              <ul className="space-y-3.5 text-sm font-semibold">
                <li><a href="#" className="hover:text-white transition-colors">Home Base</a></li>
                <li><a href="#menu" className="hover:text-white transition-colors">Gourmet Menu</a></li>
                <li><a href="#features" className="hover:text-white transition-colors">Our Promise</a></li>
                <li><a href="#app" className="hover:text-white transition-colors">Mobile App</a></li>
              </ul>
            </div>

            {/* Column 3: Legal stuff */}
            <div className="lg:col-span-2.5 space-y-5 text-left">
              <h4 className="text-white font-bold text-sm uppercase tracking-wider">Help & Legal</h4>
              <ul className="space-y-3.5 text-sm font-semibold">
                <li><a href="#" className="hover:text-white transition-colors">Customer Support</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Partner With Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              </ul>
            </div>

            {/* Column 4: Location zones */}
            <div className="lg:col-span-3 space-y-5 text-left">
              <h4 className="text-white font-bold text-sm uppercase tracking-wider">Contact Info</h4>
              <ul className="space-y-3.5 text-sm font-medium">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-5 h-5 text-brand-primary flex-shrink-0" />
                  <span>100 Delivery Blvd, Suite 500, San Francisco, CA 94103</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-5 h-5 text-brand-primary flex-shrink-0" />
                  <a href="mailto:support@bitedash.com" className="hover:text-white transition-colors">support@bitedash.com</a>
                </li>
              </ul>
            </div>

          </div>
        </div>

        {/* Divider and Copyright */}
        <div className="border-t border-white/5 py-8 text-center text-xs text-gray-500 font-semibold bg-slate-950">
          <p>© {new Date().getFullYear()} BiteDash Delivery Inc. All rights reserved. Made with ❤️ for gourmet enthusiasts.</p>
        </div>
      </footer>



      {/* --- INTERACTIVE MINI CART PREVIEW --- */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Glass background overlay */}
          <div 
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-brand-secondary/80 backdrop-blur-sm transition-opacity" 
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex">
            <div className="w-screen max-w-md transform bg-white shadow-2xl flex flex-col justify-between animate-slide-in-right">
              
              {/* Cart Header */}
              <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-5.5 h-5.5 text-brand-primary" />
                  <span className="text-lg font-black text-brand-secondary">Your Gourmet Basket</span>
                </div>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Cart Items List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Item 1 */}
                <div className="flex items-center gap-4 border-b border-gray-50 pb-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                    <img src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&auto=format&fit=crop&q=80" alt="Truffle Burger" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <h4 className="font-bold text-sm text-brand-secondary truncate">Double Patty Truffle Burger</h4>
                    <p className="text-xs text-gray-400 font-medium">Burger Craft & Co.</p>
                    <p className="text-sm font-extrabold text-brand-primary mt-1">$14.99</p>
                  </div>
                  <div className="flex items-center gap-2 border border-gray-200 rounded-lg p-1 text-xs font-bold text-gray-700">
                    <button className="px-1 text-gray-400 hover:text-gray-700">-</button>
                    <span>1</span>
                    <button className="px-1 text-gray-400 hover:text-gray-700">+</button>
                  </div>
                </div>

                {/* Item 2 */}
                <div className="flex items-center gap-4 border-b border-gray-50 pb-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                    <img src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&auto=format&fit=crop&q=80" alt="Pizza Margherita" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <h4 className="font-bold text-sm text-brand-secondary truncate">Classic Margherita Pizza</h4>
                    <p className="text-xs text-gray-400 font-medium">The Pizza Press</p>
                    <p className="text-sm font-extrabold text-brand-primary mt-1">$12.50</p>
                  </div>
                  <div className="flex items-center gap-2 border border-gray-200 rounded-lg p-1 text-xs font-bold text-gray-700">
                    <button className="px-1 text-gray-400 hover:text-gray-700">-</button>
                    <span>1</span>
                    <button className="px-1 text-gray-400 hover:text-gray-700">+</button>
                  </div>
                </div>

                {/* Item 3 */}
                <div className="flex items-center gap-4 border-b border-gray-50 pb-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                    <img src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200&auto=format&fit=crop&q=80" alt="Avocado Bowl" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <h4 className="font-bold text-sm text-brand-secondary truncate">Superfood Avocado Bowl</h4>
                    <p className="text-xs text-gray-400 font-medium">Green & Lean Bowls</p>
                    <p className="text-sm font-extrabold text-brand-primary mt-1">$11.20</p>
                  </div>
                  <div className="flex items-center gap-2 border border-gray-200 rounded-lg p-1 text-xs font-bold text-gray-700">
                    <button className="px-1 text-gray-400 hover:text-gray-700">-</button>
                    <span>1</span>
                    <button className="px-1 text-gray-400 hover:text-gray-700">+</button>
                  </div>
                </div>

              </div>

              {/* Cart Footer */}
              <div className="p-6 border-t border-gray-100 bg-gray-50/50 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-semibold text-gray-500">
                    <span>Subtotal</span>
                    <span className="text-slate-800 font-bold">$38.69</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-gray-500">
                    <span>Delivery Charge</span>
                    <span className="text-green-600 font-bold">FREE</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-slate-800 pt-2 border-t border-gray-100">
                    <span>Total Amount</span>
                    <span className="text-brand-primary text-lg font-black">$38.69</span>
                  </div>
                </div>

                <button 
                  onClick={() => { alert("Proceeding to Checkout! (No backend integration yet)"); setIsCartOpen(false); }}
                  className="w-full py-4 bg-brand-primary hover:bg-brand-primary-hover text-white font-extrabold rounded-2xl text-center shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 transition-transform active:scale-95"
                >
                  Proceed to Checkout
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
