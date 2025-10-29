'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Heart, Eye, Star, ExternalLink } from 'lucide-react';
import { 
  EcwidProduct, 
  formatPrice, 
  getProductImageUrl, 
  isProductOnSale, 
  calculateDiscount 
} from '@/lib/ecwid';
import { BuyNowButton } from '@/components/WorkingEcwidIntegration';

interface ProductCardProps {
  product: EcwidProduct;
  onQuickView?: (product: EcwidProduct) => void;
  className?: string;
}

export default function ProductCard({ 
  product, 
  onQuickView, 
  className = '' 
}: ProductCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const storeId = process.env.NEXT_PUBLIC_ECWID_STORE_ID || '';

  const handleViewProduct = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Navigate to our internal product page
    window.open(`/product/${product.id}`, '_blank');
  };

  // Note: removed unused direct/popup helpers. "Buy Now" now uses `BuyNowButton` to go to Ecwid store directly.

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) {
      onQuickView(product);
    }
  };

  const imageUrl = getProductImageUrl(product) || null;
  const onSale = isProductOnSale(product);
  const discount = calculateDiscount(product);

  return (
    <div className={`group relative bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden ${className}`}>
      {/* Sale badge */}
      {onSale && (
        <div className="absolute top-2 left-2 z-10 bg-red-500 text-white px-2 py-1 rounded-md text-xs font-semibold">
          -{discount}%
        </div>
      )}

      {/* Stock status */}
      {!product.inStock && (
        <div className="absolute top-2 right-2 z-10 bg-gray-500 text-white px-2 py-1 rounded-md text-xs font-semibold">
          Out of Stock
        </div>
      )}

      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">No image</div>
        )}

        {/* Overlay actions */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex space-x-2">
            <button
              onClick={handleQuickView}
              className="bg-white text-gray-800 p-2 rounded-full hover:bg-gray-100 transition-colors"
              title="Quick View"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={handleWishlist}
              className={`p-2 rounded-full transition-colors ${
                isWishlisted 
                  ? 'bg-red-500 text-white' 
                  : 'bg-white text-gray-800 hover:bg-gray-100'
              }`}
              title="Add to Wishlist"
            >
              <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 mb-2 group-hover:text-pink-600 transition-colors">
          {product.name}
        </h3>

        {/* Rating placeholder - you can implement actual ratings */}
        <div className="flex items-center mb-2">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
          ))}
          <span className="ml-2 text-sm text-gray-600">(24 reviews)</span>
        </div>

        {/* Price */}
        <div className="flex items-center space-x-2 mb-4">
          <span className="text-xl font-bold text-gray-900">
            {formatPrice(product.price)}
          </span>
          {onSale && product.compareToPrice && (
            <span className="text-sm text-gray-500 line-through">
              {formatPrice(product.compareToPrice)}
            </span>
          )}
        </div>

        {/* Quantity selector */}
        <div className="flex items-center space-x-2 mb-4">
          <label className="text-sm font-medium text-gray-700">Qty:</label>
          <select
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
            disabled={!product.inStock}
          >
            {[...Array(10)].map((_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </div>

        {/* Action buttons */}
        <div className="space-y-2">
          <BuyNowButton
            productId={product.id}
            className="w-full bg-pink-600 text-white py-2 px-4 rounded-md hover:bg-pink-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium flex items-center justify-center"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Buy Now
          </BuyNowButton>
          
          <button
            onClick={handleViewProduct}
            disabled={!product.inStock}
            className="w-full bg-white text-pink-600 border border-pink-600 py-2 px-4 rounded-md hover:bg-pink-50 transition-colors disabled:bg-gray-100 disabled:border-gray-400 disabled:text-gray-400 disabled:cursor-not-allowed font-medium flex items-center justify-center"
          >
            <Eye className="w-4 h-4 mr-2" />
            View Details
          </button>
        </div>
      </div>
    </div>
  );
}

// Product Grid Component
interface ProductGridProps {
  products: EcwidProduct[];
  loading?: boolean;
  onQuickView?: (product: EcwidProduct) => void;
}

export function ProductGrid({ products, loading = false, onQuickView }: ProductGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="bg-gray-200 rounded-lg h-96 animate-pulse"></div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">🔍</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
        <p className="text-gray-600">Try adjusting your filters or search terms.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onQuickView={onQuickView}
        />
      ))}
    </div>
  );
}