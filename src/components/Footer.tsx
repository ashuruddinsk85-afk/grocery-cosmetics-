import React, { useState } from 'react';
import { Store, Phone, Mail, MapPin, Heart, Shield, CheckCircle, Truck } from 'lucide-react';

interface FooterProps {
  setCurrentView: (view: string) => void;
  setSelectedCategory: (category: 'All' | 'Grocery' | 'Cosmetics') => void;
}

export default function Footer({ setCurrentView, setSelectedCategory }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  const handleCategorySelect = (category: 'All' | 'Grocery' | 'Cosmetics') => {
    setSelectedCategory(category);
    setCurrentView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: string) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-zinc-950 text-zinc-300 transition-colors border-t border-zinc-800">
      
      {/* Dynamic Trust Badges Area */}
      <div className="bg-zinc-900 border-b border-zinc-850 py-10 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-zinc-100 font-semibold text-sm">Super Express Delivery</h4>
              <p className="text-zinc-400 text-xs mt-1">Free delivery on orders over ₹499. Dispatched in 2 hours.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-zinc-100 font-semibold text-sm">100% Organic & Genuine</h4>
              <p className="text-zinc-400 text-xs mt-1">Sourced directly from certified brand houses and fresh farms.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-zinc-100 font-semibold text-sm">24/7 Support via WhatsApp</h4>
              <p className="text-zinc-400 text-xs mt-1">Instantly communicate with our helpful staff at any time.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-zinc-100 font-semibold text-sm">Safe & Certified Stocks</h4>
              <p className="text-zinc-400 text-xs mt-1">All grocery & cosmetic items undergo strict quality checks.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Info */}
      <div className="max-w-7xl mx-auto py-16 px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
        
        {/* Company Pitch */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold text-xl">
              A
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">Ashur Grocery & Cosmetics</h3>
              <p className="text-[10px] text-zinc-400 font-mono tracking-wider uppercase leading-none">Your Trusted Daily Partner</p>
            </div>
          </div>
          <p className="text-zinc-400 text-sm leading-relaxed max-w-sm">
            India's ultimate premium hub for pristine grocery staples and high-end personal cosmetics. Enjoy instant order placements via WhatsApp, robust local pricing adjustments, and soft organic support.
          </p>
          
          {/* Social / Certs */}
          <div className="text-xs text-zinc-500 font-mono pt-2">
            <span>FSSAI License No. 12826045000129</span>
          </div>
        </div>

        {/* Categories Links */}
        <div>
          <h4 className="text-zinc-100 font-bold text-sm tracking-wider uppercase mb-5">Shop Categories</h4>
          <ul className="space-y-3.5 text-sm text-zinc-400">
            <li>
              <button onClick={() => handleCategorySelect('Grocery')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                Premium Groceries
              </button>
            </li>
            <li>
              <button onClick={() => handleCategorySelect('Cosmetics')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                Luxury Cosmetics
              </button>
            </li>
            <li>
              <button onClick={() => handleCategorySelect('All')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                All Collections
              </button>
            </li>
            <li>
              <button onClick={() => handleNavigate('home')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                Promo Sale Items
              </button>
            </li>
          </ul>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-zinc-100 font-bold text-sm tracking-wider uppercase mb-5">Information</h4>
          <ul className="space-y-3.5 text-sm text-zinc-400">
            <li>
              <button onClick={() => handleNavigate('about')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                About Our Brand
              </button>
            </li>
            <li>
              <button onClick={() => handleNavigate('contact')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                Contact & Support
              </button>
            </li>
            <li>
              <button onClick={() => handleNavigate('faq')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                Frequently Asked FAQs
              </button>
            </li>
            <li>
              <button onClick={() => handleNavigate('privacy')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                Privacy Policy
              </button>
            </li>
            <li>
              <button onClick={() => handleNavigate('terms')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                Terms & Conditions
              </button>
            </li>
          </ul>
        </div>

        {/* Contact Info Card */}
        <div>
          <h4 className="text-zinc-100 font-bold text-sm tracking-wider uppercase mb-5">Our Headquarters</h4>
          <ul className="space-y-4 text-sm text-zinc-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                45, Green Park, South Extension, New Delhi - 110016, India
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-5 h-5 text-emerald-500 shrink-0" />
              <span>+91 98765 43210</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-5 h-5 text-emerald-500 shrink-0" />
              <span className="truncate">support@ashurgrocery.com</span>
            </li>
          </ul>
          
          {/* Newsletter inside footer */}
          <div className="mt-6">
            <h5 className="text-xs font-semibold text-zinc-300 uppercase mb-2">Subscribe to newsletter</h5>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                placeholder="Your email..."
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-zinc-900 border border-zinc-800 text-xs px-3 py-1.5 rounded-lg text-white focus:outline-none focus:border-emerald-500 flex-1 min-w-0"
              />
              <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer">
                Join
              </button>
            </form>
            {subscribed && (
              <p className="text-[10px] text-emerald-400 mt-1.5">✓ Thank you for subscribing!</p>
            )}
          </div>
        </div>

      </div>

      {/* Copy & Legal */}
      <div className="border-t border-zinc-900 bg-zinc-950 py-6 text-center text-xs text-zinc-500 px-4 transition-colors">
        <p className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <span>&copy; {new Date().getFullYear()} Ashur Grocery & Cosmetics. All rights reserved.</span>
          <span className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for Healthy Living & Luxury Care
          </span>
        </p>
      </div>
    </footer>
  );
}
