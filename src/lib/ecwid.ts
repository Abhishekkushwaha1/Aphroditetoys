import axios from 'axios';

// Ecwid API Configuration
const ECWID_STORE_ID = process.env.NEXT_PUBLIC_ECWID_STORE_ID;
const ECWID_PUBLIC_TOKEN = process.env.NEXT_PUBLIC_ECWID_PUBLIC_TOKEN;
const ECWID_API_BASE = `https://app.ecwid.com/api/v3/${ECWID_STORE_ID}`;

// Types for Ecwid API responses
export interface EcwidCategory {
  id: number;
  name: string;
  description?: string;
  enabled: boolean;
  parentId?: number;
  productCount: number;
  url?: string;
}

export interface EcwidProduct {
  id: number;
  name: string;
  description: string;
  price: number;
  compareToPrice?: number;
  sku: string;
  enabled: boolean;
  inStock: boolean;
  categoryIds: number[];
  defaultCategoryId: number;
  imageUrl?: string;
  galleryImages?: Array<{
    id: string;
    url: string;
    alt?: string;
  }>;
  options?: Array<{
    name: string;
    type: string;
    values: Array<{
      name: string;
      priceModifier?: number;
    }>;
  }>;
  weight?: number;
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
  };
  url?: string;
}

export interface EcwidApiResponse<T> {
  total: number;
  count: number;
  offset: number;
  limit: number;
  items: T[];
}

// API client for Ecwid
class EcwidClient {
  private baseURL: string;
  private token: string;

  constructor() {
    if (!ECWID_STORE_ID || !ECWID_PUBLIC_TOKEN) {
      throw new Error('Ecwid configuration missing. Please set NEXT_PUBLIC_ECWID_STORE_ID and NEXT_PUBLIC_ECWID_PUBLIC_TOKEN');
    }
    this.baseURL = ECWID_API_BASE;
    // Clean the token - remove any "Bearer " prefix if present
    this.token = ECWID_PUBLIC_TOKEN.replace(/^Bearer\s+/i, '');
  }

  private async request<T>(endpoint: string, params: Record<string, any> = {}): Promise<T> {
    try {
      const response = await axios.get(`${this.baseURL}${endpoint}`, {
        params: {
          ...params,
        },
        timeout: 10000,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`,
        },
      });
      return response.data as T;
    } catch (error: any) {
      console.error('Ecwid API Error:', error);
      
      if (error.response) {
        // Server responded with error status
        const status = error.response.status;
        const statusText = error.response.statusText;
        const errorData = error.response.data;
        
        console.error(`HTTP ${status} ${statusText}:`, errorData);
        
        if (status === 403) {
          throw new Error(`Access denied to Ecwid API. Check your token permissions and store settings. Store ID: ${ECWID_STORE_ID}`);
        } else if (status === 404) {
          throw new Error(`Store not found. Verify your Store ID: ${ECWID_STORE_ID}`);
        } else if (status === 401) {
          throw new Error(`Invalid token. Check your Public Token: ${ECWID_PUBLIC_TOKEN?.substring(0, 20)}...`);
        } else {
          throw new Error(`Ecwid API error: ${status} ${statusText}`);
        }
      } else if (error.request) {
        // Network error or CORS issue
        console.error('Network Error:', error.request);
        throw new Error('Network error: Unable to connect to Ecwid API. This might be a CORS issue in development.');
      } else {
        // Something else went wrong
        throw new Error(`Request setup error: ${error.message}`);
      }
    }
  }

  // Fetch all categories
  async getCategories(): Promise<EcwidCategory[]> {
    const response = await this.request<EcwidApiResponse<EcwidCategory>>('/categories', {
      limit: 100,
      enabled: true,
    });
    return response.items;
  }

  // Fetch category by ID
  async getCategory(categoryId: number): Promise<EcwidCategory> {
    return await this.request<EcwidCategory>(`/categories/${categoryId}`);
  }

  // Fetch products with optional category filter
  async getProducts(params: {
    categoryId?: number;
    limit?: number;
    offset?: number;
    enabled?: boolean;
    inStock?: boolean;
  } = {}): Promise<EcwidApiResponse<EcwidProduct>> {
    const defaultParams: Record<string, any> = {
      limit: 20,
      offset: 0,
      enabled: true,
      inStock: true,
      ...params,
    };

    if (params.categoryId) {
      defaultParams['category'] = params.categoryId;
    }

    return await this.request<EcwidApiResponse<EcwidProduct>>('/products', defaultParams);
  }

  // Fetch single product by ID
  async getProduct(productId: number): Promise<EcwidProduct> {
    return await this.request<EcwidProduct>(`/products/${productId}`);
  }

  // Search products
  async searchProducts(query: string, params: {
    categoryId?: number;
    limit?: number;
    offset?: number;
  } = {}): Promise<EcwidApiResponse<EcwidProduct>> {
    return await this.request<EcwidApiResponse<EcwidProduct>>('/products', {
      keyword: query,
      limit: params.limit || 20,
      offset: params.offset || 0,
      category: params.categoryId,
      enabled: true,
    });
  }
}

// Singleton instance
let ecwidClient: EcwidClient | null = null;

export const getEcwidClient = (): EcwidClient => {
  if (!ecwidClient) {
    try {
      ecwidClient = new EcwidClient();
    } catch (error) {
      console.warn('Ecwid client initialization failed:', error);
      // In development, we'll handle this in the components
      throw error;
    }
  }
  return ecwidClient;
};

// Development mode flag
export const isDevelopmentMode = process.env.NODE_ENV === 'development';

// Check if Ecwid is properly configured
export const isEcwidConfigured = (): boolean => {
  return !!(ECWID_STORE_ID && ECWID_PUBLIC_TOKEN && 
           ECWID_STORE_ID !== 'your_store_id_here' && 
           ECWID_PUBLIC_TOKEN !== 'your_public_token_here');
};

// Utility functions
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
};

export const getProductImageUrl = (product: EcwidProduct): string => {
  return product.imageUrl || product.galleryImages?.[0]?.url || '/placeholder-product.jpg';
};

export const isProductOnSale = (product: EcwidProduct): boolean => {
  return !!(product.compareToPrice && product.compareToPrice > product.price);
};

export const calculateDiscount = (product: EcwidProduct): number => {
  if (!isProductOnSale(product) || !product.compareToPrice) return 0;
  return Math.round(((product.compareToPrice - product.price) / product.compareToPrice) * 100);
};