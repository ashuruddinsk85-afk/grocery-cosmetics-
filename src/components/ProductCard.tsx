import React, { useState } from 'react';
import { Star, Heart, ShoppingBag, Eye, Check, AlertCircle } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
  onViewDetails: (product: Product) => void;
  key?: string | number;
}

export default function ProductCard({
  product,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  isWishlisted,
  onViewDetails,
}: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const discountPercent = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const currentPrice = product.discountPrice || product.price;
  const isOutOfStock = product.stock <= 0;

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (quantity < product.stock) {
      setQuantity(prev => prev + 1);
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    onAddToCart(product, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  const handleBuyNowClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    onBuyNow(product, quantity);
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleWishlist(product);
  };

  return (
    <div 
      onClick={() => onViewDetails(product)}
      className="group relative bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col h-full cursor-pointer"
    >
      {/* Badges & Wishlist Trigger */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-10 pointer-events-none">
        <div className="flex flex-col gap-1.5 pointer-events-auto">
          {discountPercent > 0 && (
            <span className="bg-rose-500 text-white font-bold text-[10px] tracking-wide uppercase px-2.5 py-1 rounded-full shadow-md shadow-rose-500/10">
              Save {discountPercent}%
            </span>
          )}
          {product.isNewArrival && (
            <span className="bg-emerald-600 text-white font-bold text-[10px] tracking-wide uppercase px-2.5 py-1 rounded-full shadow-md shadow-emerald-600/10">
              New
            </span>
          )}
          {product.isFlashSale && (
            <span className="bg-amber-500 text-white font-bold text-[10px] tracking-wide uppercase px-2.5 py-1 rounded-full shadow-md shadow-amber-500/10">
              Flash
            </span>
          )}
        </div>
        
        {/* Wishlist Button */}
        <button
          onClick={handleWishlistClick}
          className={`pointer-events-auto p-2 rounded-2xl border transition-all duration-300 cursor-pointer ${
            isWishlisted 
              ? 'bg-rose-50 border-rose-100 dark:bg-rose-950/30 dark:border-rose-900/40 text-rose-500 shadow-md shadow-rose-500/10 scale-110' 
              : 'bg-white/80 backdrop-blur-md border-gray-100 dark:bg-zinc-800/80 dark:border-zinc-700/80 text-zinc-400 dark:text-zinc-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20'
          }`}
          title="Add to Wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Product Image Area */}
      <div className="relative w-full pt-[95%] bg-zinc-50 dark:bg-zinc-800/30 overflow-hidden shrink-0">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm text-zinc-800 dark:text-zinc-100 font-semibold text-xs py-2 px-3.5 rounded-2xl shadow-lg flex items-center gap-1.5 transform translate-y-3 group-hover:translate-y-0 transition-transform duration-300">
            <Eye className="w-3.5 h-3.5 text-emerald-500" /> View Details
          </span>
        </div>
      </div>

      {/* Product Content info */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        
        {/* Title, Brand, Category details */}
        <div>
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-[10px] font-bold tracking-wider text-emerald-600 dark:text-emerald-400 uppercase font-mono">
              {product.brand}
            </span>
            <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 px-2 py-0.5 rounded-md">
              {product.subcategory}
            </span>
          </div>
          
          <h3 className="font-semibold text-zinc-800 dark:text-zinc-100 text-sm leading-tight line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            {product.name}
          </h3>
          
          <p className="text-zinc-400 dark:text-zinc-500 text-xs mt-1.5 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Pricing, Rating, Stock and Controls */}
        <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 space-y-4">
          
          {/* Rating & Stock Line */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1 text-amber-500">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span className="font-bold text-zinc-700 dark:text-zinc-300">{product.rating}</span>
              <span className="text-zinc-400">({product.reviewsCount})</span>
            </div>
            
            {/* Stock status indicator */}
            <div className="flex items-center gap-1">
              {isOutOfStock ? (
                <span className="text-rose-500 dark:text-rose-400 font-medium flex items-center gap-0.5">
                  <AlertCircle className="w-3 h-3" /> Out of Stock
                </span>
              ) : product.stock < 10 ? (
                <span className="text-amber-500 dark:text-amber-400 font-medium">
                  Only {product.stock} left!
                </span>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  In Stock
                </span>
              )}
            </div>
          </div>

          {/* Pricing area */}
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-zinc-900 dark:text-zinc-100">
              ₹{currentPrice}
            </span>
            {product.discountPrice && (
              <span className="text-xs text-zinc-400 dark:text-zinc-500 line-through">
                ₹{product.price}
              </span>
            )}
          </div>

          {/* Quantity selector & Interactive buttons */}
          <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
            {!isOutOfStock && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">Qty:</span>
                <div className="flex items-center border border-zinc-200 dark:border-zinc-700 rounded-xl bg-zinc-50/50 dark:bg-zinc-800/30 overflow-hidden">
                  <button
                    onClick={handleDecrement}
                    disabled={quantity <= 1}
                    className="px-2.5 py-1 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-750 transition-colors disabled:opacity-30 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-bold text-zinc-800 dark:text-zinc-200 min-w-[20px] text-center select-none">
                    {quantity}
                  </span>
                  <button
                    onClick={handleIncrement}
                    disabled={quantity >= product.stock}
                    className="px-2.5 py-1 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-750 transition-colors disabled:opacity-30 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleAddToCartClick}
                disabled={isOutOfStock}
                className={`py-2 px-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  justAdded
                    ? 'bg-emerald-600 text-white scale-95 shadow-md shadow-emerald-600/10'
                    : 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/40 disabled:bg-zinc-100 disabled:border-zinc-100 disabled:text-zinc-400'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Added
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
                  </>
                )}
              </button>
              
              <button
                onClick={handleBuyNowClick}
                disabled={isOutOfStock}
                className="py-2 px-2 text-xs font-bold rounded-xl text-white bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-600 dark:hover:bg-emerald-500 shadow-md hover:shadow-lg hover:shadow-emerald-500/15 disabled:bg-zinc-200 disabled:text-zinc-400 dark:disabled:bg-zinc-800 transition-all cursor-pointer"
              >
                Buy Now
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
