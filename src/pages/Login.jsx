import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  ChevronLeft,
  ShieldCheck,
  Clock,
  ThumbsUp
} from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  // Form input state
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  // Error validation state
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [prefilledMessage, setPrefilledMessage] = useState('');

  // Check for recently registered users to prefill their email address
  useEffect(() => {
    if (location.state?.error) {
      setErrors(prev => ({ ...prev, submit: location.state.error }));
    }
    try {
      const savedUser = sessionStorage.getItem('registeredUser');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed && parsed.email) {
          setFormData((prev) => ({
            ...prev,
            email: parsed.email
          }));
          setPrefilledMessage(`Pre-filled your registered email for: ${parsed.fullName}!`);
        }
      }
    } catch (e) {
      console.warn("Could not read sessionStorage:", e);
    }
  }, [location.state]);

  // Form handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Dynamically clear individual validation errors on input change
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
  };

  // Form validation checks
  const validateForm = () => {
    const newErrors = {};

    // Email check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email format';
    }

    // Password check
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validateForm()) {
      setIsSubmitting(true);
      setErrors({});

      try {
        const response = await fetch("http://localhost:8000/api/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password
          })
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.detail || "Incorrect email address or password.");
        }

        const data = await response.json();

        setIsSubmitting(false);
        setLoginSuccess(true);

        // Store JWT token and current logged in user details in sessionStorage
        sessionStorage.setItem('jwt_token', data.access_token);
        sessionStorage.setItem('currentUser', JSON.stringify({
          fullName: data.user.fullName,
          email: data.user.email,
          role: data.user.role
        }));

        // Wait 2 seconds showing success tick, then programmatically redirect based on role
        setTimeout(() => {
          if (data.user.role === 'restaurant') {
            navigate('/restaurant-dashboard');
          } else {
            navigate('/customer-dashboard');
          }
        }, 2000);
      } catch (err) {
        setIsSubmitting(false);
        setErrors({ submit: err.message });
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col md:flex-row font-sans relative selection:bg-brand-primary selection:text-white overflow-hidden">

      {/* SUCCESS OVERLAY STATE */}
      {loginSuccess && (
        <div className="fixed inset-0 bg-brand-secondary/95 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-8 sm:p-12 max-w-md w-full text-center space-y-6 shadow-2xl border border-white/10 animate-fade-in-up">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-green-600 mx-auto animate-bounce shadow-lg shadow-green-100/35">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black text-brand-secondary">Welcome Back!</h3>
              <p className="text-gray-500 font-semibold text-sm">
                Login successful. Redirecting you to your dashboard...
              </p>
            </div>

            <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
              <div className="bg-green-500 h-full rounded-full animate-[progress_2s_linear_infinite]" style={{ width: '100%' }} />
            </div>
          </div>
        </div>
      )}

      {/* LEFT COLUMN: BRAND PROMO PANEL */}
      <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-tr from-brand-secondary to-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Soft background glow circles */}
        <div className="absolute top-1/4 -left-32 w-80 h-80 bg-brand-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-80 h-80 bg-orange-400/10 rounded-full blur-3xl" />

        {/* Back Link & Brand Logo */}
        <div className="relative z-10">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-white transition-colors group mb-8"
          >
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Homepage</span>
          </Link>

          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-9 h-9 bg-brand-primary rounded-xl flex items-center justify-center text-white font-bold">
              ⚡
            </div>
            <span className="text-xl font-black tracking-tight">BiteDash</span>
          </div>
        </div>

        {/* Dynamic features promo bullet cards */}
        <div className="relative z-10 space-y-10 my-auto">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Craving Good Food? <br />
            We Have You <span className="text-brand-primary">Covered.</span>
          </h2>

          <div className="space-y-6">

            {/* Promo Bullet 1 */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-brand-primary flex-shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-white">Track Deliveries in Real-Time</h4>
                <p className="text-xs text-gray-400 font-medium leading-relaxed mt-1">
                  Keep tabs on your package via live mapping coordinates updated dynamically.
                </p>
              </div>
            </div>

            {/* Promo Bullet 2 */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-brand-primary flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-white">One-Tap Fast Checkout</h4>
                <p className="text-xs text-gray-400 font-medium leading-relaxed mt-1">
                  Save addresses, card parameters, and past menus to check out with a single click.
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 text-xs text-gray-500 font-semibold border-t border-white/5 pt-6">
          <p>© {new Date().getFullYear()} BiteDash Delivery Inc. All rights reserved.</p>
        </div>
      </div>

      {/* RIGHT COLUMN: LOGIN CARD */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 relative">

        {/* Mobile top navigation helper */}
        <div className="lg:hidden w-full max-w-md flex justify-between items-center mb-8 relative z-10">
          <Link to="/" className="text-xs font-bold text-gray-500 hover:text-brand-primary transition-colors flex items-center gap-1">
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <div className="flex items-center gap-1">
            <div className="w-7 h-7 bg-brand-primary rounded-lg flex items-center justify-center text-white text-[10px] font-bold">⚡</div>
            <span className="text-sm font-black text-brand-secondary">BiteDash</span>
          </div>
        </div>

        {/* Card wrapper */}
        <div className="bg-white lg:border lg:border-gray-100 rounded-3xl p-8 sm:p-10 w-full max-w-md lg:shadow-xl lg:shadow-brand-secondary/5 relative z-10 animate-fade-in-up">

          {/* Header */}
          <div className="text-left space-y-2 mb-8">
            <h1 className="text-3xl font-black text-brand-secondary">Sign In</h1>
            <p className="text-gray-500 text-sm font-medium">Log in to order and track your favorite food</p>
          </div>

          {/* Prefilled email notification banner */}
          {prefilledMessage && (
            <div className="mb-6 bg-green-50 border border-green-200 text-green-700 p-4 rounded-2xl text-xs font-bold flex items-center gap-2 animate-pulse">
              <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
              <span>{prefilledMessage}</span>
            </div>
          )}

          {/* Submit error banner */}
          {errors.submit && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-xs font-bold flex items-center gap-2">
              <span className="text-base">⚠️</span>
              <span>{errors.submit}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* EMAIL INPUT */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Email Address</label>
              <div className="relative">
                <Mail className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input 
                  type="text" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  className={`w-full pl-12 pr-4 py-3.5 border rounded-2xl focus:outline-none focus:ring-4 focus:ring-brand-primary/10 font-semibold text-gray-800 placeholder-gray-400 transition-all ${
                    errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : 'border-gray-200 focus:border-brand-primary'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="text-red-500 text-xs font-bold mt-1.5 flex items-center gap-1 pl-1">
                  <span>⚠️</span> {errors.email}
                </p>
              )}
            </div>

            {/* PASSWORD INPUT */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Password</label>
                <a href="#" className="text-xs font-bold text-brand-primary hover:underline">Forgot Password?</a>
              </div>
              <div className="relative">
                <Lock className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input 
                  type="password" 
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`w-full pl-12 pr-4 py-3.5 border rounded-2xl focus:outline-none focus:ring-4 focus:ring-brand-primary/10 font-semibold text-gray-800 placeholder-gray-400 transition-all ${
                    errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : 'border-gray-200 focus:border-brand-primary'
                  }`}
                />
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs font-bold mt-1.5 flex items-center gap-1 pl-1">
                  <span>⚠️</span> {errors.password}
                </p>
              )}
            </div>

            {/* SUBMIT BUTTON */}
            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-brand-primary text-white font-extrabold rounded-2xl hover:bg-brand-primary-hover shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

          </form>

          {/* SOCIAL LOGIN */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-3 font-extrabold text-gray-400">Or continue with</span></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => alert("Google Sign-In: coming soon!")}
              className="flex items-center justify-center gap-2 border border-gray-200 hover:bg-gray-50 py-3 rounded-2xl font-bold text-sm text-gray-700 transition-colors"
            >
              <span className="text-base">🌐</span>
              <span>Google</span>
            </button>
            <button 
              onClick={() => alert("Apple Sign-In: coming soon!")}
              className="flex items-center justify-center gap-2 border border-gray-200 hover:bg-gray-50 py-3 rounded-2xl font-bold text-sm text-gray-700 transition-colors"
            >
              <span className="text-base">🍎</span>
              <span>Apple</span>
            </button>
          </div>

          {/* REGISTER LINK */}
          <div className="mt-8 text-center text-sm font-semibold text-gray-500">
            <p>
              New to BiteDash?{' '}
              <Link to="/register" className="text-brand-primary font-bold hover:underline cursor-pointer">
                Create Account
              </Link>
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
