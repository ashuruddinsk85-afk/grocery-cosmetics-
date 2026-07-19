import React, { useState, useEffect } from 'react';
import { ShoppingCart, Trash2, ArrowRight, Tag, ShieldCheck, HelpCircle, Truck, PhoneCall, Gift } from 'lucide-react';
import { CartItem, CustomerInfo, Order, PromoCode, User } from '../types';

interface CheckoutViewProps {
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  user: User | null;
  onAddOrder: (order: Order) => void;
  setCurrentView: (view: string) => void;
}

const AVAILABLE_COUPONS: PromoCode[] = [
  { code: 'ASHURGIFT', discountType: 'percentage', discountValue: 10, minOrderValue: 500, description: '10% OFF on orders above ₹500' },
  { code: 'GLOWING', discountType: 'percentage', discountValue: 15, minOrderValue: 1000, description: '15% OFF on orders above ₹1000' },
  { code: 'FREE600', discountType: 'fixed', discountValue: 50, minOrderValue: 600, description: 'Flat ₹50 OFF on orders above ₹600' },
  { code: 'WELCOME100', discountType: 'fixed', discountValue: 100, minOrderValue: 1500, description: 'Flat ₹100 OFF on orders above ₹1500' }
];

export default function CheckoutView({
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  user,
  onAddOrder,
  setCurrentView,
}: CheckoutViewProps) {
  // Coupon State
  const [couponInput, setCouponInput] = useState('');
  const [activeCoupon, setActiveCoupon] = useState<PromoCode | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Form State
  const [formData, setFormData] = useState<CustomerInfo>({
    fullName: user?.fullName || '',
    mobileNumber: user?.mobileNumber || '',
    email: user?.email || '',
    fullAddress: user?.fullAddress || '',
    district: user?.district || '',
    state: user?.state || '',
    pinCode: user?.pinCode || '',
    orderNotes: '',
  });

  // Sync user values if user logs in/updates while on checkout
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: prev.fullName || user.fullName,
        mobileNumber: prev.mobileNumber || user.mobileNumber,
        email: prev.email || user.email,
        fullAddress: prev.fullAddress || user.fullAddress,
        district: prev.district || user.district,
        state: prev.state || user.state,
        pinCode: prev.pinCode || user.pinCode,
      }));
    }
  }, [user]);

  // Form validations
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Calculation Logic
  const subtotal = cartItems.reduce((acc, item) => {
    const price = item.product.discountPrice || item.product.price;
    return acc + price * item.quantity;
  }, 0);

  // Dynamic Coupon Deduction
  let discount = 0;
  if (activeCoupon) {
    if (subtotal >= activeCoupon.minOrderValue) {
      if (activeCoupon.discountType === 'percentage') {
        discount = Math.round(subtotal * (activeCoupon.discountValue / 100));
      } else {
        discount = activeCoupon.discountValue;
      }
    } else {
      // Coupon invalid because cart value dropped
      setActiveCoupon(null);
      setCouponSuccess('');
      setCouponError(`Min order of ₹${activeCoupon.minOrderValue} required for ${activeCoupon.code}`);
    }
  }

  // Delivery Charges: Free above 499, otherwise 40
  const deliveryCharge = subtotal >= 499 ? 0 : 40;

  // Category based Tax calculation: 5% for Grocery, 18% for Cosmetics
  const tax = Math.round(
    cartItems.reduce((acc, item) => {
      const price = item.product.discountPrice || item.product.price;
      const rate = item.product.category === 'Grocery' ? 0.05 : 0.18;
      return acc + price * item.quantity * rate;
    }, 0)
  );

  const grandTotal = Math.max(0, subtotal - discount + deliveryCharge + tax);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');

    const promo = AVAILABLE_COUPONS.find(c => c.code.toUpperCase() === couponInput.toUpperCase().trim());

    if (!promo) {
      setCouponError('Invalid promo code. Try ASHURGIFT or GLOWING.');
      return;
    }

    if (subtotal < promo.minOrderValue) {
      setCouponError(`Min order value of ₹${promo.minOrderValue} required to apply this code.`);
      return;
    }

    setActiveCoupon(promo);
    setCouponSuccess(`Success! '${promo.code}' applied. You saved ₹${promo.discountType === 'percentage' ? promo.discountValue + '%' : '₹' + promo.discountValue}`);
    setCouponInput('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.fullName.trim()) errors.fullName = 'Full Name is required';
    if (!formData.mobileNumber.trim()) errors.mobileNumber = 'Mobile Number is required';
    else if (!/^\+?([0-9]{2})?([0-9]{10})$/.test(formData.mobileNumber.replace(/[\s-]/g, ''))) {
      errors.mobileNumber = 'Enter a valid 10-digit mobile number';
    }
    if (!formData.email.trim()) errors.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Enter a valid email address';
    if (!formData.fullAddress.trim()) errors.fullAddress = 'Delivery address is required';
    if (!formData.district.trim()) errors.district = 'District is required';
    if (!formData.state.trim()) errors.state = 'State is required';
    if (!formData.pinCode.trim()) errors.pinCode = 'PIN Code is required';
    else if (!/^\d{6}$/.test(formData.pinCode)) errors.pinCode = 'Enter a valid 6-digit PIN code';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePlaceOrder = () => {
    if (cartItems.length === 0) return;
    if (!validateForm()) {
      window.scrollTo({ top: 300, behavior: 'smooth' });
      return;
    }

    // Compile order ID
    const orderId = `ASH-${Math.floor(100000 + Math.random() * 900000)}`;

    // Build the Order object
    const newOrder: Order = {
      id: orderId,
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      customerInfo: formData,
      items: cartItems,
      subtotal,
      discount,
      deliveryCharge,
      tax,
      grandTotal,
      status: 'Pending'
    };

    // Save order history globally
    onAddOrder(newOrder);

    // Build elegant WhatsApp message
    const formattedDate = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    
    let messageText = `🛍️ *NEW ORDER PLACED - ${orderId}* 🛍️\n`;
    messageText += `*Date:* ${formattedDate}\n\n`;
    
    messageText += `👤 *Customer Information:*\n`;
    messageText += `--------------------------------------\n`;
    messageText += `*Name:* ${formData.fullName}\n`;
    messageText += `*Mobile:* ${formData.mobileNumber}\n`;
    messageText += `*Email:* ${formData.email}\n`;
    messageText += `*Address:* ${formData.fullAddress}, ${formData.district}, ${formData.state} - ${formData.pinCode}\n`;
    if (formData.orderNotes?.trim()) {
      messageText += `*Notes:* ${formData.orderNotes}\n`;
    }
    messageText += `\n`;

    messageText += `🛒 *Items Ordered:*\n`;
    messageText += `--------------------------------------\n`;
    cartItems.forEach((item, idx) => {
      const price = item.product.discountPrice || item.product.price;
      messageText += `${idx + 1}. *${item.product.name}* (${item.product.brand})\n`;
      messageText += `   Qty: ${item.quantity}  |  Price: ₹${price}  |  Sub: ₹${price * item.quantity}\n`;
    });
    messageText += `\n`;

    messageText += `🧾 *Order Pricing Summary:*\n`;
    messageText += `--------------------------------------\n`;
    messageText += `*Subtotal:* ₹${subtotal}\n`;
    if (discount > 0) {
      messageText += `*Discount Applied:* -₹${discount} (${activeCoupon?.code})\n`;
    }
    messageText += `*Delivery Charges:* ${deliveryCharge === 0 ? 'FREE' : '₹' + deliveryCharge}\n`;
    messageText += `*Estimated GST:* ₹${tax}\n`;
    messageText += `*Grand Total Amount:* *₹${grandTotal}*\n\n`;

    messageText += `💬 *Payment Choice:* Cash on Delivery / UPI upon arrival\n`;
    messageText += `Please confirm my order and share delivery estimates. Thank you! 🌟`;

    // Encode text
    const encodedMessage = encodeURIComponent(messageText);
    
    // Open WhatsApp link (Hardcoded demo phone number)
    const whatsappUrl = `https://api.whatsapp.com/send?phone=919876543210&text=${encodedMessage}`;
    
    // Clear cart & route to dashboard to view order history
    onClearCart();
    window.open(whatsappUrl, '_blank');
    setCurrentView('dashboard');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-in fade-in duration-200">
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 mb-8 flex items-center gap-3">
        <ShoppingCart className="w-8 h-8 text-emerald-600" /> Checkout & Basket
      </h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-24 space-y-4 max-w-md mx-auto">
          <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-950/20 rounded-full flex items-center justify-center text-emerald-600 mx-auto">
            <ShoppingCart className="w-10 h-10" />
          </div>
          <h2 className="text-xl font-bold text-zinc-800 dark:text-zinc-200">Your basket is empty</h2>
          <p className="text-zinc-500 text-sm">Add some delicious organic groceries or beauty items to unlock WhatsApp ordering!</p>
          <button
            onClick={() => setCurrentView('shop')}
            className="px-6 py-2.5 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-all cursor-pointer"
          >
            Browse Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Cart items list + Customer info form */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Basket Section */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-bold text-lg text-zinc-800 dark:text-zinc-100">Review Basket ({cartItems.length} items)</h2>
                <button
                  onClick={onClearCart}
                  className="text-xs font-semibold text-rose-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear All
                </button>
              </div>

              {/* Items Table */}
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {cartItems.map((item) => {
                  const currentPrice = item.product.discountPrice || item.product.price;
                  return (
                    <div key={item.product.id} className="py-4 flex gap-4 items-center">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-16 h-16 object-cover rounded-xl border border-zinc-100 dark:border-zinc-800"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <h3 className="font-semibold text-sm text-zinc-800 dark:text-zinc-100 truncate">{item.product.name}</h3>
                            <p className="text-[10px] text-zinc-400 font-mono font-bold uppercase">{item.product.brand}</p>
                          </div>
                          <button
                            onClick={() => onRemoveItem(item.product.id)}
                            className="text-zinc-400 hover:text-rose-500 p-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors cursor-pointer"
                            title="Remove"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          {/* Local Quantity Selector */}
                          <div className="flex items-center border border-zinc-200 dark:border-zinc-700 rounded-lg overflow-hidden">
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, Math.max(1, item.quantity - 1))}
                              className="px-2 py-0.5 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm font-bold disabled:opacity-35 cursor-pointer"
                            >
                              -
                            </button>
                            <span className="px-3 text-xs font-bold text-zinc-800 dark:text-zinc-200">{item.quantity}</span>
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, Math.min(item.product.stock, item.quantity + 1))}
                              className="px-2 py-0.5 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm font-bold disabled:opacity-35 cursor-pointer"
                            >
                              +
                            </button>
                          </div>

                          {/* Price breakdown */}
                          <div className="text-right text-xs">
                            <span className="font-bold text-zinc-800 dark:text-zinc-100">₹{currentPrice * item.quantity}</span>
                            <p className="text-[10px] text-zinc-400">₹{currentPrice} each</p>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>

            </div>

            {/* Delivery Form Section */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
              <h2 className="font-bold text-lg text-zinc-800 dark:text-zinc-100 mb-6">Delivery & Contact Details</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Enter your first & last name"
                    className={`w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-zinc-100 ${
                      formErrors.fullName ? 'border-rose-400' : 'border-zinc-200 dark:border-zinc-800'
                    }`}
                  />
                  {formErrors.fullName && <p className="text-rose-500 text-[10px] mt-1">⚠️ {formErrors.fullName}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    name="mobileNumber"
                    value={formData.mobileNumber}
                    onChange={handleInputChange}
                    placeholder="10 digit mobile phone number"
                    className={`w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-zinc-100 ${
                      formErrors.mobileNumber ? 'border-rose-400' : 'border-zinc-200 dark:border-zinc-800'
                    }`}
                  />
                  {formErrors.mobileNumber && <p className="text-rose-500 text-[10px] mt-1">⚠️ {formErrors.mobileNumber}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="name@example.com"
                    className={`w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-zinc-100 ${
                      formErrors.email ? 'border-rose-400' : 'border-zinc-200 dark:border-zinc-800'
                    }`}
                  />
                  {formErrors.email && <p className="text-rose-500 text-[10px] mt-1">⚠️ {formErrors.email}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                    Full Delivery Address
                  </label>
                  <input
                    type="text"
                    name="fullAddress"
                    value={formData.fullAddress}
                    onChange={handleInputChange}
                    placeholder="Flat/House No, Building, Street Name, Colony"
                    className={`w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-zinc-100 ${
                      formErrors.fullAddress ? 'border-rose-400' : 'border-zinc-200 dark:border-zinc-800'
                    }`}
                  />
                  {formErrors.fullAddress && <p className="text-rose-500 text-[10px] mt-1">⚠️ {formErrors.fullAddress}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                    District
                  </label>
                  <input
                    type="text"
                    name="district"
                    value={formData.district}
                    onChange={handleInputChange}
                    placeholder="e.g. New Delhi"
                    className={`w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-zinc-100 ${
                      formErrors.district ? 'border-rose-400' : 'border-zinc-200 dark:border-zinc-800'
                    }`}
                  />
                  {formErrors.district && <p className="text-rose-500 text-[10px] mt-1">⚠️ {formErrors.district}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                    State
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    placeholder="e.g. Delhi"
                    className={`w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-zinc-100 ${
                      formErrors.state ? 'border-rose-400' : 'border-zinc-200 dark:border-zinc-800'
                    }`}
                  />
                  {formErrors.state && <p className="text-rose-500 text-[10px] mt-1">⚠️ {formErrors.state}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                    PIN Code (6 digits)
                  </label>
                  <input
                    type="text"
                    name="pinCode"
                    value={formData.pinCode}
                    onChange={handleInputChange}
                    placeholder="e.g. 110016"
                    className={`w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-zinc-100 ${
                      formErrors.pinCode ? 'border-rose-400' : 'border-zinc-200 dark:border-zinc-800'
                    }`}
                  />
                  {formErrors.pinCode && <p className="text-rose-500 text-[10px] mt-1">⚠️ {formErrors.pinCode}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                    Special Order Notes (Optional)
                  </label>
                  <textarea
                    name="orderNotes"
                    value={formData.orderNotes}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Instruction for courier, gate code, or specific requests..."
                    className="w-full p-2.5 text-sm bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-zinc-100 resize-none"
                  />
                </div>

              </div>

            </div>

          </div>

          {/* Right Column: Coupon apply + Price breakdown + Place order summary */}
          <div className="lg:col-span-5 space-y-6 sticky top-28">
            
            {/* Promo Code Card */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-100 uppercase tracking-wide mb-4 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-emerald-500" /> Apply Promo Code
              </h3>
              
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Try ASHURGIFT or GLOWING"
                  className="bg-zinc-50 dark:bg-zinc-855 border border-zinc-200 dark:border-zinc-700/80 px-3 py-2 text-sm rounded-xl focus:outline-none focus:border-emerald-500 dark:text-zinc-100 flex-1 min-w-0"
                />
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </form>

              {couponError && <p className="text-xs text-rose-500 mt-2">❌ {couponError}</p>}
              {couponSuccess && <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2">✓ {couponSuccess}</p>}

              {/* Suggestions */}
              <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 space-y-2">
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Available Coupons:</p>
                <div className="grid grid-cols-1 gap-2">
                  {AVAILABLE_COUPONS.map(cop => (
                    <button
                      key={cop.code}
                      onClick={() => {
                        setCouponInput(cop.code);
                        setCouponError('');
                      }}
                      className="text-left text-xs p-2 bg-zinc-50 dark:bg-zinc-800/40 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/20 border border-dashed border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 transition-all flex items-start gap-2 cursor-pointer"
                    >
                      <Gift className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">{cop.code}</span>
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400">{cop.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Price details breakdown */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-base text-zinc-800 dark:text-zinc-100">Price Summary</h3>
              
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span>Cart Subtotal</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">₹{subtotal}</span>
                </div>
                
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span className="flex items-center gap-1">Discount Applied ({activeCoupon?.code})</span>
                    <span className="font-bold">-₹{discount}</span>
                  </div>
                )}

                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span>Delivery Charges</span>
                  {deliveryCharge === 0 ? (
                    <span className="text-emerald-600 font-bold">FREE Delivery</span>
                  ) : (
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">₹{deliveryCharge}</span>
                  )}
                </div>

                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span className="flex items-center gap-1.5">
                    Estimated GST
                    <span className="group relative cursor-help">
                      <HelpCircle className="w-3.5 h-3.5 text-zinc-400" />
                      <span className="absolute bottom-full left-1/2 -translate-x-1/2 bg-zinc-800 text-white text-[9px] px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20">
                        Grocery: 5% | Cosmetics: 18%
                      </span>
                    </span>
                  </span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">₹{tax}</span>
                </div>

                {/* Free shipping progression indicator */}
                {subtotal < 499 && (
                  <div className="p-2.5 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 rounded-xl text-[11px] flex items-center gap-1.5 mt-2">
                    <Truck className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>Add <strong className="font-bold">₹{499 - subtotal}</strong> more to unlock <strong className="font-bold">FREE Shipping!</strong></span>
                  </div>
                )}
              </div>

              {/* Grand Total */}
              <div className="pt-4 border-t border-zinc-150 dark:border-zinc-800/80 flex justify-between items-baseline">
                <span className="font-extrabold text-zinc-800 dark:text-zinc-100">Grand Total</span>
                <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">₹{grandTotal}</span>
              </div>

              {/* Place Order CTA Button */}
              <button
                onClick={handlePlaceOrder}
                className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-600/10 hover:shadow-emerald-500/30 transition-all cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
              >
                <PhoneCall className="w-4 h-4" /> Place Order via WhatsApp <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex justify-center items-center gap-1 text-[10px] text-zinc-400 font-mono">
                <ShieldCheck className="w-4 h-4 text-emerald-500" /> Secure Order Compilation
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
