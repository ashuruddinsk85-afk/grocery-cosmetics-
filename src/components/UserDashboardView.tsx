import React, { useState } from 'react';
import { User as UserIcon, Lock, Mail, MapPin, ClipboardList, ShieldCheck, HelpCircle, Gift, PhoneCall } from 'lucide-react';
import { User, Order } from '../types';

interface UserDashboardViewProps {
  user: User | null;
  onLogin: (user: User) => void;
  onRegister: (user: User) => void;
  onUpdateUser: (user: User) => void;
  orders: Order[];
}

export default function UserDashboardView({
  user,
  onLogin,
  onRegister,
  onUpdateUser,
  orders,
}: UserDashboardViewProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  // Auth Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState('');
  
  // Profile Update Form state
  const [profileForm, setProfileForm] = useState<User>(user || {
    fullName: '',
    email: '',
    mobileNumber: '',
    fullAddress: '',
    district: '',
    state: '',
    pinCode: '',
  });

  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [authError, setAuthError] = useState('');

  // Handle Login submission
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!email || !password) {
      setAuthError('Please fill in all fields.');
      return;
    }

    // Default demo login or check local user
    if (email === 'admin@ashur.com' && password === 'admin123') {
      setAuthError('This is the Admin account. Please use Admin Login.');
      return;
    }

    // Custom login logic: generate a user or restore last registered user
    const savedUser = localStorage.getItem('registered_user');
    if (savedUser) {
      const parsed = JSON.parse(savedUser) as User;
      if (parsed.email === email) {
        onLogin(parsed);
        setProfileForm(parsed);
        return;
      }
    }

    // Otherwise login with custom values automatically to keep it friendly!
    const mockUser: User = {
      fullName: email.split('@')[0].toUpperCase(),
      email: email,
      mobileNumber: '9876543210',
      fullAddress: '12, Lotus Apartments',
      district: 'Mumbai',
      state: 'Maharashtra',
      pinCode: '400001'
    };
    onLogin(mockUser);
    setProfileForm(mockUser);
  };

  // Handle Register submission
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!fullName || !email || !password || !mobileNumber || !address || !district || !state || !pinCode) {
      setAuthError('Please fill in all mandatory fields.');
      return;
    }

    const newUser: User = {
      fullName,
      email,
      mobileNumber,
      fullAddress: address,
      district,
      state,
      pinCode
    };

    // Save registered user locally
    localStorage.setItem('registered_user', JSON.stringify(newUser));
    onRegister(newUser);
    setProfileForm(newUser);
  };

  // Handle Profile Update
  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser(profileForm);
    setUpdateSuccess(true);
    setTimeout(() => setUpdateSuccess(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-in fade-in duration-200">
      
      {!user ? (
        /* Login / Register Container Card */
        <div className="max-w-md mx-auto bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-xl p-8 space-y-6">
          
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto">
              <UserIcon className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Welcome to Ashur Store</h2>
            <p className="text-xs text-zinc-500">Sign in to manage orders, wishlists, and track custom deliveries</p>
          </div>

          {/* Tab Selection */}
          <div className="flex border-b border-zinc-100 dark:border-zinc-800 pb-1">
            <button
              onClick={() => {
                setAuthMode('login');
                setAuthError('');
              }}
              className={`flex-1 py-2 text-sm font-bold border-b-2 -mb-[3px] transition-all cursor-pointer ${
                authMode === 'login' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-zinc-400'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setAuthMode('register');
                setAuthError('');
              }}
              className={`flex-1 py-2 text-sm font-bold border-b-2 -mb-[3px] transition-all cursor-pointer ${
                authMode === 'register' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-zinc-400'
              }`}
            >
              Register
            </button>
          </div>

          {authError && <p className="text-xs text-rose-500 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 p-2.5 rounded-xl">⚠️ {authError}</p>}

          {authMode === 'login' ? (
            /* Login Form */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-zinc-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-zinc-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm transition-all shadow-lg shadow-emerald-600/10 hover:shadow-emerald-500/25 cursor-pointer"
              >
                Sign In
              </button>

              <div className="pt-2 text-center">
                <span className="text-[10px] text-zinc-400 font-mono">🔑 Pro Tip: Enter any email/password to explore!</span>
              </div>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={handleRegisterSubmit} className="space-y-4 max-h-[480px] overflow-y-auto pr-2">
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="First and Last name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:border-emerald-500 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. user@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:border-emerald-500 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">Mobile Number</label>
                <input
                  type="tel"
                  required
                  placeholder="10-digit phone number"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:border-emerald-500 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:border-emerald-500 dark:text-zinc-100"
                />
              </div>

              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 space-y-3">
                <p className="text-[11px] font-bold text-emerald-600 uppercase tracking-wide">Delivery Address Settings</p>
                
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">Full Address</label>
                  <input
                    type="text"
                    required
                    placeholder="Flat/House No, Building, Area"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:border-emerald-500 dark:text-zinc-100"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">District</label>
                    <input
                      type="text"
                      required
                      placeholder="District"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">State</label>
                    <input
                      type="text"
                      required
                      placeholder="State"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">PIN Code</label>
                  <input
                    type="text"
                    required
                    placeholder="6 digit pincode"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:border-emerald-500 dark:text-zinc-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm transition-all cursor-pointer shadow-lg"
              >
                Complete Registration
              </button>
            </form>
          )}

        </div>
      ) : (
        /* Authenticated Dashboard Panel */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Personal settings and updates */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
              <div className="text-center pb-6 border-b border-zinc-100 dark:border-zinc-800">
                <div className="w-16 h-16 bg-emerald-600 rounded-full flex items-center justify-center text-white text-xl font-black mx-auto mb-3 shadow-md shadow-emerald-600/10">
                  {user.fullName.charAt(0).toUpperCase()}
                </div>
                <h3 className="font-bold text-zinc-800 dark:text-zinc-100">{user.fullName}</h3>
                <p className="text-xs text-zinc-400">{user.email}</p>
                <p className="text-xs text-emerald-600 font-mono font-semibold mt-1">{user.mobileNumber}</p>
              </div>

              <form onSubmit={handleProfileUpdate} className="space-y-4 pt-6">
                <h4 className="text-xs font-extrabold text-zinc-400 uppercase tracking-wider mb-2">Delivery Location Details</h4>
                
                <div>
                  <label className="block text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase">Street Address</label>
                  <input
                    type="text"
                    value={profileForm.fullAddress}
                    onChange={(e) => setProfileForm({ ...profileForm, fullAddress: e.target.value })}
                    className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs dark:text-zinc-100"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase">District</label>
                    <input
                      type="text"
                      value={profileForm.district}
                      onChange={(e) => setProfileForm({ ...profileForm, district: e.target.value })}
                      className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs dark:text-zinc-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase">State</label>
                    <input
                      type="text"
                      value={profileForm.state}
                      onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                      className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs dark:text-zinc-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase">PIN Code</label>
                  <input
                    type="text"
                    value={profileForm.pinCode}
                    onChange={(e) => setProfileForm({ ...profileForm, pinCode: e.target.value })}
                    className="w-full mt-1 p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs dark:text-zinc-100"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Update Information
                </button>
                {updateSuccess && (
                  <p className="text-[10px] text-emerald-600 font-bold text-center">✓ Profile synchronized successfully!</p>
                )}
              </form>

            </div>

            {/* Quick Vouchers List */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
              <h4 className="font-extrabold text-xs text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <Gift className="w-3.5 h-3.5 text-emerald-500" /> Active Discount Vouchers
              </h4>
              <div className="space-y-2.5">
                <div className="p-3 bg-emerald-500/10 rounded-xl border border-dashed border-emerald-500/35">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-mono font-extrabold text-sm text-emerald-700 dark:text-emerald-400">ASHURGIFT</span>
                    <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full">10% Off</span>
                  </div>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Apply during basket checkout. Minimum order value ₹500.</p>
                </div>
                <div className="p-3 bg-amber-500/10 rounded-xl border border-dashed border-amber-500/35">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-mono font-extrabold text-sm text-amber-700 dark:text-amber-400">GLOWING</span>
                    <span className="text-[10px] font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full">15% Off</span>
                  </div>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Cosmetics special coupon. Minimum order value ₹1000.</p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Order History and list */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
              <h2 className="font-bold text-lg text-zinc-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
                <ClipboardList className="w-5.5 h-5.5 text-emerald-500" /> Your Order History
              </h2>

              {orders.length === 0 ? (
                <div className="text-center py-12 text-zinc-500">
                  <p className="text-sm">You have not placed any orders yet.</p>
                  <p className="text-xs text-zinc-400 mt-1">Place your first order using our custom WhatsApp checkout module!</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="border border-zinc-150 dark:border-zinc-800 rounded-2xl overflow-hidden bg-zinc-50/50 dark:bg-zinc-950/20"
                    >
                      {/* Header bar of order */}
                      <div className="bg-zinc-100 dark:bg-zinc-800/80 px-4 py-3 flex flex-wrap justify-between items-center gap-2 border-b border-zinc-200 dark:border-zinc-800">
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-sm text-zinc-800 dark:text-zinc-100">{ord.id}</span>
                          <span className="text-xs text-zinc-400">{ord.date}</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mr-2">Total: ₹{ord.grandTotal}</span>
                          
                          {/* Order Status Badge */}
                          <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${
                            ord.status === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                              : ord.status === 'Dispatched'
                              ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400'
                              : ord.status === 'Cancelled'
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400'
                          }`}>
                            {ord.status}
                          </span>
                        </div>
                      </div>

                      {/* Items ordered in this order */}
                      <div className="p-4 space-y-3.5">
                        {ord.items.map((item) => (
                          <div key={item.product.id} className="flex justify-between items-center text-xs">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={item.product.image}
                                alt={item.product.name}
                                className="w-8 h-8 object-cover rounded-md border border-zinc-200 dark:border-zinc-800"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-zinc-800 dark:text-zinc-200 truncate">{item.product.name}</p>
                                <p className="text-[9px] text-zinc-400">{item.product.brand} • Qty: {item.quantity}</p>
                              </div>
                            </div>
                            <span className="font-bold text-zinc-700 dark:text-zinc-300">
                              ₹{(item.product.discountPrice || item.product.price) * item.quantity}
                            </span>
                          </div>
                        ))}
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </div>

            {/* Quick Live Contact Section */}
            <div className="bg-emerald-600 text-white rounded-3xl p-6 shadow-lg flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="space-y-1">
                <h3 className="font-extrabold text-base">Need instant shopping assistance?</h3>
                <p className="text-xs text-emerald-100">Click to discuss delivery schedules, stock bulk requests, or order changes directly with our manager.</p>
              </div>
              <a
                href="https://wa.me/919876543210"
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 bg-white text-emerald-800 hover:bg-emerald-50 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 shrink-0"
              >
                <PhoneCall className="w-4 h-4" /> Live Help Chat
              </a>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
