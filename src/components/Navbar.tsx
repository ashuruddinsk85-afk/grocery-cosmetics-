import React, { useState } from 'react';
import { Search, ShoppingCart, Heart, User, Moon, Sun, Menu, X, Store, Settings, LogOut } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  cartCount: number;
  wishlistCount: number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: 'All' | 'Grocery' | 'Cosmetics';
  setSelectedCategory: (category: 'All' | 'Grocery' | 'Cosmetics') => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  user: any;
  logout: () => void;
  adminLoggedIn: boolean;
  logoutAdmin: () => void;
}

export default function Navbar({
  currentView,
  setCurrentView,
  cartCount,
  wishlistCount,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  darkMode,
  toggleDarkMode,
  user,
  logout,
  adminLoggedIn,
  logoutAdmin,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCategorySelect = (category: 'All' | 'Grocery' | 'Cosmetics') => {
    setSelectedCategory(category);
    setCurrentView('shop');
    setMobileMenuOpen(false);
  };

  const navigateTo = (view: string) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top Utility Bar */}
      <div className="bg-emerald-900 text-emerald-50 text-xs py-2 px-4 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              WhatsApp Order: +91 98765 43210
            </span>
            <span className="hidden md:inline">|</span>
            <span className="hidden md:inline">⚡ Fast Delivery to India & Beyond</span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigateTo('about')} 
              className="hover:text-emerald-300 transition-colors cursor-pointer"
            >
              About Us
            </button>
            <span>•</span>
            <button 
              onClick={() => navigateTo('faq')} 
              className="hover:text-emerald-300 transition-colors cursor-pointer"
            >
              FAQ
            </button>
            <span>•</span>
            <button 
              onClick={() => navigateTo('contact')} 
              className="hover:text-emerald-300 transition-colors cursor-pointer"
            >
              Contact
            </button>
          </div>
        </div>
      </div>

      {/* Main Glassmorphism Navbar */}
      <nav className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-b border-gray-100 dark:border-zinc-800 transition-colors py-3.5 px-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo */}
          <div 
            onClick={() => navigateTo('home')} 
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold text-xl shadow-md group-hover:bg-emerald-500 transition-colors shadow-emerald-500/20">
              A
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                Ashur <span className="text-emerald-600 dark:text-emerald-400 font-medium text-xs border border-emerald-600/30 dark:border-emerald-400/30 px-1.5 py-0.5 rounded-full bg-emerald-500/10">Store</span>
              </h1>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono tracking-wider uppercase leading-none">Grocery & Cosmetics</p>
            </div>
          </div>

          {/* Live Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400 dark:text-zinc-500">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (currentView !== 'shop') setCurrentView('shop');
              }}
              placeholder="Search 100+ premium groceries & cosmetics..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-zinc-50 dark:bg-zinc-800/50 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
            />
          </div>

          {/* Navigation Controls */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-medium">
            <button
              onClick={() => navigateTo('home')}
              className={`hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer ${
                currentView === 'home' ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-zinc-600 dark:text-zinc-300'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => handleCategorySelect('Grocery')}
              className={`hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer ${
                currentView === 'shop' && selectedCategory === 'Grocery'
                  ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                  : 'text-zinc-600 dark:text-zinc-300'
              }`}
            >
              Grocery Store
            </button>
            <button
              onClick={() => handleCategorySelect('Cosmetics')}
              className={`hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer ${
                currentView === 'shop' && selectedCategory === 'Cosmetics'
                  ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                  : 'text-zinc-600 dark:text-zinc-300'
              }`}
            >
              Cosmetics Boutique
            </button>
            <button
              onClick={() => {
                setSelectedCategory('All');
                navigateTo('shop');
              }}
              className={`hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer ${
                currentView === 'shop' && selectedCategory === 'All'
                  ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                  : 'text-zinc-600 dark:text-zinc-300'
              }`}
            >
              All Products
            </button>
          </div>

          {/* Actions: Theme, Wishlist, Cart, Dashboard */}
          <div className="flex items-center gap-1 sm:gap-2">
            
            {/* Search toggler for small screens */}
            <button
              onClick={() => {
                setSelectedCategory('All');
                navigateTo('shop');
              }}
              className="md:hidden p-2 text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg cursor-pointer"
              title="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-zinc-600" />}
            </button>

            {/* Wishlist Icon */}
            <button
              onClick={() => navigateTo('wishlist')}
              className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-colors relative cursor-pointer"
              title="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1.5 w-4 h-4 bg-rose-500 text-white font-semibold text-[9px] rounded-full flex items-center justify-center animate-bounce">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Icon */}
            <button
              onClick={() => navigateTo('cart')}
              className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-colors relative cursor-pointer"
              title="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1.5 w-4 h-4 bg-emerald-600 text-white font-semibold text-[9px] rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Admin shortcut if logged in */}
            {adminLoggedIn && (
              <button
                onClick={() => navigateTo('admin')}
                className="p-2 text-amber-600 dark:text-amber-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
                title="Admin Dashboard"
              >
                <Settings className="w-5 h-5" />
              </button>
            )}

            {/* User Dashboard icon */}
            <button
              onClick={() => navigateTo('dashboard')}
              className={`p-2 rounded-xl transition-colors flex items-center gap-1 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer ${
                user || adminLoggedIn ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-600 dark:text-zinc-300'
              }`}
              title={user ? `Hello, ${user.fullName}` : 'My Account'}
            >
              <User className="w-5 h-5" />
              {user && (
                <span className="hidden md:inline text-xs font-semibold max-w-[80px] truncate">
                  {user.fullName.split(' ')[0]}
                </span>
              )}
            </button>

            {/* Logout button if logged in */}
            {(user || adminLoggedIn) && (
              <button
                onClick={adminLoggedIn ? logoutAdmin : logout}
                className="p-2 text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            )}

            {/* Mobile Menu Toggler */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 lg:hidden text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-xl cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>
        </div>
      </nav>

      {/* Mobile Menu Slide Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute w-full bg-white dark:bg-zinc-900 border-b border-gray-100 dark:border-zinc-800 shadow-lg px-4 py-4 space-y-4 animate-in slide-in-from-top duration-200">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (currentView !== 'shop') setCurrentView('shop');
              }}
              placeholder="Search groceries & cosmetics..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-zinc-50 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-3 font-medium text-sm text-zinc-700 dark:text-zinc-300">
            <button
              onClick={() => navigateTo('home')}
              className={`text-left py-1.5 border-b border-zinc-100 dark:border-zinc-800 ${currentView === 'home' ? 'text-emerald-600' : ''}`}
            >
              Home Page
            </button>
            <button
              onClick={() => handleCategorySelect('Grocery')}
              className={`text-left py-1.5 border-b border-zinc-100 dark:border-zinc-800 ${currentView === 'shop' && selectedCategory === 'Grocery' ? 'text-emerald-600' : ''}`}
            >
              Grocery Store
            </button>
            <button
              onClick={() => handleCategorySelect('Cosmetics')}
              className={`text-left py-1.5 border-b border-zinc-100 dark:border-zinc-800 ${currentView === 'shop' && selectedCategory === 'Cosmetics' ? 'text-emerald-600' : ''}`}
            >
              Cosmetics Boutique
            </button>
            <button
              onClick={() => {
                setSelectedCategory('All');
                navigateTo('shop');
              }}
              className={`text-left py-1.5 border-b border-zinc-100 dark:border-zinc-800 ${currentView === 'shop' && selectedCategory === 'All' ? 'text-emerald-600' : ''}`}
            >
              All Products
            </button>
            <button
              onClick={() => navigateTo('dashboard')}
              className="text-left py-1.5 border-b border-zinc-100 dark:border-zinc-800"
            >
              User Dashboard
            </button>
            {adminLoggedIn ? (
              <button
                onClick={() => navigateTo('admin')}
                className="text-left py-1.5 text-amber-600 dark:text-amber-400"
              >
                Admin Panel ⚙️
              </button>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setCurrentView('dashboard');
                }}
                className="text-left py-1.5 text-zinc-500"
              >
                Admin Login
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
