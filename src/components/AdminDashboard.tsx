import React, { useState } from 'react';
import { 
  BarChart3, Plus, Edit3, Trash2, Package, Users, ShoppingCart, Tag, 
  Layers, RefreshCw, LogIn, Lock, Mail, TrendingUp, AlertTriangle, CheckCircle 
} from 'lucide-react';
import { Product, Order, PromoCode } from '../types';

interface AdminDashboardProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  promoCodes: PromoCode[];
  setPromoCodes: React.Dispatch<React.SetStateAction<PromoCode[]>>;
  adminLoggedIn: boolean;
  setAdminLoggedIn: (status: boolean) => void;
}

type AdminTab = 'analytics' | 'products' | 'orders' | 'inventory' | 'discounts' | 'categories' | 'brands' | 'customers';

export default function AdminDashboard({
  products,
  setProducts,
  orders,
  setOrders,
  promoCodes,
  setPromoCodes,
  adminLoggedIn,
  setAdminLoggedIn,
}: AdminDashboardProps) {
  
  // Auth state
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Navigation tab
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');

  // Products Management Form States
  const [isEditingProduct, setIsEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [productForm, setProductForm] = useState<Partial<Product>>({
    name: '',
    brand: '',
    category: 'Grocery',
    subcategory: '',
    description: '',
    ingredients: '',
    price: 0,
    discountPrice: undefined,
    stock: 50,
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
    rating: 4.5,
    reviewsCount: 1,
    specifications: { 'Weight': '500g', 'Origin': 'India' }
  });

  // Discounts Form State
  const [discountForm, setDiscountForm] = useState<Partial<PromoCode>>({
    code: '',
    discountType: 'percentage',
    discountValue: 10,
    minOrderValue: 500,
    description: ''
  });

  // Category and Brand addition forms
  const [newSubcategoryName, setNewSubcategoryName] = useState('');
  const [newSubcategoryCategory, setNewSubcategoryCategory] = useState<'Grocery' | 'Cosmetics'>('Grocery');
  const [newBrandName, setNewBrandName] = useState('');

  // Handle Admin Login
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (adminEmail.trim() === 'admin@ashur.com' && adminPassword === 'admin123') {
      setAdminLoggedIn(true);
    } else {
      setLoginError('Invalid Administrator credentials. Try admin@ashur.com / admin123');
    }
  };

  // Seed Data for analytics chart (adds weight to look realistic)
  const seedRevenue = 54320;
  const seedOrdersCount = 142;
  const seedCustomersCount = 118;

  // Real-time calculation from placed orders
  const currentRevenue = orders.reduce((acc, o) => acc + o.grandTotal, 0);
  const totalRevenue = seedRevenue + currentRevenue;
  
  const totalOrdersCount = seedOrdersCount + orders.length;
  const lowStockCount = products.filter(p => p.stock < 10).length;

  // Product List searching inside Admin
  const [adminSearch, setAdminSearch] = useState('');
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(adminSearch.toLowerCase()) || 
    p.brand.toLowerCase().includes(adminSearch.toLowerCase()) ||
    p.subcategory.toLowerCase().includes(adminSearch.toLowerCase())
  );

  // Re-stock individual low inventory item
  const handleRestock = (productId: string, amount: number) => {
    setProducts(prev => 
      prev.map(p => p.id === productId ? { ...p, stock: p.stock + amount } : p)
    );
  };

  // Create Product Submit
  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name || !productForm.brand || !productForm.subcategory) {
      alert('Please fill in required fields');
      return;
    }

    const newProd: Product = {
      id: `p-${Date.now()}`,
      name: productForm.name,
      brand: productForm.brand,
      category: productForm.category || 'Grocery',
      subcategory: productForm.subcategory,
      description: productForm.description || 'Premium product sourced freshly.',
      ingredients: productForm.category === 'Cosmetics' ? productForm.ingredients : undefined,
      price: Number(productForm.price) || 100,
      discountPrice: productForm.discountPrice ? Number(productForm.discountPrice) : undefined,
      stock: Number(productForm.stock) || 50,
      image: productForm.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
      rating: Number(productForm.rating) || 4.5,
      reviewsCount: Number(productForm.reviewsCount) || 1,
      specifications: productForm.specifications || { 'Weight': '500g' }
    };

    setProducts(prev => [newProd, ...prev]);
    setIsAddingProduct(false);
    // Reset form
    setProductForm({
      name: '',
      brand: '',
      category: 'Grocery',
      subcategory: '',
      description: '',
      ingredients: '',
      price: 0,
      stock: 50,
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
      rating: 4.5,
      specifications: { 'Weight': '500g' }
    });
  };

  // Edit Product Submit
  const handleEditProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditingProduct) return;

    setProducts(prev => 
      prev.map(p => p.id === isEditingProduct.id ? isEditingProduct : p)
    );
    setIsEditingProduct(null);
  };

  // Delete Product
  const handleDeleteProduct = (productId: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      setProducts(prev => prev.filter(p => p.id !== productId));
    }
  };

  // Change Order Status
  const handleUpdateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders(prev => 
      prev.map(o => o.id === orderId ? { ...o, status } : o)
    );
  };

  // Delete Coupon
  const handleDeleteCoupon = (code: string) => {
    setPromoCodes(prev => prev.filter(c => c.code !== code));
  };

  // Create Coupon Submit
  const handleAddCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!discountForm.code || !discountForm.discountValue) return;

    const newCode: PromoCode = {
      code: discountForm.code.toUpperCase().trim(),
      discountType: discountForm.discountType || 'percentage',
      discountValue: Number(discountForm.discountValue),
      minOrderValue: Number(discountForm.minOrderValue) || 0,
      description: discountForm.description || `${discountForm.discountValue}% off`
    };

    setPromoCodes(prev => [newCode, ...prev]);
    setDiscountForm({ code: '', discountType: 'percentage', discountValue: 10, minOrderValue: 500, description: '' });
  };

  // Group unique subcategories with product counts
  const subcategoryCounts = products.reduce((acc, p) => {
    const key = `${p.category} - ${p.subcategory}`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Group unique brands
  const brandCounts = products.reduce((acc, p) => {
    acc[p.brand] = (acc[p.brand] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-in fade-in duration-200">
      
      {!adminLoggedIn ? (
        /* Admin Login Card */
        <div className="max-w-md mx-auto bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-xl p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-amber-50 dark:bg-amber-950/20 rounded-2xl flex items-center justify-center text-amber-600 mx-auto">
              <Lock className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Administrator Entrance</h2>
            <p className="text-xs text-zinc-500">Secure entry gate for inventory levels, sales reporting, and order dispatching.</p>
          </div>

          {loginError && (
            <p className="text-xs text-rose-500 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 p-2.5 rounded-xl">
              ⚠️ {loginError}
            </p>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">Admin Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
                <input
                  type="email"
                  required
                  placeholder="admin@ashur.com"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:border-amber-500 dark:text-zinc-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">Admin Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:border-amber-500 dark:text-zinc-100"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-sm transition-all shadow-lg cursor-pointer"
            >
              Unlock Controls
            </button>

            <div className="pt-2 text-center">
              <span className="text-[10px] text-zinc-400 font-mono">🔑 Demo key: admin@ashur.com / admin123</span>
            </div>
          </form>
        </div>
      ) : (
        /* Complete Admin Console */
        <div className="space-y-8">
          
          {/* Header Controls */}
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 pb-6 border-b border-zinc-100 dark:border-zinc-800">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                Ashur Executive Panel ⚙️
              </h1>
              <p className="text-xs text-zinc-500 mt-1">Live synchronized stores controls and local database metrics.</p>
            </div>

            {/* Quick Stats overview */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAdminLoggedIn(false)}
                className="px-4 py-2 text-xs font-bold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 rounded-xl cursor-pointer"
              >
                Sign Out Admin
              </button>
            </div>
          </div>

          {/* Tab Selection */}
          <div className="flex flex-wrap gap-2 border-b border-zinc-100 dark:border-zinc-800/80 pb-4">
            {[
              { id: 'analytics', label: 'Store Analytics', icon: BarChart3 },
              { id: 'products', label: 'Product Stocks', icon: Package },
              { id: 'orders', label: 'Order Dispatches', icon: ShoppingCart },
              { id: 'inventory', label: 'Low Stock Alerts', icon: AlertTriangle },
              { id: 'discounts', label: 'Discount Coupons', icon: Tag },
              { id: 'categories', label: 'Categories Matrix', icon: Layers },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as AdminTab)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800/60 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                  {tab.id === 'inventory' && lowStockCount > 0 && (
                    <span className="ml-1 bg-rose-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold">
                      {lowStockCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Tab Panel */}
          <div>
            
            {/* Tab: Analytics & Metrics */}
            {activeTab === 'analytics' && (
              <div className="space-y-8 animate-in fade-in duration-200">
                {/* Highlights Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-2">
                    <div className="flex justify-between items-center text-zinc-400">
                      <span className="text-xs font-bold uppercase tracking-wide">Gross Revenue</span>
                      <TrendingUp className="w-4 h-4 text-emerald-500" />
                    </div>
                    <p className="text-2xl font-black text-zinc-800 dark:text-zinc-100">₹{totalRevenue}</p>
                    <p className="text-[10px] text-emerald-600 font-mono">₹{currentRevenue} via live checkouts</p>
                  </div>

                  <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-2">
                    <div className="flex justify-between items-center text-zinc-400">
                      <span className="text-xs font-bold uppercase tracking-wide">All Orders Placed</span>
                      <ShoppingCart className="w-4 h-4 text-emerald-500" />
                    </div>
                    <p className="text-2xl font-black text-zinc-800 dark:text-zinc-100">{totalOrdersCount}</p>
                    <p className="text-[10px] text-zinc-500 font-mono">+{orders.length} real checkouts</p>
                  </div>

                  <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-2">
                    <div className="flex justify-between items-center text-zinc-400">
                      <span className="text-xs font-bold uppercase tracking-wide">Stock Catalog Size</span>
                      <Package className="w-4 h-4 text-emerald-500" />
                    </div>
                    <p className="text-2xl font-black text-zinc-800 dark:text-zinc-100">{products.length}</p>
                    <p className="text-[10px] text-zinc-500 font-mono">50 Groceries / 50 Cosmetics</p>
                  </div>

                  <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-2">
                    <div className="flex justify-between items-center text-zinc-400">
                      <span className="text-xs font-bold uppercase tracking-wide">Low Stock Alert</span>
                      <AlertTriangle className={`w-4 h-4 ${lowStockCount > 0 ? 'text-rose-500' : 'text-emerald-500'}`} />
                    </div>
                    <p className="text-2xl font-black text-zinc-800 dark:text-zinc-100">{lowStockCount}</p>
                    <p className="text-[10px] text-zinc-500 font-mono">Critical limit (stock &lt; 10)</p>
                  </div>

                </div>

                {/* SVG Analytical Sales Report Chart */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-100 uppercase tracking-wide">Weekly Sales Report (Pure SVG Analytics)</h3>
                  
                  {/* Clean SVG Plot */}
                  <div className="w-full overflow-x-auto pt-4">
                    <svg className="w-full min-w-[600px] h-64" viewBox="0 0 600 240">
                      {/* Grid lines */}
                      <line x1="40" y1="20" x2="580" y2="20" stroke="#f4f4f5" strokeWidth="1" className="dark:stroke-zinc-800" />
                      <line x1="40" y1="80" x2="580" y2="80" stroke="#f4f4f5" strokeWidth="1" className="dark:stroke-zinc-800" />
                      <line x1="40" y1="140" x2="580" y2="140" stroke="#f4f4f5" strokeWidth="1" className="dark:stroke-zinc-800" />
                      <line x1="40" y1="200" x2="580" y2="200" stroke="#e4e4e7" strokeWidth="1.5" className="dark:stroke-zinc-700" />

                      {/* Bar 1: Mon */}
                      <rect x="70" y="120" width="35" height="80" rx="6" fill="#10b981" />
                      <text x="87.5" y="220" textAnchor="middle" className="text-[10px] font-bold fill-zinc-400" fontSize="10">Mon</text>
                      <text x="87.5" y="110" textAnchor="middle" className="text-[9px] font-mono font-bold fill-zinc-600 dark:fill-zinc-300" fontSize="9">₹8k</text>

                      {/* Bar 2: Tue */}
                      <rect x="150" y="90" width="35" height="110" rx="6" fill="#10b981" />
                      <text x="167.5" y="220" textAnchor="middle" className="text-[10px] font-bold fill-zinc-400" fontSize="10">Tue</text>
                      <text x="167.5" y="80" textAnchor="middle" className="text-[9px] font-mono font-bold fill-zinc-600 dark:fill-zinc-300" fontSize="9">₹11k</text>

                      {/* Bar 3: Wed */}
                      <rect x="230" y="105" width="35" height="95" rx="6" fill="#10b981" />
                      <text x="247.5" y="220" textAnchor="middle" className="text-[10px] font-bold fill-zinc-400" fontSize="10">Wed</text>
                      <text x="247.5" y="95" textAnchor="middle" className="text-[9px] font-mono font-bold fill-zinc-600 dark:fill-zinc-300" fontSize="9">₹9.5k</text>

                      {/* Bar 4: Thu */}
                      <rect x="310" y="70" width="35" height="130" rx="6" fill="#10b981" />
                      <text x="327.5" y="220" textAnchor="middle" className="text-[10px] font-bold fill-zinc-400" fontSize="10">Thu</text>
                      <text x="327.5" y="60" textAnchor="middle" className="text-[9px] font-mono font-bold fill-zinc-600 dark:fill-zinc-300" fontSize="9">₹13k</text>

                      {/* Bar 5: Fri */}
                      <rect x="390" y="80" width="35" height="120" rx="6" fill="#059669" />
                      <text x="407.5" y="220" textAnchor="middle" className="text-[10px] font-bold fill-zinc-400" fontSize="10">Fri</text>
                      <text x="407.5" y="70" textAnchor="middle" className="text-[9px] font-mono font-bold fill-zinc-600 dark:fill-zinc-300" fontSize="9">₹12k</text>

                      {/* Bar 6: Sat */}
                      <rect x="470" y="40" width="35" height="160" rx="6" fill="#047857" />
                      <text x="487.5" y="220" textAnchor="middle" className="text-[10px] font-bold fill-zinc-400" fontSize="10">Sat</text>
                      <text x="487.5" y="30" textAnchor="middle" className="text-[9px] font-mono font-bold fill-zinc-600 dark:fill-zinc-300" fontSize="9">₹16k</text>

                      {/* Bar 7: Sun (Interactive / High Peak) */}
                      <rect x="550" y="25" width="35" height="175" rx="6" fill="#065f46" />
                      <text x="567.5" y="220" textAnchor="middle" className="text-[10px] font-bold fill-zinc-400" fontSize="10">Sun</text>
                      <text x="567.5" y="15" textAnchor="middle" className="text-[9px] font-mono font-bold fill-zinc-600 dark:fill-zinc-300" fontSize="9">₹17.5k</text>
                    </svg>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Products Management */}
            {activeTab === 'products' && (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <h3 className="font-bold text-base text-zinc-800 dark:text-zinc-100 uppercase tracking-wide">Inventory Directory List</h3>
                  
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <input
                      type="text"
                      placeholder="Search inventory..."
                      value={adminSearch}
                      onChange={(e) => setAdminSearch(e.target.value)}
                      className="px-3 py-1.5 text-xs bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:border-emerald-500 text-zinc-800 dark:text-zinc-100"
                    />
                    <button
                      onClick={() => setIsAddingProduct(true)}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add New
                    </button>
                  </div>
                </div>

                {/* Adding form view */}
                {isAddingProduct && (
                  <form onSubmit={handleAddProductSubmit} className="bg-zinc-50 dark:bg-zinc-950 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4">
                    <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">Add New Store Product</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-500">Product Name</label>
                        <input
                          type="text"
                          required
                          value={productForm.name}
                          onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                          className="w-full mt-1 p-2 border border-zinc-200 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-500">Brand Name</label>
                        <input
                          type="text"
                          required
                          value={productForm.brand}
                          onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                          className="w-full mt-1 p-2 border border-zinc-200 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-500">Subcategory</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Rice, Lipstick"
                          value={productForm.subcategory}
                          onChange={(e) => setProductForm({ ...productForm, subcategory: e.target.value })}
                          className="w-full mt-1 p-2 border border-zinc-200 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-500">Category Type</label>
                        <select
                          value={productForm.category}
                          onChange={(e) => setProductForm({ ...productForm, category: e.target.value as 'Grocery' | 'Cosmetics' })}
                          className="w-full mt-1 p-2 border border-zinc-200 rounded-lg text-xs"
                        >
                          <option value="Grocery">Grocery</option>
                          <option value="Cosmetics">Cosmetics</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-500">Price (₹)</label>
                        <input
                          type="number"
                          required
                          value={productForm.price}
                          onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                          className="w-full mt-1 p-2 border border-zinc-200 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-500">Discount price (₹)</label>
                        <input
                          type="number"
                          value={productForm.discountPrice || ''}
                          onChange={(e) => setProductForm({ ...productForm, discountPrice: e.target.value ? Number(e.target.value) : undefined })}
                          className="w-full mt-1 p-2 border border-zinc-200 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-500">Stock Qty</label>
                        <input
                          type="number"
                          required
                          value={productForm.stock}
                          onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                          className="w-full mt-1 p-2 border border-zinc-200 rounded-lg text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-zinc-500">Image Unsplash/Web URL</label>
                        <input
                          type="text"
                          value={productForm.image}
                          onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                          className="w-full mt-1 p-2 border border-zinc-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setIsAddingProduct(false)}
                        className="px-4 py-2 border border-zinc-200 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs cursor-pointer"
                      >
                        Save Product
                      </button>
                    </div>
                  </form>
                )}

                {/* Editing form modal overlay */}
                {isEditingProduct && (
                  <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <form 
                      onSubmit={handleEditProductSubmit}
                      className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl max-w-lg w-full space-y-4 max-h-[90vh] overflow-y-auto"
                    >
                      <h3 className="font-bold text-base text-zinc-850 dark:text-zinc-50">Edit Store Product Details</h3>
                      
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold text-zinc-400">Name</label>
                          <input
                            type="text"
                            required
                            value={isEditingProduct.name}
                            onChange={(e) => setIsEditingProduct({ ...isEditingProduct, name: e.target.value })}
                            className="w-full mt-1 p-2 border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-850 dark:text-zinc-100 rounded-lg text-xs"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-xs font-bold text-zinc-400">Price (₹)</label>
                            <input
                              type="number"
                              required
                              value={isEditingProduct.price}
                              onChange={(e) => setIsEditingProduct({ ...isEditingProduct, price: Number(e.target.value) })}
                              className="w-full mt-1 p-2 border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-850 dark:text-zinc-100 rounded-lg text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-zinc-400">Discount Price (₹)</label>
                            <input
                              type="number"
                              value={isEditingProduct.discountPrice || ''}
                              onChange={(e) => setIsEditingProduct({ ...isEditingProduct, discountPrice: e.target.value ? Number(e.target.value) : undefined })}
                              className="w-full mt-1 p-2 border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-850 dark:text-zinc-100 rounded-lg text-xs"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-xs font-bold text-zinc-400">Stock remaining</label>
                            <input
                              type="number"
                              required
                              value={isEditingProduct.stock}
                              onChange={(e) => setIsEditingProduct({ ...isEditingProduct, stock: Number(e.target.value) })}
                              className="w-full mt-1 p-2 border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-850 dark:text-zinc-100 rounded-lg text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-zinc-400">Rating (★)</label>
                            <input
                              type="number"
                              step="0.1"
                              max="5"
                              value={isEditingProduct.rating}
                              onChange={(e) => setIsEditingProduct({ ...isEditingProduct, rating: Number(e.target.value) })}
                              className="w-full mt-1 p-2 border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-850 dark:text-zinc-100 rounded-lg text-xs"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-zinc-400">Short Description</label>
                          <textarea
                            rows={3}
                            value={isEditingProduct.description}
                            onChange={(e) => setIsEditingProduct({ ...isEditingProduct, description: e.target.value })}
                            className="w-full mt-1 p-2 border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-850 dark:text-zinc-100 rounded-lg text-xs resize-none"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsEditingProduct(null)}
                          className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs cursor-pointer"
                        >
                          Apply Changes
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Directory Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-zinc-600 dark:text-zinc-300 border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800 uppercase tracking-wider text-[10px] text-zinc-400 font-bold">
                        <th className="py-3 px-2">Info</th>
                        <th className="py-3 px-2">Category</th>
                        <th className="py-3 px-2">Price</th>
                        <th className="py-3 px-2">Stock</th>
                        <th className="py-3 px-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                      {filteredProducts.slice(0, 15).map(prod => (
                        <tr key={prod.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20">
                          <td className="py-3 px-2 flex items-center gap-2">
                            <img src={prod.image} alt={prod.name} className="w-8 h-8 object-cover rounded-md" />
                            <div className="min-w-0">
                              <p className="font-bold text-zinc-800 dark:text-zinc-100 truncate max-w-[150px]">{prod.name}</p>
                              <p className="text-[10px] text-zinc-400 font-mono">{prod.brand}</p>
                            </div>
                          </td>
                          <td className="py-3 px-2">
                            <span className="bg-zinc-100 dark:bg-zinc-800 text-[10px] px-2 py-0.5 rounded">
                              {prod.subcategory}
                            </span>
                          </td>
                          <td className="py-3 px-2 font-bold text-zinc-800 dark:text-zinc-100">
                            ₹{prod.discountPrice || prod.price}
                          </td>
                          <td className="py-3 px-2">
                            <span className={`font-semibold ${prod.stock < 10 ? 'text-rose-500 font-bold' : ''}`}>
                              {prod.stock} left
                            </span>
                          </td>
                          <td className="py-3 px-2 text-right space-x-1.5">
                            <button
                              onClick={() => setIsEditingProduct(prod)}
                              className="p-1 text-blue-500 hover:bg-blue-50 rounded cursor-pointer"
                              title="Edit"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod.id)}
                              className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="text-[10px] text-zinc-400 italic mt-3">Showing first 15 catalog items. Use Search bar above to filter custom items instantly.</p>
                </div>

              </div>
            )}

            {/* Tab: Orders Management */}
            {activeTab === 'orders' && (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
                <h3 className="font-bold text-base text-zinc-800 dark:text-zinc-100 uppercase tracking-wide">Customer Orders Dispatcher</h3>

                {orders.length === 0 ? (
                  <div className="text-center py-12 text-zinc-400">
                    <p className="text-sm">No live orders placed yet.</p>
                    <p className="text-xs">Once users submit a WhatsApp order, it displays here immediately for dispatch updates!</p>
                  </div>
                ) : (
                  <div className="divide-y divide-zinc-150 dark:divide-zinc-800">
                    {orders.map(ord => (
                      <div key={ord.id} className="py-5 space-y-4">
                        <div className="flex flex-wrap justify-between items-center gap-2">
                          <div>
                            <span className="font-mono font-bold text-emerald-600">{ord.id}</span>
                            <span className="text-xs text-zinc-400 ml-2">Placed: {ord.date}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mr-2">Bill: ₹{ord.grandTotal}</span>
                            
                            {/* Dropdown status selector */}
                            <select
                              value={ord.status}
                              onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as Order['status'])}
                              className="text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 p-1 rounded-lg"
                            >
                              <option value="Pending">Pending ⏳</option>
                              <option value="Dispatched">Dispatched 🚚</option>
                              <option value="Delivered">Delivered ✓</option>
                              <option value="Cancelled">Cancelled ✗</option>
                            </select>
                          </div>
                        </div>

                        {/* Customer data snippet */}
                        <div className="bg-zinc-50 dark:bg-zinc-950 p-3.5 rounded-xl border border-zinc-100 dark:border-zinc-850 text-xs text-zinc-600 dark:text-zinc-400 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <p>👤 <strong>Recipient:</strong> {ord.customerInfo.fullName}</p>
                          <p>📞 <strong>Phone:</strong> {ord.customerInfo.mobileNumber}</p>
                          <p className="sm:col-span-2">📍 <strong>Address:</strong> {ord.customerInfo.fullAddress}, {ord.customerInfo.district}, {ord.customerInfo.state} - {ord.customerInfo.pinCode}</p>
                          {ord.customerInfo.orderNotes && <p className="sm:col-span-2">📝 <strong>Notes:</strong> {ord.customerInfo.orderNotes}</p>}
                        </div>

                        {/* Item lines */}
                        <div className="pl-4 border-l-2 border-emerald-500 space-y-1">
                          {ord.items.map(it => (
                            <p key={it.product.id} className="text-xs text-zinc-700 dark:text-zinc-300">
                              - <strong>{it.product.name}</strong> ({it.product.brand}) x {it.quantity} = ₹{(it.product.discountPrice || it.product.price) * it.quantity}
                            </p>
                          ))}
                        </div>

                      </div>
                    ))}
                  </div>
                )}

              </div>
            )}

            {/* Tab: Low Stock Inventory Management */}
            {activeTab === 'inventory' && (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-base text-zinc-800 dark:text-zinc-100 uppercase tracking-wide">Critical low stocks</h3>
                  <span className="text-xs text-zinc-400">Limit: stock level &lt; 10</span>
                </div>

                {products.filter(p => p.stock < 10).length === 0 ? (
                  <div className="text-center py-10 text-emerald-600 font-bold flex flex-col items-center gap-2">
                    <CheckCircle className="w-10 h-10 text-emerald-500" />
                    <p>All product levels are completely healthy!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {products.filter(p => p.stock < 10).map(p => (
                      <div
                        key={p.id}
                        className="p-4 rounded-2xl border border-rose-100 dark:border-rose-950/20 bg-rose-500/5 dark:bg-rose-950/5 flex flex-col justify-between"
                      >
                        <div>
                          <p className="font-bold text-xs text-zinc-800 dark:text-zinc-100 truncate">{p.name}</p>
                          <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase">{p.brand} • {p.subcategory}</span>
                          <p className="text-rose-500 text-xs font-black mt-2">Critical: Only {p.stock} units left!</p>
                        </div>
                        
                        <div className="flex items-center gap-1.5 mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800/60">
                          <button
                            onClick={() => handleRestock(p.id, 50)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            +50 Stocks
                          </button>
                          <button
                            onClick={() => handleRestock(p.id, 100)}
                            className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            +100 Stocks
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

              </div>
            )}

            {/* Tab: Promo Discounts Manager */}
            {activeTab === 'discounts' && (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
                <h3 className="font-bold text-base text-zinc-800 dark:text-zinc-100 uppercase tracking-wide">Discount Vouchers Manager</h3>
                
                {/* Form to create voucher */}
                <form onSubmit={handleAddCouponSubmit} className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 p-5 rounded-2xl grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-zinc-500 mb-1">Coupon Code</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. MEGA50"
                      value={discountForm.code}
                      onChange={(e) => setDiscountForm({ ...discountForm, code: e.target.value })}
                      className="w-full p-2 border border-zinc-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 mb-1">Discount Type</label>
                    <select
                      value={discountForm.discountType}
                      onChange={(e) => setDiscountForm({ ...discountForm, discountType: e.target.value as 'percentage' | 'fixed' })}
                      className="w-full p-2 border border-zinc-200 rounded-lg text-xs"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Flat (₹)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 mb-1">Value (₹ or %)</label>
                    <input
                      type="number"
                      required
                      value={discountForm.discountValue}
                      onChange={(e) => setDiscountForm({ ...discountForm, discountValue: Number(e.target.value) })}
                      className="w-full p-2 border border-zinc-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <button
                      type="submit"
                      className="w-full py-2 bg-emerald-600 text-white font-bold rounded-lg text-xs cursor-pointer"
                    >
                      Add Code
                    </button>
                  </div>
                </form>

                {/* Coupons active list */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {promoCodes.map(cop => (
                    <div
                      key={cop.code}
                      className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20 flex justify-between items-center"
                    >
                      <div className="space-y-1">
                        <span className="font-mono font-extrabold text-sm text-emerald-600 dark:text-emerald-400">{cop.code}</span>
                        <p className="text-xs text-zinc-700 dark:text-zinc-300">
                          {cop.discountType === 'percentage' ? `${cop.discountValue}% OFF` : `Flat ₹${cop.discountValue} OFF`}
                        </p>
                        <p className="text-[10px] text-zinc-400">Min order requirement: ₹{cop.minOrderValue}</p>
                      </div>
                      
                      <button
                        onClick={() => handleDeleteCoupon(cop.code)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded cursor-pointer"
                        title="Delete code"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* Tab: Categories matrix */}
            {activeTab === 'categories' && (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
                <h3 className="font-bold text-base text-zinc-800 dark:text-zinc-100 uppercase tracking-wide">Category Distribution Matrix</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  
                  {/* Grocery Subcategories list */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-xs text-emerald-600 uppercase">Grocery Subcategories</h4>
                    <div className="divide-y divide-zinc-100 dark:divide-zinc-800 max-h-[300px] overflow-y-auto pr-2">
                      {Object.entries(subcategoryCounts)
                        .filter(([key]) => key.startsWith('Grocery'))
                        .map(([key, count]) => (
                          <div key={key} className="py-2 flex justify-between text-xs text-zinc-600 dark:text-zinc-300">
                            <span>{key.split(' - ')[1]}</span>
                            <span className="font-bold">{count} products</span>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Cosmetics Subcategories list */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-xs text-pink-600 uppercase">Cosmetics Subcategories</h4>
                    <div className="divide-y divide-zinc-100 dark:divide-zinc-800 max-h-[300px] overflow-y-auto pr-2">
                      {Object.entries(subcategoryCounts)
                        .filter(([key]) => key.startsWith('Cosmetics'))
                        .map(([key, count]) => (
                          <div key={key} className="py-2 flex justify-between text-xs text-zinc-600 dark:text-zinc-300">
                            <span>{key.split(' - ')[1]}</span>
                            <span className="font-bold">{count} products</span>
                          </div>
                        ))}
                    </div>
                  </div>

                </div>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
