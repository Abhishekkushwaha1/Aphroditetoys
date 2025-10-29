'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getEcwidClient, EcwidCategory, isDevelopmentMode, isEcwidConfigured } from '@/lib/ecwid';
import { MockEcwidClient, mockCategories } from '@/lib/mock-data';

interface CategoryNavigationProps {
  selectedCategoryId?: number;
  onCategorySelect?: (categoryId: number | null) => void;
}

export default function CategoryNavigation({ 
  selectedCategoryId, 
  onCategorySelect 
}: CategoryNavigationProps) {
  const [categories, setCategories] = useState<EcwidCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        
        let fetchedCategories: EcwidCategory[];
        
        // Use mock data in development if Ecwid is not configured or fails
        if (isDevelopmentMode && !isEcwidConfigured()) {
          console.warn('Ecwid not configured, using mock data');
          const mockClient = new MockEcwidClient();
          fetchedCategories = await mockClient.getCategories();
        } else {
          try {
            const ecwidClient = getEcwidClient();
            fetchedCategories = await ecwidClient.getCategories();
          } catch (apiError) {
            console.error('Ecwid API failed, falling back to mock data:', apiError);
            if (isDevelopmentMode) {
              const mockClient = new MockEcwidClient();
              fetchedCategories = await mockClient.getCategories();
              setError('Using demo data - Configure Ecwid credentials for real data');
            } else {
              throw apiError;
            }
          }
        }
        
        // Filter and sort categories
        const enabledCategories = fetchedCategories
          .filter(cat => cat.enabled && cat.productCount > 0)
          .sort((a, b) => a.name.localeCompare(b.name));
        
        setCategories(enabledCategories);
        if (!error) setError(null);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError('Failed to load categories');
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="w-full bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 py-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-6 bg-gray-200 rounded animate-pulse w-24"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-red-50 border-b border-red-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  const handleCategoryClick = (categoryId: number | null) => {
    if (onCategorySelect) {
      onCategorySelect(categoryId);
    }
  };

  return (
    <nav className="w-full bg-white shadow-sm border-b sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-8 overflow-x-auto py-4">
          {/* All Products */}
          <button
            onClick={() => handleCategoryClick(null)}
            className={`whitespace-nowrap py-2 px-3 text-sm font-medium rounded-md transition-colors ${
              !selectedCategoryId
                ? 'bg-pink-100 text-pink-800 border border-pink-200'
                : 'text-gray-700 hover:text-pink-600 hover:bg-pink-50'
            }`}
          >
            All Products
          </button>

          {/* Category buttons */}
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              className={`whitespace-nowrap py-2 px-3 text-sm font-medium rounded-md transition-colors ${
                selectedCategoryId === category.id
                  ? 'bg-pink-100 text-pink-800 border border-pink-200'
                  : 'text-gray-700 hover:text-pink-600 hover:bg-pink-50'
              }`}
            >
              {category.name}
              <span className="ml-2 text-xs text-gray-500">
                ({category.productCount})
              </span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}

// Category card component for more detailed category display
interface CategoryCardProps {
  category: EcwidCategory;
  onClick?: () => void;
}

export function CategoryCard({ category, onClick }: CategoryCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 cursor-pointer overflow-hidden group"
    >
      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-pink-600 transition-colors">
          {category.name}
        </h3>
        {category.description && (
          <p className="mt-2 text-sm text-gray-600 line-clamp-2">
            {category.description}
          </p>
        )}
        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm text-gray-500">
            {category.productCount} {category.productCount === 1 ? 'product' : 'products'}
          </span>
          <div className="flex items-center text-pink-600 text-sm font-medium group-hover:text-pink-700">
            Explore
            <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

// Category grid for home page
interface CategoryGridProps {
  onCategorySelect?: (categoryId: number) => void;
}

export function CategoryGrid({ onCategorySelect }: CategoryGridProps) {
  const [categories, setCategories] = useState<EcwidCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        let fetchedCategories: EcwidCategory[];
        
        // Use mock data in development if Ecwid is not configured or fails
        if (isDevelopmentMode && !isEcwidConfigured()) {
          const mockClient = new MockEcwidClient();
          fetchedCategories = await mockClient.getCategories();
        } else {
          try {
            const ecwidClient = getEcwidClient();
            fetchedCategories = await ecwidClient.getCategories();
          } catch (apiError) {
            console.error('Ecwid API failed, using mock data:', apiError);
            if (isDevelopmentMode) {
              const mockClient = new MockEcwidClient();
              fetchedCategories = await mockClient.getCategories();
            } else {
              throw apiError;
            }
          }
        }
        
        // Filter and sort categories - show main categories with most products
        const mainCategories = fetchedCategories
          .filter(cat => cat.enabled && cat.productCount > 0 && !cat.parentId)
          .sort((a, b) => b.productCount - a.productCount)
          .slice(0, 6); // Show top 6 categories
        
        setCategories(mainCategories);
      } catch (err) {
        console.error('Error fetching categories:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-gray-200 rounded-lg h-32 animate-pulse"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {categories.map((category) => (
        <CategoryCard
          key={category.id}
          category={category}
          onClick={() => onCategorySelect && onCategorySelect(category.id)}
        />
      ))}
    </div>
  );
}