// Mock data for development when Ecwid API is not available
import { EcwidCategory, EcwidProduct } from './ecwid';

export const mockCategories: EcwidCategory[] = [
  {
    id: 1,
    name: 'Solo Play',
    description: 'Personal pleasure products for individual enjoyment',
    enabled: true,
    productCount: 879,
    url: '/categories/solo-play'
  },
  {
    id: 2,
    name: "Couple's Connection",
    description: 'Enhance intimacy with products designed for couples',
    enabled: true,
    productCount: 122,
    url: '/categories/couples-connection'
  },
  {
    id: 3,
    name: 'Queer & Proud',
    description: 'Inclusive products celebrating all identities',
    enabled: true,
    productCount: 83,
    url: '/categories/queer-proud'
  },
  {
    id: 4,
    name: 'Backdoor Adventures',
    description: 'Specialized products for anal play',
    enabled: true,
    productCount: 138,
    url: '/categories/backdoor-adventures'
  },
  {
    id: 5,
    name: 'Fantasy & Roleplay',
    description: 'Costumes and accessories for fantasy play',
    enabled: true,
    productCount: 42,
    url: '/categories/fantasy-roleplay'
  },
  {
    id: 6,
    name: 'Pleasure Essentials',
    description: 'Lubricants, cleaners, and care products',
    enabled: true,
    productCount: 79,
    url: '/categories/pleasure-essentials'
  }
];

export const mockProducts: EcwidProduct[] = [
  {
    id: 1,
    name: 'Premium Silicone Vibrator',
    description: 'Luxurious silicone vibrator with multiple settings for ultimate pleasure.',
    price: 89.99,
    compareToPrice: 119.99,
    sku: 'PSV-001',
    enabled: true,
    inStock: true,
    categoryIds: [1],
    defaultCategoryId: 1,
    imageUrl: '/placeholder-product.jpg',
    url: '/products/premium-silicone-vibrator'
  },
  {
    id: 2,
    name: 'Couple\'s Massage Kit',
    description: 'Complete massage kit with oils and accessories for intimate moments.',
    price: 45.50,
    sku: 'CMK-002',
    enabled: true,
    inStock: true,
    categoryIds: [2],
    defaultCategoryId: 2,
    imageUrl: '/placeholder-product.jpg',
    url: '/products/couples-massage-kit'
  },
  {
    id: 3,
    name: 'Rainbow Pride Dildo',
    description: 'Body-safe silicone dildo in beautiful rainbow colors.',
    price: 65.00,
    sku: 'RPD-003',
    enabled: true,
    inStock: true,
    categoryIds: [3],
    defaultCategoryId: 3,
    imageUrl: '/placeholder-product.jpg',
    url: '/products/rainbow-pride-dildo'
  },
  {
    id: 4,
    name: 'Beginner Anal Kit',
    description: 'Perfect starter kit with different sizes and premium lubricant.',
    price: 39.99,
    compareToPrice: 55.99,
    sku: 'BAK-004',
    enabled: true,
    inStock: true,
    categoryIds: [4],
    defaultCategoryId: 4,
    imageUrl: '/placeholder-product.jpg',
    url: '/products/beginner-anal-kit'
  },
  {
    id: 5,
    name: 'Nurse Fantasy Costume',
    description: 'Complete nurse costume with accessories for roleplay.',
    price: 75.00,
    sku: 'NFC-005',
    enabled: true,
    inStock: true,
    categoryIds: [5],
    defaultCategoryId: 5,
    imageUrl: '/placeholder-product.jpg',
    url: '/products/nurse-fantasy-costume'
  },
  {
    id: 6,
    name: 'Premium Lubricant Set',
    description: 'Collection of high-quality lubricants for all types of play.',
    price: 29.99,
    sku: 'PLS-006',
    enabled: true,
    inStock: true,
    categoryIds: [6],
    defaultCategoryId: 6,
    imageUrl: '/placeholder-product.jpg',
    url: '/products/premium-lubricant-set'
  },
  {
    id: 7,
    name: 'Wireless Remote Vibrator',
    description: 'Discreet wireless vibrator with smartphone app control.',
    price: 129.99,
    sku: 'WRV-007',
    enabled: true,
    inStock: true,
    categoryIds: [1],
    defaultCategoryId: 1,
    imageUrl: '/placeholder-product.jpg',
    url: '/products/wireless-remote-vibrator'
  },
  {
    id: 8,
    name: 'Couple\'s Game Collection',
    description: 'Fun games and activities to spice up your relationship.',
    price: 35.00,
    sku: 'CGC-008',
    enabled: true,
    inStock: true,
    categoryIds: [2],
    defaultCategoryId: 2,
    imageUrl: '/placeholder-product.jpg',
    url: '/products/couples-game-collection'
  }
];

// Development mode API client that uses mock data
export class MockEcwidClient {
  async getCategories(): Promise<EcwidCategory[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockCategories;
  }

  async getCategory(categoryId: number): Promise<EcwidCategory> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const category = mockCategories.find(cat => cat.id === categoryId);
    if (!category) {
      throw new Error(`Category ${categoryId} not found`);
    }
    return category;
  }

  async getProducts(params: {
    categoryId?: number;
    limit?: number;
    offset?: number;
    enabled?: boolean;
    inStock?: boolean;
  } = {}) {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let filteredProducts = mockProducts;
    
    if (params.categoryId) {
      filteredProducts = filteredProducts.filter(product => 
        product.categoryIds.includes(params.categoryId!)
      );
    }
    
    if (params.enabled !== undefined) {
      filteredProducts = filteredProducts.filter(product => 
        product.enabled === params.enabled
      );
    }
    
    if (params.inStock !== undefined) {
      filteredProducts = filteredProducts.filter(product => 
        product.inStock === params.inStock
      );
    }
    
    const offset = params.offset || 0;
    const limit = params.limit || 20;
    const items = filteredProducts.slice(offset, offset + limit);
    
    return {
      total: filteredProducts.length,
      count: items.length,
      offset,
      limit,
      items
    };
  }

  async getProduct(productId: number): Promise<EcwidProduct> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const product = mockProducts.find(p => p.id === productId);
    if (!product) {
      throw new Error(`Product ${productId} not found`);
    }
    return product;
  }

  async searchProducts(query: string, params: {
    categoryId?: number;
    limit?: number;
    offset?: number;
  } = {}) {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let filteredProducts = mockProducts.filter(product =>
      product.name.toLowerCase().includes(query.toLowerCase()) ||
      product.description.toLowerCase().includes(query.toLowerCase())
    );
    
    if (params.categoryId) {
      filteredProducts = filteredProducts.filter(product => 
        product.categoryIds.includes(params.categoryId!)
      );
    }
    
    const offset = params.offset || 0;
    const limit = params.limit || 20;
    const items = filteredProducts.slice(offset, offset + limit);
    
    return {
      total: filteredProducts.length,
      count: items.length,
      offset,
      limit,
      items
    };
  }
}