import React, { useState, useEffect } from 'react';
import { Star, Heart, ShoppingBag, ArrowLeft, Shield, Sparkles, RefreshCw, Eye, MessageSquare } from 'lucide-react';
import { Product, Review } from '../types';
import ProductCard from './ProductCard';

interface ProductDetailsViewProps {
  product: Product;
  allProducts: Product[];
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
  onViewProduct: (product: Product) => void;
}

export default function ProductDetailsView({
  product,
  allProducts,
  onBack,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  isWishlisted,
  onViewProduct,
}: ProductDetailsViewProps) {
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'ingredients' | 'reviews'>('details');
  const [selectedImage, setSelectedImage] = useState(product.image);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    setSelectedImage(product.image);
    setQuantity(1);
    
    // Generate realistic custom reviews based on product details
    const commentsPool = [
      "Absolutely love this product! Surpassed my expectations.",
      "High quality, authentic feel. Extremely satisfied.",
      "Very fast shipping and premium packaging. Recommended!",
      "An essential part of my daily routine now. Outstanding.",
      "Great value for money, will definitely purchase again.",
      "Excellent quality! Smells/tastes amazing and works great.",
      "The brand delivers exactly what they promise. Five stars."
    ];
    
    const usersPool = ["Anjali Sharma", "Vikram Patel", "Rohan Das", "Priya Sen", "Deepak Gupta", "Meera Nair", "Sonia Verma"];
    
    const productReviews: Review[] = Array.from({ length: 3 }, (_, i) => {
      const userIndex = (product.id.charCodeAt(0) + i) % usersPool.length;
      const commentIndex = (product.id.charCodeAt(1) + i) % commentsPool.length;
      const rating = (product.id.charCodeAt(2) + i) % 2 === 0 ? 5 : 4;
      const date = new Date();
      date.setDate(date.getDate() - (i * 4 + 2));
      
      return {
        id: `r-${product.id}-${i}`,
        userName: usersPool[userIndex],
        rating,
        comment: commentsPool[commentIndex],
        date: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      };
    });
    
    setReviews(productReviews);
  }, [product]);

  const discountPercent = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const currentPrice = product.discountPrice || product.price;
  const isOutOfStock = product.stock <= 0;

  // Find up to 4 related products in the same subcategory/category
  const relatedProducts = allProducts
    .filter(p => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-in fade-in duration-200">
      
      {/* Back Button */}
      <button
        onClick={onBack}
        className="mb-8 flex items-center gap-2 text-sm font-semibold text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Shop
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Side: Product Images */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative bg-zinc-50 dark:bg-zinc-800/30 rounded-3xl overflow-hidden aspect-square border border-zinc-150 dark:border-zinc-800">
            {discountPercent > 0 && (
              <span className="absolute top-4 left-4 bg-rose-500 text-white font-bold text-xs tracking-wide uppercase px-3 py-1 rounded-full z-10">
                Save {discountPercent}%
              </span>
            )}
            <img
              src={selectedImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Thumbnail Gallery (using filters/variants or detail zooms of the main product) */}
          <div className="grid grid-cols-4 gap-3">
            {[
              product.image,
              `${product.image}&blur=1`,
              product.image,
              product.image
            ].map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(product.image)}
                className={`aspect-square rounded-2xl overflow-hidden bg-zinc-50 dark:bg-zinc-800/30 border transition-all cursor-pointer ${
                  idx === 0 ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-zinc-200 dark:border-zinc-700 hover:border-emerald-500'
                }`}
              >
                <img src={product.image} alt="Thumbnail" className={`w-full h-full object-cover ${idx === 1 ? 'sepia-[20%]' : idx === 2 ? 'saturate-150' : idx === 3 ? 'brightness-110' : ''}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Product Buying Panel */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            
            {/* Category / Brand / Tags */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold tracking-widest text-emerald-600 dark:text-emerald-400 uppercase font-mono bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                {product.brand}
              </span>
              <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-medium px-2.5 py-1 rounded-lg">
                Category: {product.category}
              </span>
              <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-medium px-2.5 py-1 rounded-lg">
                {product.subcategory}
              </span>
            </div>

            {/* Product Title */}
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              {product.name}
            </h1>

            {/* Star Rating & Fast Specs summary */}
            <div className="flex items-center gap-4 text-sm pb-2 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-4 h-4 fill-current" />
                <span className="font-bold text-zinc-800 dark:text-zinc-200">{product.rating}</span>
                <span className="text-zinc-400">({product.reviewsCount} reviews)</span>
              </div>
              <span className="text-zinc-300">|</span>
              <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
                {isOutOfStock ? (
                  <span className="text-rose-500 font-semibold flex items-center gap-1">
                    ● Out of Stock
                  </span>
                ) : (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    ● In Stock ({product.stock} items remaining)
                  </span>
                )}
              </div>
            </div>

            {/* Pricing Section */}
            <div className="space-y-1">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100">
                  ₹{currentPrice}
                </span>
                {product.discountPrice && (
                  <span className="text-base text-zinc-400 line-through">
                    ₹{product.price}
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400">Inclusive of all local goods and services taxes (GST)</p>
            </div>

            {/* Product Short Description */}
            <p className="text-zinc-600 dark:text-zinc-300 text-sm leading-relaxed">
              {product.description}
            </p>

            {/* Quantity Selector & Checkout Action Elements */}
            {!isOutOfStock && (
              <div className="pt-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-zinc-600 dark:text-zinc-300">Quantity:</span>
                  <div className="flex items-center border border-zinc-200 dark:border-zinc-700 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 overflow-hidden">
                    <button
                      onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                      disabled={quantity <= 1}
                      className="px-3 py-2 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors disabled:opacity-30 font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-4 font-bold text-zinc-800 dark:text-zinc-100 text-sm min-w-[30px] text-center select-none">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(prev => Math.min(product.stock, prev + 1))}
                      disabled={quantity >= product.stock}
                      className="px-3 py-2 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors disabled:opacity-30 font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex-1 flex gap-3">
                  <button
                    onClick={() => onAddToCart(product, quantity)}
                    className="flex-1 py-3 px-6 rounded-2xl font-bold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/40 flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" /> Add to Cart
                  </button>
                  
                  <button
                    onClick={() => onBuyNow(product, quantity)}
                    className="flex-1 py-3 px-6 rounded-2xl font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/10 hover:shadow-emerald-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Buy It Now
                  </button>

                  {/* Wishlist Button */}
                  <button
                    onClick={() => onToggleWishlist(product)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                      isWishlisted
                        ? 'bg-rose-50 border-rose-100 dark:bg-rose-950/20 dark:border-rose-900/30 text-rose-500'
                        : 'bg-zinc-50 border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-400 dark:text-zinc-300 hover:text-rose-500'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>
            )}

            {/* Quick trust metrics */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-zinc-100 dark:border-zinc-800 text-center text-xs text-zinc-500 dark:text-zinc-400">
              <div className="space-y-1">
                <Shield className="w-4 h-4 mx-auto text-emerald-500" />
                <p className="font-semibold text-zinc-800 dark:text-zinc-200">Genuine Brand</p>
                <p className="text-[10px]">100% Quality Certified</p>
              </div>
              <div className="space-y-1">
                <RefreshCw className="w-4 h-4 mx-auto text-emerald-500" />
                <p className="font-semibold text-zinc-800 dark:text-zinc-200">Easy Returns</p>
                <p className="text-[10px]">7-Day Return Window</p>
              </div>
              <div className="space-y-1">
                <Sparkles className="w-4 h-4 mx-auto text-emerald-500" />
                <p className="font-semibold text-zinc-800 dark:text-zinc-200">Fresh Stock</p>
                <p className="text-[10px]">Long Expiry Guaranteed</p>
              </div>
            </div>

          </div>

          {/* Details / Ingredients / Reviews Tab System */}
          <div className="pt-8 border-t border-zinc-100 dark:border-zinc-800/80">
            <div className="flex border-b border-zinc-200 dark:border-zinc-800">
              <button
                onClick={() => setActiveTab('details')}
                className={`py-2 px-4 text-sm font-semibold border-b-2 -mb-[2px] transition-all cursor-pointer ${
                  activeTab === 'details' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-zinc-400 hover:text-zinc-600'
                }`}
              >
                Specifications
              </button>
              {product.category === 'Cosmetics' && product.ingredients && (
                <button
                  onClick={() => setActiveTab('ingredients')}
                  className={`py-2 px-4 text-sm font-semibold border-b-2 -mb-[2px] transition-all cursor-pointer ${
                    activeTab === 'ingredients' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-zinc-400 hover:text-zinc-600'
                  }`}
                >
                  Ingredients
                </button>
              )}
              <button
                onClick={() => setActiveTab('reviews')}
                className={`py-2 px-4 text-sm font-semibold border-b-2 -mb-[2px] transition-all cursor-pointer ${
                  activeTab === 'reviews' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-zinc-400 hover:text-zinc-600'
                }`}
              >
                Reviews ({reviews.length})
              </button>
            </div>

            <div className="py-5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              {activeTab === 'details' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <tbody>
                      {Object.entries(product.specifications).map(([key, val]) => (
                        <tr key={key} className="border-b border-zinc-100 dark:border-zinc-800/50">
                          <td className="py-2.5 font-semibold text-zinc-500 dark:text-zinc-400 w-1/3">{key}</td>
                          <td className="py-2.5 text-zinc-800 dark:text-zinc-100">{val}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'ingredients' && (
                <p className="text-zinc-600 dark:text-zinc-400 italic">
                  {product.ingredients}
                </p>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="border-b border-zinc-100 dark:border-zinc-800/40 pb-4">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-zinc-800 dark:text-zinc-200">{rev.userName}</span>
                        <span className="text-xs text-zinc-400">{rev.date}</span>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-500 mb-2">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                      <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Related Products Section */}
      <div className="mt-16 pt-12 border-t border-zinc-150 dark:border-zinc-850">
        <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mb-8 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-500" /> Frequently Bought Together
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {relatedProducts.map(prod => (
            <ProductCard
              key={prod.id}
              product={prod}
              onAddToCart={onAddToCart}
              onBuyNow={onBuyNow}
              onToggleWishlist={onToggleWishlist}
              isWishlisted={isWishlisted}
              onViewDetails={onViewProduct}
            />
          ))}
        </div>
      </div>

    </div>
  );
}
