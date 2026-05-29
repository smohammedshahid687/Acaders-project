import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Mail, Lock, ArrowRight, CheckCircle2, Music, Disc, Volume2 } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [prefilledMessage, setPrefilledMessage] = useState('');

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
          setPrefilledMessage(`Pre-filled email for: ${parsed.username}!`);
        }
      }
    } catch (e) {
      console.warn("Could not read sessionStorage:", e);
    }
  }, [location.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email format';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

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

        sessionStorage.setItem('jwt_token', data.access_token);
        sessionStorage.setItem('currentUser', JSON.stringify({
          username: data.user.username,
          email: data.user.email
        }));

        setTimeout(() => {
          navigate('/');
        }, 1500);
      } catch (err) {
        setIsSubmitting(false);
        setErrors({ submit: err.message });
      }
    }
  };

  return (
    <div className="min-h-screen bg-spotify-dark text-white flex flex-col md:flex-row font-sans relative overflow-hidden">
      
      {/* Background radial gradient blobs */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-spotify-green/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />

      {/* SUCCESS OVERLAY */}
      {loginSuccess && (
        <div className="fixed inset-0 bg-spotify-dark/95 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-spotify-card border border-white/10 rounded-3xl p-8 max-w-md w-full text-center space-y-6 shadow-2xl">
            <div className="w-20 h-20 bg-spotify-green/20 border border-spotify-green rounded-full flex items-center justify-center text-spotify-green mx-auto animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white">Welcome Back!</h3>
              <p className="text-spotify-text-gray font-semibold text-sm">
                Login successful. Setting up your music deck...
              </p>
            </div>

            <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-spotify-green h-full rounded-full animate-pulse" style={{ width: '100%' }} />
            </div>
          </div>
        </div>
      )}

      {/* LEFT PANEL: MUSIC DECK INTRO */}
      <div className="hidden md:flex md:w-5/12 bg-gradient-to-tr from-[#080808] to-neutral-900 text-white p-12 flex-col justify-between relative border-r border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-spotify-green rounded-full flex items-center justify-center text-black font-extrabold shadow-lg shadow-spotify-green/20 animate-pulse">
            <Music className="w-5 h-5 text-black" />
          </div>
          <span className="text-xl font-black tracking-wider text-spotify-green">Antigravity Stream</span>
        </div>

        <div className="my-auto space-y-12">
          <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
            <Disc className="w-full h-full text-spotify-green animate-spin-slow opacity-40 absolute" />
            <Volume2 className="w-12 h-12 text-spotify-green animate-bounce" />
          </div>
          <div className="space-y-4 text-center md:text-left">
            <h2 className="text-3xl font-extrabold tracking-tight leading-tight">
              Your Personal <br />
              Soundtrack Awaits.
            </h2>
            <p className="text-sm text-spotify-text-gray leading-relaxed">
              Stream millions of tracks from Deezer, iTunes, and YouTube. Curate custom playlists, save your favorite tracks, and look up lyrics instantly. All in one gorgeous glassmorphic interface.
            </p>
          </div>
        </div>

        <div className="text-xs text-neutral-600 font-semibold">
          <p>© {new Date().getFullYear()} Antigravity Music. Personal Daily Client.</p>
        </div>
      </div>

      {/* RIGHT PANEL: LOGIN CARD */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 relative z-10">
        <div className="w-full max-w-md bg-spotify-card border border-white/5 rounded-3xl p-8 sm:p-10 shadow-2xl relative">
          
          <div className="text-left space-y-2 mb-8">
            <h1 className="text-3xl font-black text-white">Sign In</h1>
            <p className="text-spotify-text-gray text-sm">Access your personal high-fidelity deck</p>
          </div>

          {prefilledMessage && (
            <div className="mb-6 bg-spotify-green/10 border border-spotify-green/20 text-spotify-green p-4 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-spotify-green flex-shrink-0" />
              <span>{prefilledMessage}</span>
            </div>
          )}

          {errors.submit && (
            <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl text-xs font-bold flex items-center gap-2">
              <span className="text-base">⚠️</span>
              <span>{errors.submit}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold text-spotify-text-gray uppercase tracking-widest mb-2">Email Address</label>
              <div className="relative">
                <Mail className="w-5 h-5 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2" />
                <input 
                  type="text" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  className={`w-full pl-12 pr-4 py-3.5 bg-neutral-900 border rounded-2xl focus:outline-none focus:ring-4 focus:ring-spotify-green/10 font-semibold text-white placeholder-neutral-600 transition-all ${
                    errors.email ? 'border-red-500/50 focus:border-red-500' : 'border-neutral-800 focus:border-spotify-green'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="text-red-400 text-xs font-semibold mt-1.5 pl-1">
                  ⚠️ {errors.email}
                </p>
              )}
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-[10px] font-bold text-spotify-text-gray uppercase tracking-widest">Password</label>
              </div>
              <div className="relative">
                <Lock className="w-5 h-5 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2" />
                <input 
                  type="password" 
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`w-full pl-12 pr-4 py-3.5 bg-neutral-900 border rounded-2xl focus:outline-none focus:ring-4 focus:ring-spotify-green/10 font-semibold text-white placeholder-neutral-600 transition-all ${
                    errors.password ? 'border-red-500/50 focus:border-red-500' : 'border-neutral-800 focus:border-spotify-green'
                  }`}
                />
              </div>
              {errors.password && (
                <p className="text-red-400 text-xs font-semibold mt-1.5 pl-1">
                  ⚠️ {errors.password}
                </p>
              )}
            </div>

            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-spotify-green hover:bg-spotify-green-hover text-black font-extrabold rounded-2xl shadow-lg shadow-spotify-green/10 hover:shadow-spotify-green/20 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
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

          <div className="mt-8 text-center text-sm font-semibold text-spotify-text-gray">
            <p>
              Don't have an account?{' '}
              <Link to="/register" className="text-spotify-green font-bold hover:underline cursor-pointer">
                Create Free Account
              </Link>
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}
