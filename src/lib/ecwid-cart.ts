// Ecwid Shopping Cart Integration
// This module handles the integration with Ecwid's JavaScript API for cart functionality

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  options?: Record<string, string>;
  imageUrl?: string;
}

export interface CartData {
  items: CartItem[];
  total: number;
  itemsCount: number;
}

declare global {
  interface Window {
    Ecwid: {
      init: () => void;
      openPage: (page: string, options?: any) => void;
      Cart: {
        addProduct: (product: {
          id: number;
          quantity?: number;
          options?: Record<string, string>;
          callback?: (success: boolean, product: any, cart: any) => void;
        }) => void;
        get: (callback: (cart: CartData) => void) => void;
        clear: (callback?: () => void) => void;
        calculateTotal: (callback: (total: number) => void) => void;
      };
      OnCartChanged: {
        add: (callback: (cart: CartData) => void) => void;
        remove: (callback: (cart: CartData) => void) => void;
      };
    };
    ec: any;
    ecwid_script_defer: boolean;
    ecwid_dynamic_widgets: boolean;
  }
}

class EcwidCart {
  private initialized = false;
  private cartChangeCallbacks: Array<(cart: CartData) => void> = [];
  private storeId: string;
  private initPromise: Promise<void> | null = null;

  constructor() {
    this.storeId = process.env.NEXT_PUBLIC_ECWID_STORE_ID || '';
    if (typeof window !== 'undefined') {
      this.initPromise = this.initEcwid();
    }
  }

  private async initEcwid(): Promise<void> {
    if (this.initialized) return;

    return new Promise((resolve, reject) => {
      try {
        // Set Ecwid configuration
        window.ecwid_script_defer = true;
        window.ecwid_dynamic_widgets = true;

        // Load Ecwid script if not already loaded
        if (!document.getElementById('ecwid-script')) {
          const script = document.createElement('script');
          script.id = 'ecwid-script';
          script.src = `https://app.ecwid.com/script.js?${this.storeId}`;
          script.async = true;
          script.onload = () => {
            this.setupEcwid();
            resolve();
          };
          script.onerror = () => {
            reject(new Error('Failed to load Ecwid script'));
          };
          document.head.appendChild(script);
        } else if (window.Ecwid) {
          this.setupEcwid();
          resolve();
        } else {
          // Wait for Ecwid to load
          const checkEcwid = setInterval(() => {
            if (window.Ecwid) {
              clearInterval(checkEcwid);
              this.setupEcwid();
              resolve();
            }
          }, 100);
          
          // Timeout after 10 seconds
          setTimeout(() => {
            clearInterval(checkEcwid);
            reject(new Error('Ecwid script load timeout'));
          }, 10000);
        }
      } catch (error) {
        reject(error);
      }
    });
  }

  private setupEcwid() {
    if (window.Ecwid && !this.initialized) {
      try {
        window.Ecwid.init();
        
        // Setup cart change listeners
        if (window.Ecwid.OnCartChanged) {
          window.Ecwid.OnCartChanged.add((cart: CartData) => {
            this.cartChangeCallbacks.forEach(callback => callback(cart));
          });
        }
        
        this.initialized = true;
        console.log('Ecwid cart initialized successfully');
      } catch (error) {
        console.error('Error setting up Ecwid:', error);
      }
    }
  }

  private async ensureInitialized(): Promise<void> {
    if (this.initialized) return;
    if (this.initPromise) {
      await this.initPromise;
    } else {
      await this.initEcwid();
    }
  }

  // Add product to cart
  async addToCart(productId: number, quantity: number = 1, options?: Record<string, string>): Promise<boolean> {
    try {
      await this.ensureInitialized();
      
      if (!window.Ecwid || !window.Ecwid.Cart) {
        console.error('Ecwid cart not available');
        // Fallback: redirect to Ecwid storefront
        this.redirectToStorefront(productId);
        return false;
      }

      return new Promise((resolve) => {
        window.Ecwid.Cart.addProduct({
          id: productId,
          quantity,
          options,
          callback: (success: boolean, product: any, cart: any) => {
            if (success) {
              console.log('Product added to cart:', product);
            } else {
              console.error('Failed to add product to cart');
              // Fallback: redirect to product page
              this.redirectToStorefront(productId);
            }
            resolve(success);
          }
        });
      });
    } catch (error) {
      console.error('Error adding to cart:', error);
      this.redirectToStorefront(productId);
      return false;
    }
  }

  // Get current cart data
  async getCart(): Promise<CartData> {
    try {
      await this.ensureInitialized();
      
      if (!window.Ecwid || !window.Ecwid.Cart) {
        return { items: [], total: 0, itemsCount: 0 };
      }

      return new Promise((resolve) => {
        window.Ecwid.Cart.get((cart: CartData) => {
          resolve(cart || { items: [], total: 0, itemsCount: 0 });
        });
      });
    } catch (error) {
      console.error('Error getting cart:', error);
      return { items: [], total: 0, itemsCount: 0 };
    }
  }

  // Clear cart
  async clearCart(): Promise<void> {
    try {
      await this.ensureInitialized();
      
      if (!window.Ecwid || !window.Ecwid.Cart) {
        return;
      }

      return new Promise((resolve) => {
        window.Ecwid.Cart.clear(() => {
          resolve();
        });
      });
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  }

  // Open checkout page
  async openCheckout() {
    try {
      await this.ensureInitialized();
      
      if (window.Ecwid && window.Ecwid.openPage) {
        window.Ecwid.openPage('cart');
      } else {
        // Fallback: redirect to Ecwid storefront checkout
        window.open(`https://store.ecwid.com/#!/${this.storeId}/cart`, '_blank');
      }
    } catch (error) {
      console.error('Error opening checkout:', error);
      // Final fallback
      window.open(`https://store.ecwid.com/#!/${this.storeId}/cart`, '_blank');
    }
  }

  // Buy now functionality (add to cart and go to checkout)
  async buyNow(productId: number, quantity: number = 1, options?: Record<string, string>): Promise<boolean> {
    try {
      const success = await this.addToCart(productId, quantity, options);
      if (success) {
        await this.openCheckout();
        return true;
      } else {
        // Direct redirect if cart fails
        this.redirectToStorefront(productId);
        return false;
      }
    } catch (error) {
      console.error('Error with buy now:', error);
      this.redirectToStorefront(productId);
      return false;
    }
  }

  // Fallback: redirect to Ecwid storefront
  private redirectToStorefront(productId?: number) {
    const baseUrl = `https://store.ecwid.com/#!/${this.storeId}`;
    const url = productId ? `${baseUrl}/p/${productId}` : baseUrl;
    window.open(url, '_blank');
  }

  // Subscribe to cart changes
  onCartChange(callback: (cart: CartData) => void) {
    this.cartChangeCallbacks.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.cartChangeCallbacks.indexOf(callback);
      if (index > -1) {
        this.cartChangeCallbacks.splice(index, 1);
      }
    };
  }

  // Get cart item count
  async getItemCount(): Promise<number> {
    const cart = await this.getCart();
    return cart.itemsCount || 0;
  }

  // Get cart total
  async getTotal(): Promise<number> {
    const cart = await this.getCart();
    return cart.total || 0;
  }
}

// Singleton instance
let ecwidCart: EcwidCart | null = null;

export const getEcwidCart = (): EcwidCart => {
  if (!ecwidCart) {
    ecwidCart = new EcwidCart();
  }
  return ecwidCart;
};

// React hook for cart functionality
import { useState, useEffect } from 'react';

export const useEcwidCart = () => {
  const [cart, setCart] = useState<CartData>({ items: [], total: 0, itemsCount: 0 });
  const [loading, setLoading] = useState(false);
  const cartInstance = getEcwidCart();

  useEffect(() => {
    const updateCart = async () => {
      const cartData = await cartInstance.getCart();
      setCart(cartData);
    };

    updateCart();

    // Subscribe to cart changes
    const unsubscribe = cartInstance.onCartChange((cartData) => {
      setCart(cartData);
    });

    return unsubscribe;
  }, [cartInstance]);

  const addToCart = async (productId: number, quantity: number = 1, options?: Record<string, string>) => {
    setLoading(true);
    try {
      const success = await cartInstance.addToCart(productId, quantity, options);
      return success;
    } finally {
      setLoading(false);
    }
  };

  const buyNow = async (productId: number, quantity: number = 1, options?: Record<string, string>) => {
    setLoading(true);
    try {
      const success = await cartInstance.buyNow(productId, quantity, options);
      return success;
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    setLoading(true);
    try {
      await cartInstance.clearCart();
    } finally {
      setLoading(false);
    }
  };

  return {
    cart,
    loading,
    addToCart,
    buyNow,
    clearCart,
    openCheckout: () => cartInstance.openCheckout(),
  };
};