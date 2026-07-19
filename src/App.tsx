import React, { useState, useEffect } from 'react';
import { 
  ALL_PRODUCTS, GROCERY_PRODUCTS, COSMETICS_PRODUCTS 
} from './data/products';
import { Product, CartItem, Order, User, PromoCode } from './types';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';
import ProductDetailsView from './components/ProductDetailsView';
import CheckoutView from './components/CheckoutView';
import UserDashboardView from './components/UserDashboardView';
import AdminDashboard from './components/AdminDashboard';
import { 
  Sparkles, Star, ArrowRight, ShoppingBag, Heart, Shield, MessageSquare, 
  MapPin, Phone, Mail, Clock, HelpCircle, AlertCircle, RefreshCw, Send, Gift, Check 
} from 'lucide-react';

export default function App() {
  // Navigation State
  const [currentView, setCurrentView] = useState<string>('home');
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Grocery' | 'Cosmetics'>('All');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Dark Mode State
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Global Lists States (saved in LocalStorage)
  const [products, setProducts] = useState<Product[]>(ALL_PRODUCTS);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([
    { code: 'ASHURGIFT', discountType: 'percentage', discountValue: 10, minOrderValue: 500, description: '10% OFF on orders above ₹500' },
    { code: 'GLOWING', discountType: 'percentage', discountValue: 15, minOrderValue: 1000, description: '15% OFF on orders above ₹1000' },
    { code: 'FREE600', discountType: 'fixed', discountValue: 50, minOrderValue: 600, description: 'Flat ₹50 OFF on orders above ₹600' },
    { code: 'WELCOME100', discountType: 'fixed', discountValue: 100, minOrderValue: 1500, description: 'Flat ₹100 OFF on orders above ₹1500' }
  ]);

  // Auth States
  const [user, setUser] = useState<User | null>(null);
  const [adminLoggedIn, setAdminLoggedIn] = useState<boolean>(false);
  const [contactSubmitted, setContactSubmitted] = useState<boolean>(false);

  // Shop Filter states
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState<number>(1200);
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<string>('popularity');

  // Flash Sale Timer state
  const [timeLeft, setTimeLeft] = useState({ hours: 5, minutes: 42, seconds: 12 });

  // Load from local storage
  useEffect(() => {
    // Theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    // User Session
    const savedUser = localStorage.getItem('user_session');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    // Cart
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }

    // Wishlist
    const savedWishlist = localStorage.getItem('wishlist');
    if (savedWishlist) {
      setWishlist(JSON.parse(savedWishlist));
    }

    // Orders History
    const savedOrders = localStorage.getItem('orders');
    if (savedOrders) {
      setOrders(JSON.parse(savedOrders));
    }

    // Products Edits
    const savedProducts = localStorage.getItem('products');
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    }

    // Coupons
    const savedPromoCodes = localStorage.getItem('promo_codes');
    if (savedPromoCodes) {
      setPromoCodes(JSON.parse(savedPromoCodes));
    }

    // Admin Session
    const savedAdmin = localStorage.getItem('admin_session');
    if (savedAdmin === 'true') {
      setAdminLoggedIn(true);
    }
  }, []);

  // Save to local storage triggers
  const saveCartToStorage = (items: CartItem[]) => {
    localStorage.setItem('cart', JSON.stringify(items));
  };

  const saveWishlistToStorage = (items: Product[]) => {
    localStorage.setItem('wishlist', JSON.stringify(items));
  };

  const saveOrdersToStorage = (items: Order[]) => {
    localStorage.setItem('orders', JSON.stringify(items));
  };

  // Timer logic for flash sale
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          return { hours: 8, minutes: 0, seconds: 0 }; // Restart timer
        }
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Toggle Dark Mode
  const toggleDarkMode = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  // User Authentication wrappers
  const loginUser = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('user_session', JSON.stringify(loggedInUser));
  };

  const registerUser = (registeredUser: User) => {
    setUser(registeredUser);
    localStorage.setItem('user_session', JSON.stringify(registeredUser));
  };

  const updateUserProfile = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('user_session', JSON.stringify(updatedUser));
  };

  const logoutUser = () => {
    setUser(null);
    localStorage.removeItem('user_session');
  };

  const loginAdminStatus = (status: boolean) => {
    setAdminLoggedIn(status);
    localStorage.setItem('admin_session', status ? 'true' : 'false');
  };

  const logoutAdmin = () => {
    setAdminLoggedIn(false);
    localStorage.removeItem('admin_session');
  };

  // Cart operations
  const handleAddToCart = (product: Product, quantity: number) => {
    const existingIdx = cartItems.findIndex(item => item.product.id === product.id);
    let updated: CartItem[] = [];

    if (existingIdx > -1) {
      updated = [...cartItems];
      updated[existingIdx].quantity += quantity;
    } else {
      updated = [...cartItems, { product, quantity }];
    }

    setCartItems(updated);
    saveCartToStorage(updated);
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    const updated = cartItems.map(item => 
      item.product.id === productId ? { ...item, quantity } : item
    );
    setCartItems(updated);
    saveCartToStorage(updated);
  };

  const handleRemoveCartItem = (productId: string) => {
    const updated = cartItems.filter(item => item.product.id !== productId);
    setCartItems(updated);
    saveCartToStorage(updated);
  };

  const handleClearCart = () => {
    setCartItems([]);
    saveCartToStorage([]);
  };

  const handleBuyNow = (product: Product, quantity: number) => {
    handleAddToCart(product, quantity);
    setCurrentView('cart');
  };

  // Wishlist Toggler
  const handleToggleWishlist = (product: Product) => {
    const exists = wishlist.some(item => item.id === product.id);
    let updated: Product[] = [];

    if (exists) {
      updated = wishlist.filter(item => item.id !== product.id);
    } else {
      updated = [...wishlist, product];
    }

    setWishlist(updated);
    saveWishlistToStorage(updated);
  };

  // Order submission
  const handleAddOrder = (newOrder: Order) => {
    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    saveOrdersToStorage(updatedOrders);
  };

  // Filter Catalog Items
  const getFilteredProducts = () => {
    let list = [...products];

    // Category Filter
    if (selectedCategory !== 'All') {
      list = list.filter(p => p.category === selectedCategory);
    }

    // Subcategory Filter
    if (selectedSubcategory) {
      list = list.filter(p => p.subcategory === selectedSubcategory);
    }

    // Live Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.brand.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }

    // Brand filter
    if (selectedBrand) {
      list = list.filter(p => p.brand === selectedBrand);
    }

    // Rating filter
    if (ratingFilter) {
      list = list.filter(p => p.rating >= ratingFilter);
    }

    // Price slider filter
    list = list.filter(p => (p.discountPrice || p.price) <= priceRange);

    // Sort operations
    if (sortBy === 'priceAsc') {
      list.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
    } else if (sortBy === 'priceDesc') {
      list.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
    } else if (sortBy === 'newest') {
      list.sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
    } else {
      // default: popularity (rating count)
      list.sort((a, b) => b.reviewsCount - a.reviewsCount);
    }

    return list;
  };

  const allBrands = Array.from(new Set(products.map(p => p.brand)));

  const grocerySubcategories = Array.from(new Set(GROCERY_PRODUCTS.map(p => p.subcategory)));
  const cosmeticsSubcategories = Array.from(new Set(COSMETICS_PRODUCTS.map(p => p.subcategory)));

  // View Details
  const handleViewProductDetails = (product: Product) => {
    setSelectedProduct(product);
    setCurrentView('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 transition-colors duration-300">
      
      {/* Dynamic Navbar */}
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
        wishlistCount={wishlist.length}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        user={user}
        logout={logoutUser}
        adminLoggedIn={adminLoggedIn}
        logoutAdmin={logoutAdmin}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        
        {/* VIEW: HOME PAGE */}
        {currentView === 'home' && (
          <div className="space-y-16 pb-20 animate-in fade-in duration-200">
            
            {/* Hero Carousel banner */}
            <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-950 to-zinc-950 text-white py-20 px-6 sm:px-12 md:py-28">
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>
              
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
                <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                  <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full inline-block">
                    ★ Ashur Premium Mega Sale
                  </span>
                  
                  <h2 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-normal tracking-tight leading-none">
                    Fresh Organic <span className="text-emerald-400 font-serif italic">Groceries</span> & Luxury <span className="text-emerald-300 font-serif italic">Cosmetics</span>
                  </h2>
                  
                  <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-lg mx-auto lg:mx-0">
                    Get over 100+ pristine kitchen staples and exquisite beauty care elements instantly delivered to your doorstep. Order seamlessly via WhatsApp!
                  </p>

                  {/* Call to Action buttons */}
                  <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 pt-2">
                    <button
                      onClick={() => {
                        setSelectedCategory('Grocery');
                        setCurrentView('shop');
                      }}
                      className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer hover:-translate-y-0.5"
                    >
                      Browse Groceries <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedCategory('Cosmetics');
                        setCurrentView('shop');
                      }}
                      className="px-8 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-extrabold text-sm rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Cosmetics Boutique
                    </button>
                  </div>
                </div>

                {/* Hero visual promo card */}
                <div className="lg:col-span-5 hidden lg:block relative">
                  <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
                    <img
                      src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400"
                      alt="Organic Basket"
                      className="w-full h-48 object-cover rounded-2xl shadow-inner"
                    />
                    <div className="flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-emerald-300">Weekly Special Combo</p>
                        <p className="text-zinc-400">Organic Basmati + Cold Pressed Oils</p>
                      </div>
                      <span className="text-lg font-black text-emerald-400">₹399 Only</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Flash Sale Banner section with counter */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="bg-rose-500/5 dark:bg-rose-950/10 border border-rose-500/20 dark:border-rose-900/30 rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row justify-between items-center gap-6">
                <div className="space-y-1.5 text-center lg:text-left">
                  <span className="bg-rose-500 text-white font-extrabold text-[10px] uppercase tracking-wider px-3 py-1 rounded-full inline-block">
                    Limited Time Offer
                  </span>
                  <h3 className="text-2xl font-black text-zinc-900 dark:text-zinc-50">Flash Sale Bonanza!</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Enjoy spectacular discount cuts of up to 30% across select items.</p>
                </div>

                {/* Countdown Timer */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-zinc-400 uppercase mr-1">Offer Ends In:</span>
                  <div className="flex gap-2">
                    {['hours', 'minutes', 'seconds'].map((unit) => (
                      <div key={unit} className="bg-zinc-900 text-white p-3 rounded-2xl shadow-md min-w-[55px] text-center">
                        <span className="font-mono font-black text-lg block leading-none">
                          {unit === 'hours' ? timeLeft.hours : unit === 'minutes' ? timeLeft.minutes : timeLeft.seconds}
                        </span>
                        <span className="text-[9px] uppercase tracking-wider text-zinc-400 block mt-1">{unit.slice(0, 3)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Trigger */}
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setSortBy('newest');
                    setCurrentView('shop');
                  }}
                  className="px-6 py-3 bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm rounded-xl shadow-lg transition-all cursor-pointer shrink-0"
                >
                  Explore Flash Sales
                </button>
              </div>
            </section>

            {/* Categories Explorer section */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="text-center space-y-2 mb-10">
                <h2 className="text-2xl sm:text-3xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">Explore Curated Categories</h2>
                <p className="text-xs text-zinc-500">Pristine handpicked collections sorted for easy household access</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                
                {/* Grocery category tile */}
                <div 
                  onClick={() => {
                    setSelectedCategory('Grocery');
                    setSelectedSubcategory(null);
                    setCurrentView('shop');
                  }}
                  className="group relative h-80 rounded-3xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-zinc-150 dark:border-zinc-800"
                >
                  <img
                    src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600"
                    alt="Groceries"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent flex flex-col justify-end p-8 space-y-2">
                    <span className="text-[10px] font-bold font-mono text-emerald-400 uppercase tracking-widest">Natural Staples</span>
                    <h3 className="text-2xl font-black text-white">Daily Fresh Groceries</h3>
                    <p className="text-xs text-zinc-300 max-w-sm">From Aged Basmati Rice and high fiber atta flour to organic dals, spices, and cooking oils.</p>
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 pt-1">
                      Enter Grocery Store <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>

                {/* Cosmetics category tile */}
                <div 
                  onClick={() => {
                    setSelectedCategory('Cosmetics');
                    setSelectedSubcategory(null);
                    setCurrentView('shop');
                  }}
                  className="group relative h-80 rounded-3xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-zinc-150 dark:border-zinc-800"
                >
                  <img
                    src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=600"
                    alt="Cosmetics"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent flex flex-col justify-end p-8 space-y-2">
                    <span className="text-[10px] font-bold font-mono text-emerald-400 uppercase tracking-widest">Self Care Elements</span>
                    <h3 className="text-2xl font-black text-white">Luxury Personal Cosmetics</h3>
                    <p className="text-xs text-zinc-300 max-w-sm">Exquisite herbal face washes, luxurious body lotions, matte lipsticks, and nourishing beard oils.</p>
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 pt-1">
                      Explore Cosmetics Boutique <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>

              </div>
            </section>

            {/* Featured Best Sellers Section */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
                <div className="space-y-1">
                  <h2 className="text-2xl sm:text-3xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-emerald-600" /> Featured Best Sellers
                  </h2>
                  <p className="text-xs text-zinc-500">The most popular essentials loved by our local community</p>
                </div>
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setSortBy('popularity');
                    setCurrentView('shop');
                  }}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-500 flex items-center gap-1.5 cursor-pointer"
                >
                  View All Products <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Grid of 4 best sellers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products
                  .filter(p => p.isBestSeller)
                  .slice(0, 4)
                  .map(prod => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      onAddToCart={handleAddToCart}
                      onBuyNow={handleBuyNow}
                      onToggleWishlist={handleToggleWishlist}
                      isWishlisted={wishlist.some(item => item.id === prod.id)}
                      onViewDetails={handleViewProductDetails}
                    />
                  ))}
              </div>
            </section>

            {/* Middle Promo Banner */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row justify-between items-center gap-8 shadow-lg shadow-emerald-800/10">
                <div className="space-y-2 text-center md:text-left">
                  <h3 className="text-2xl sm:text-3xl font-extrabold">Save Big on First Order!</h3>
                  <p className="text-zinc-200 text-xs sm:text-sm">Apply the code <strong className="bg-emerald-700 px-2 py-0.5 rounded font-mono">ASHURGIFT</strong> at checkout to unlock a flat 10% discount on basket subtotals.</p>
                </div>
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setCurrentView('shop');
                  }}
                  className="px-6 py-3 bg-white text-emerald-800 font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer hover:bg-emerald-50 shrink-0"
                >
                  Apply & Shop Now
                </button>
              </div>
            </section>

            {/* Testimonials Review section */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="text-center space-y-2 mb-12">
                <h2 className="text-2xl sm:text-3xl font-serif font-medium tracking-tight text-zinc-900 dark:text-zinc-50">Words from Our Customers</h2>
                <p className="text-xs text-zinc-500">Honest feedback logs from our trusted daily shoppers</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-300 text-xs leading-relaxed italic">
                    "Ordering groceries from Ashur Store has been completely seamless. The Basmati rice is pure premium, and the WhatsApp checkout worked flawlessly. Sent the text, got confirmed in 5 mins!"
                  </p>
                  <div>
                    <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">Kiran Deshmukh</h4>
                    <p className="text-[10px] text-zinc-400 font-mono">Verified Shopper • Delhi</p>
                  </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-300 text-xs leading-relaxed italic">
                    "I always buy my face cleansers and Maybelline foundations here. Sourced 100% genuine and fast-shipped. Their customer service on WhatsApp is so polite and responsive!"
                  </p>
                  <div>
                    <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">Pooja Krishnan</h4>
                    <p className="text-[10px] text-zinc-400 font-mono">Premium Member • Bangalore</p>
                  </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-300 text-xs leading-relaxed italic">
                    "Excellent and super quick delivery. Atta was clean, spices aromatic. Highly recommended for daily organic pantry supplies and baby foods."
                  </p>
                  <div>
                    <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">Amit Sharma</h4>
                    <p className="text-[10px] text-zinc-400 font-mono">Family Household • Mumbai</p>
                  </div>
                </div>

              </div>
            </section>

          </div>
        )}

        {/* VIEW: CATALOGUE / SHOP VIEW */}
        {currentView === 'shop' && (
          <div className="max-w-7xl mx-auto px-4 py-8 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Sidebar Filters (Column 3) */}
              <div className="lg:col-span-3 space-y-6">
                
                {/* Category Selection */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-3">
                  <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-100 uppercase tracking-wide">Category</h3>
                  <div className="flex flex-col gap-2">
                    {['All', 'Grocery', 'Cosmetics'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => {
                          setSelectedCategory(cat as any);
                          setSelectedSubcategory(null);
                        }}
                        className={`text-left text-xs py-2 px-3 rounded-xl font-semibold transition-all cursor-pointer ${
                          selectedCategory === cat
                            ? 'bg-emerald-600 text-white shadow-md'
                            : 'bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
                        }`}
                      >
                        {cat === 'All' ? 'All Collections' : cat === 'Grocery' ? 'Premium Groceries' : 'Cosmetics Boutique'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Subcategories (Dynamic based on main category) */}
                {(selectedCategory === 'Grocery' || selectedCategory === 'All') && (
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-3">
                    <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-100 uppercase tracking-wide">Grocery Subcategory</h3>
                    <div className="flex flex-wrap gap-1.5 max-h-[220px] overflow-y-auto pr-1">
                      <button
                        onClick={() => setSelectedSubcategory(null)}
                        className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                          selectedSubcategory === null
                            ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 text-emerald-600'
                            : 'border-zinc-200 dark:border-zinc-850 text-zinc-500 dark:text-zinc-400 hover:border-emerald-500'
                        }`}
                      >
                        All Groceries
                      </button>
                      {grocerySubcategories.map(sub => (
                        <button
                          key={sub}
                          onClick={() => setSelectedSubcategory(sub)}
                          className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                            selectedSubcategory === sub
                              ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 text-emerald-600 font-bold'
                              : 'border-zinc-200 dark:border-zinc-850 text-zinc-500 dark:text-zinc-400 hover:border-emerald-500'
                          }`}
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {(selectedCategory === 'Cosmetics' || selectedCategory === 'All') && (
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-3">
                    <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-100 uppercase tracking-wide">Cosmetics Subcategory</h3>
                    <div className="flex flex-wrap gap-1.5 max-h-[220px] overflow-y-auto pr-1">
                      <button
                        onClick={() => setSelectedSubcategory(null)}
                        className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                          selectedSubcategory === null
                            ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 text-emerald-600'
                            : 'border-zinc-200 dark:border-zinc-850 text-zinc-500 dark:text-zinc-400 hover:border-emerald-500'
                        }`}
                      >
                        All Cosmetics
                      </button>
                      {cosmeticsSubcategories.map(sub => (
                        <button
                          key={sub}
                          onClick={() => setSelectedSubcategory(sub)}
                          className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                            selectedSubcategory === sub
                              ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 text-emerald-600 font-bold'
                              : 'border-zinc-200 dark:border-zinc-850 text-zinc-500 dark:text-zinc-400 hover:border-emerald-500'
                          }`}
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Brand Selection list */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-3">
                  <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-100 uppercase tracking-wide">Brand Partner</h3>
                  <div className="flex flex-wrap gap-1.5 max-h-[200px] overflow-y-auto pr-1">
                    <button
                      onClick={() => setSelectedBrand(null)}
                      className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                        selectedBrand === null
                          ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 text-emerald-600'
                          : 'border-zinc-200 dark:border-zinc-850 text-zinc-500 dark:text-zinc-400 hover:border-emerald-500'
                      }`}
                    >
                      All Brands
                    </button>
                    {allBrands.map(brand => (
                      <button
                        key={brand}
                        onClick={() => setSelectedBrand(brand)}
                        className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                          selectedBrand === brand
                            ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 text-emerald-600 font-bold'
                            : 'border-zinc-200 dark:border-zinc-850 text-zinc-500 dark:text-zinc-400 hover:border-emerald-500'
                        }`}
                      >
                        {brand}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Slider filter */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-3">
                  <div className="flex justify-between text-xs text-zinc-500 font-bold uppercase tracking-wide">
                    <span>Max Price</span>
                    <span className="text-emerald-600 dark:text-emerald-400">₹{priceRange}</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="1200"
                    step="10"
                    value={priceRange}
                    onChange={(e) => setPriceRange(Number(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-400 font-mono">
                    <span>₹20</span>
                    <span>₹1200</span>
                  </div>
                </div>

                {/* Minimum Star ratings */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-3">
                  <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-100 uppercase tracking-wide">Minimum Rating</h3>
                  <div className="flex flex-col gap-1.5">
                    {[
                      { val: null, label: 'All Ratings' },
                      { val: 4.7, label: '4.7 ★ & above' },
                      { val: 4.5, label: '4.5 ★ & above' },
                      { val: 4.3, label: '4.3 ★ & above' },
                    ].map((rate) => (
                      <button
                        key={rate.label}
                        onClick={() => setRatingFilter(rate.val)}
                        className={`text-left text-xs py-2 px-3 rounded-xl transition-all flex items-center justify-between cursor-pointer ${
                          ratingFilter === rate.val
                            ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 font-bold border border-emerald-500/20'
                            : 'bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800/40 text-zinc-600 dark:text-zinc-300'
                        }`}
                      >
                        <span>{rate.label}</span>
                        {rate.val && <Star className="w-3 h-3 fill-current text-amber-500" />}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Products Catalog Display (Column 9) */}
              <div className="lg:col-span-9 space-y-6">
                
                {/* Search query header & sorting selector */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-5 shadow-sm">
                  <div>
                    <span className="text-xs text-zinc-400 font-bold uppercase tracking-wider font-mono">Store Catalogue</span>
                    <h2 className="text-lg font-bold text-zinc-800 dark:text-zinc-100">
                      {selectedCategory === 'All' ? 'All collections' : selectedCategory === 'Grocery' ? 'Premium Groceries' : 'Luxury Cosmetics'}
                      {selectedSubcategory && ` › ${selectedSubcategory}`}
                    </h2>
                    <p className="text-xs text-zinc-500 mt-1">Found {getFilteredProducts().length} items matching criteria</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500 font-bold uppercase tracking-wide">Sort By:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-250 dark:border-zinc-700 text-zinc-700 dark:text-zinc-350 p-2 rounded-xl focus:outline-none"
                    >
                      <option value="popularity">Popularity (Rating count)</option>
                      <option value="priceAsc">Price: Low to High</option>
                      <option value="priceDesc">Price: High to Low</option>
                      <option value="newest">New Arrivals</option>
                    </select>
                  </div>
                </div>

                {/* Catalog Grid */}
                {getFilteredProducts().length === 0 ? (
                  <div className="text-center py-20 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl space-y-3">
                    <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
                    <h3 className="font-bold text-lg">No products found</h3>
                    <p className="text-xs text-zinc-500 max-w-sm mx-auto">Try loosening your search query or price sliders to find matching premium stocks.</p>
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedBrand(null);
                        setSelectedSubcategory(null);
                        setPriceRange(1200);
                        setRatingFilter(null);
                      }}
                      className="text-xs font-bold bg-emerald-600 text-white px-4 py-2 rounded-xl"
                    >
                      Reset All Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {getFilteredProducts().map(prod => (
                      <ProductCard
                        key={prod.id}
                        product={prod}
                        onAddToCart={handleAddToCart}
                        onBuyNow={handleBuyNow}
                        onToggleWishlist={handleToggleWishlist}
                        isWishlisted={wishlist.some(item => item.id === prod.id)}
                        onViewDetails={handleViewProductDetails}
                      />
                    ))}
                  </div>
                )}

              </div>

            </div>
          </div>
        )}

        {/* VIEW: PRODUCT DETAILS PAGE */}
        {currentView === 'details' && selectedProduct && (
          <ProductDetailsView
            product={selectedProduct}
            allProducts={products}
            onBack={() => setCurrentView('shop')}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onToggleWishlist={handleToggleWishlist}
            isWishlisted={wishlist.some(item => item.id === selectedProduct.id)}
            onViewProduct={handleViewProductDetails}
          />
        )}

        {/* VIEW: SHOPPING BASKET & CHECKOUT */}
        {currentView === 'cart' && (
          <CheckoutView
            cartItems={cartItems}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onClearCart={handleClearCart}
            user={user}
            onAddOrder={handleAddOrder}
            setCurrentView={setCurrentView}
          />
        )}

        {/* VIEW: WISHLIST VIEW */}
        {currentView === 'wishlist' && (
          <div className="max-w-7xl mx-auto px-4 py-8 animate-in fade-in duration-200">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 mb-8 flex items-center gap-2.5">
              <Heart className="w-8 h-8 text-rose-500 fill-rose-500" /> Saved Wishlist
            </h1>

            {wishlist.length === 0 ? (
              <div className="text-center py-20 max-w-sm mx-auto space-y-3">
                <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950/20 text-rose-500 flex items-center justify-center mx-auto">
                  <Heart className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg text-zinc-800 dark:text-zinc-200">Your wishlist is empty</h3>
                <p className="text-xs text-zinc-500">Tap the heart badge on any grocery or beauty product to save it here for later!</p>
                <button onClick={() => setCurrentView('shop')} className="px-5 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl cursor-pointer">
                  Shop Store
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {wishlist.map(prod => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                    onToggleWishlist={handleToggleWishlist}
                    isWishlisted={true}
                    onViewDetails={handleViewProductDetails}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW: USER PROFILE / DASHBOARD */}
        {currentView === 'dashboard' && (
          <UserDashboardView
            user={user}
            onLogin={loginUser}
            onRegister={registerUser}
            onUpdateUser={updateUserProfile}
            orders={orders}
          />
        )}

        {/* VIEW: EXECUTIVE ADMIN DASHBOARD */}
        {currentView === 'admin' && (
          <AdminDashboard
            products={products}
            setProducts={setProducts}
            orders={orders}
            setOrders={setOrders}
            promoCodes={promoCodes}
            setPromoCodes={setPromoCodes}
            adminLoggedIn={adminLoggedIn}
            setAdminLoggedIn={loginAdminStatus}
          />
        )}

        {/* VIEW: ABOUT US */}
        {currentView === 'about' && (
          <div className="max-w-4xl mx-auto px-4 py-12 space-y-8 animate-in fade-in duration-200">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">About Ashur Store</h1>
              <p className="text-xs text-zinc-500 font-mono uppercase tracking-wider">Establishing trust and hygiene since 2012</p>
            </div>
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              <p>
                Welcome to <strong>Ashur Grocery & Cosmetics</strong>, India's premier integrated store for daily food staples and organic beauty luxury. We started with a humble brick-and-mortar store in South Extension, New Delhi, and have since expanded to serve thousands of families across the nation with 100% genuine products.
              </p>
              <p>
                Our philosophy centers around **"Architectural Honesty"** and direct customer communication. By selecting only verified brands (like Aashirvaad, Tata, Britannia, Maybelline, and L'Oreal) and utilizing a custom WhatsApp dispatch network, we eliminate intermediate warehouse fees and deliver direct wholesale pricing savings straight to your basket.
              </p>
              <div className="p-4 bg-emerald-500/10 rounded-2xl flex items-start gap-3">
                <Shield className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
                  Every product that enters our dispatch center undergoes triple-cleansing cycles (for grains) and airtight temperature checks (for skin creams) to guarantee absolute safety and long expiry limits.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: FREQUENTLY ASKED FAQS */}
        {currentView === 'faq' && (
          <div className="max-w-3xl mx-auto px-4 py-12 space-y-8 animate-in fade-in duration-200">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">Frequently Asked Questions</h1>
              <p className="text-xs text-zinc-500 font-mono">Quick guide log answers for clean shopping</p>
            </div>
            
            <div className="space-y-4">
              {[
                { q: "How do I place an order via WhatsApp?", a: "Once you have assembled your organic staples or beauty items in the basket, go to the Checkout page and fill in your delivery details. When you click 'Place Order', our system automatically compiles your invoice receipt and opens WhatsApp with the message ready to send. Just tap send to dispatch!" },
                { q: "What are the shipping delivery fees?", a: "To keep our family households smiling, delivery is completely FREE for all orders above ₹499! For smaller orders below ₹499, we charge a flat ₹40 delivery partner charge to cover fuel cost." },
                { q: "How is payment processed?", a: "We do not request online credit cards or bank gateways to keep you completely safe from internet fraud. Payment is collected via Cash on Delivery (COD) or UPI scan upon arrival." },
                { q: "Are the cosmetics genuine brand articles?", a: "Yes, 100%. We source our cosmetics directly from authorized brand houses (such as Maybelline New York, Ponds, Nivea, and L'Oreal Paris). All cosmetics come with authentic bar-coded hologram boxes and clear ingredient disclosures." },
              ].map((faq, idx) => (
                <div key={idx} className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
                  <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-100 flex items-start gap-2">
                    <HelpCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    {faq.q}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 pl-6 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW: CONTACT & DETAILS */}
        {currentView === 'contact' && (
          <div className="max-w-5xl mx-auto px-4 py-12 space-y-8 animate-in fade-in duration-200">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">Contact & Support</h1>
              <p className="text-xs text-zinc-500 font-mono">Talk to our friendly staff instantly</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              {/* Contact info cards */}
              <div className="md:col-span-5 space-y-4">
                <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4 text-sm text-zinc-600 dark:text-zinc-300">
                  <h3 className="font-bold text-base text-zinc-850 dark:text-zinc-50">Connect Instantly</h3>
                  
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-zinc-800 dark:text-zinc-100">HQ Office Location</p>
                      <p className="text-xs">45, Green Park, South Extension, New Delhi - 110016, India</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-zinc-800 dark:text-zinc-100">Phone Hotline</p>
                      <p className="text-xs">+91 98765 43210 / +91 87654 32109</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-zinc-800 dark:text-zinc-100">Email Enquiries</p>
                      <p className="text-xs">support@ashurgrocery.com</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-zinc-800 dark:text-zinc-100">Working Hours</p>
                      <p className="text-xs">Mon - Sun: 8:00 AM - 10:00 PM IST</p>
                    </div>
                  </div>

                </div>
              </div>

              {/* Quick feedback message form */}
              <div className="md:col-span-7">
                {contactSubmitted ? (
                  <div className="bg-emerald-50 dark:bg-emerald-950/25 border border-emerald-100 dark:border-emerald-900/30 rounded-3xl p-8 text-center space-y-4 shadow-sm animate-in fade-in duration-300">
                    <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/40 rounded-full flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400 shadow-sm">
                      <Check className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <h3 className="font-serif font-medium text-xl text-zinc-900 dark:text-zinc-50">Support Message Dispatched!</h3>
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
                      Thank you for contacting Ashur premium support! Our local support officer has received your details and will reach back via phone/email shortly within 2 hours.
                    </p>
                    <button
                      type="button"
                      onClick={() => setContactSubmitted(false)}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all"
                    >
                      Submit Another Query
                    </button>
                  </div>
                ) : (
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      setContactSubmitted(true);
                      e.currentTarget.reset();
                    }}
                    className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-4"
                  >
                    <h3 className="font-bold text-base text-zinc-800 dark:text-zinc-100">Submit a Support Ticket</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">Your Name</label>
                        <input type="text" required placeholder="Full Name" className="w-full p-2 text-sm border border-zinc-200 dark:border-zinc-800 rounded-lg bg-zinc-50 dark:bg-zinc-800/40" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">Phone Number</label>
                        <input type="tel" required placeholder="10-digit number" className="w-full p-2 text-sm border border-zinc-200 dark:border-zinc-800 rounded-lg bg-zinc-50 dark:bg-zinc-800/40" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">Email</label>
                      <input type="email" required placeholder="name@example.com" className="w-full p-2 text-sm border border-zinc-200 dark:border-zinc-800 rounded-lg bg-zinc-50 dark:bg-zinc-800/40" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">Message Enquiry</label>
                      <textarea required rows={4} placeholder="Describe your question or bulk order request..." className="w-full p-2 text-sm border border-zinc-200 dark:border-zinc-800 rounded-lg resize-none bg-zinc-50 dark:bg-zinc-800/40" />
                    </div>
                    <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer">
                      <Send className="w-3.5 h-3.5" /> Dispatch Support Message
                    </button>
                  </form>
                )}
              </div>

            </div>
          </div>
        )}

        {/* VIEW: PRIVACY POLICY */}
        {currentView === 'privacy' && (
          <div className="max-w-3xl mx-auto px-4 py-12 space-y-8 animate-in fade-in duration-200">
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 text-center">Privacy Policy</h1>
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-4 text-xs sm:text-sm text-zinc-600 dark:text-zinc-450 leading-relaxed">
              <p>At Ashur Grocery & Cosmetics, accessible from Ashur Store, one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by Ashur Store and how we use it.</p>
              <h3 className="font-bold text-zinc-800 dark:text-zinc-100">Personal Data Consent</h3>
              <p>We do not store your private bank credentials or credit cards. Any personal address data entered during checkout or registration remains stored exclusively inside your local browser cache (via LocalStorage) for ease of ordering and is never sold to or shared with third-party tracking companies.</p>
              <h3 className="font-bold text-zinc-800 dark:text-zinc-100">WhatsApp Dispatch Privacy</h3>
              <p>When you place an order, your invoice data is compiled and dispatched straight into the official WhatsApp messenger. This is covered under WhatsApp's end-to-end encryption protocols.</p>
            </div>
          </div>
        )}

        {/* VIEW: TERMS & CONDITIONS */}
        {currentView === 'terms' && (
          <div className="max-w-3xl mx-auto px-4 py-12 space-y-8 animate-in fade-in duration-200">
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 text-center">Terms & Conditions</h1>
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-4 text-xs sm:text-sm text-zinc-600 dark:text-zinc-450 leading-relaxed">
              <p>Welcome to Ashur Store! These terms and conditions outline the rules and regulations for the use of Ashur Grocery & Cosmetics' Website.</p>
              <h3 className="font-bold text-zinc-800 dark:text-zinc-100">Ordering and Delivery Checks</h3>
              <p>By placing an order via our WhatsApp system, you agree to make full cash or UPI payments to our delivery courier upon receipt of physical goods. We reserve the right to cancel orders if recipient details appear invalid or unreachable via phone calls.</p>
              <h3 className="font-bold text-zinc-800 dark:text-zinc-100">Return and Expiry Guarantees</h3>
              <p>All items undergo thorough hygiene and expiry checks. For any legitimate complaints regarding food grains or cosmetic damages, please contact our support manager on WhatsApp within 7 days of delivery to request replacements.</p>
            </div>
          </div>
        )}

      </main>

      {/* Footer component */}
      <Footer setCurrentView={setCurrentView} setSelectedCategory={setSelectedCategory} />

    </div>
  );
}
