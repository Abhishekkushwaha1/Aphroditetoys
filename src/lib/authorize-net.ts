import crypto from 'crypto';

// Authorize.Net Configuration
interface AuthorizeNetConfig {
  apiLoginId: string;
  transactionKey: string;
  signatureKey: string;
  environment: 'sandbox' | 'production';
}

interface PaymentRequest {
  amount: number;
  productId: number;
  productName: string;
  customerEmail?: string;
  customerName?: string;
  billingAddress?: {
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
}

interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  authCode?: string;
  error?: string;
  rawResponse?: any;
}

class AuthorizeNetService {
  private config: AuthorizeNetConfig;
  private baseUrl: string;

  constructor() {
    this.config = {
      apiLoginId: process.env.AUTHORIZE_NET_API_LOGIN_ID || '',
      transactionKey: process.env.AUTHORIZE_NET_TRANSACTION_KEY || '',
      signatureKey: process.env.AUTHORIZE_NET_SIGNATURE_KEY || '',
      environment: (process.env.AUTHORIZE_NET_ENVIRONMENT as 'sandbox' | 'production') || 'sandbox'
    };

    // Validate required configuration
    if (!this.config.apiLoginId || !this.config.transactionKey || !this.config.signatureKey) {
      console.error('Authorize.Net configuration missing. Required environment variables:');
      console.error('- AUTHORIZE_NET_API_LOGIN_ID');
      console.error('- AUTHORIZE_NET_TRANSACTION_KEY');
      console.error('- AUTHORIZE_NET_SIGNATURE_KEY');
      throw new Error('Authorize.Net configuration incomplete');
    }

    // Set API endpoint based on environment
    this.baseUrl = this.config.environment === 'production' 
      ? 'https://api.authorize.net/xml/v1/request.api'
      : 'https://apitest.authorize.net/xml/v1/request.api';

    // Set hosted payment form URL based on environment
    this.hostedFormUrl = this.config.environment === 'production'
      ? 'https://accept.authorize.net/payment/form'
      : 'https://test.authorize.net/payment/form';

    // Validate configuration
    if (!this.config.apiLoginId || !this.config.transactionKey) {
      throw new Error('Authorize.Net credentials are missing. Please check your environment variables.');
    }

    console.log(`Authorize.Net initialized in ${this.config.environment} mode`);
  }

  private hostedFormUrl: string;

  /**
   * Test API credentials by making a simple authentication request
   */
  async testCredentials(): Promise<{ valid: boolean; error?: string }> {
    try {
      const testRequest = {
        createTransactionRequest: {
          merchantAuthentication: {
            name: this.config.apiLoginId,
            transactionKey: this.config.transactionKey
          },
          refId: 'test_' + Date.now(),
          transactionRequest: {
            transactionType: 'authOnlyTransaction',
            amount: '0.01',
            payment: {
              creditCard: {
                cardNumber: '4111111111111111',
                expirationDate: '1225',
                cardCode: '123'
              }
            }
          }
        }
      };

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(testRequest)
      });

      const result = await response.json();
      
      if (result.messages?.resultCode === 'Ok' || 
          (result.transactionResponse && result.transactionResponse.responseCode)) {
        return { valid: true };
      } else {
        const errorMessage = result.messages?.message?.[0]?.text || 'Unknown authentication error';
        return { valid: false, error: errorMessage };
      }
    } catch (error) {
      return { valid: false, error: `Network error: ${error}` };
    }
  }

  /**
   * Generate Accept.js token for secure payment form
   */
  generateAcceptJsConfig() {
    return {
      clientKey: this.config.environment === 'production' 
        ? 'your_production_client_key' // You'll need to get this from Authorize.Net
        : 'your_sandbox_client_key',   // You'll need to get this from Authorize.Net
      apiLoginID: this.config.apiLoginId,
      environment: this.config.environment
    };
  }

  /**
   * Create a hosted payment form for Accept Hosted
   */
  createHostedPaymentForm(paymentRequest: PaymentRequest) {
    const timestamp = Math.floor(Date.now() / 1000);
    const sequence = Math.floor(Math.random() * 1000000);
    
    // Generate shorter refId (max 20 characters for Authorize.Net)
    const shortRefId = `REF${timestamp.toString().slice(-8)}`;
    
    // Ensure description doesn't exceed 255 characters
    const description = `Purchase: ${paymentRequest.productName}`.substring(0, 255);
    
    // Generate short invoice number (max 20 characters)
    const invoiceNumber = `INV${paymentRequest.productId}${timestamp.toString().slice(-6)}`.substring(0, 20);
    
    // Validate field lengths
    if (shortRefId.length > 20) {
      throw new Error('RefId exceeds maximum length of 20 characters');
    }
    if (invoiceNumber.length > 20) {
      throw new Error('Invoice number exceeds maximum length of 20 characters');
    }
    
    // Debug logging
    console.log('Payment form field lengths:', {
      refId: `${shortRefId} (${shortRefId.length} chars)`,
      invoiceNumber: `${invoiceNumber} (${invoiceNumber.length} chars)`,
      description: `${description.substring(0, 50)}... (${description.length} chars)`
    });
    
    // Create hosted payment form request for Accept Hosted
    const hostedPaymentRequest = {
      getHostedPaymentPageRequest: {
        merchantAuthentication: {
          name: this.config.apiLoginId,
          transactionKey: this.config.transactionKey
        },
        refId: shortRefId,
        transactionRequest: {
          transactionType: 'authCaptureTransaction',
          amount: paymentRequest.amount.toFixed(2),
          order: {
            invoiceNumber: invoiceNumber,
            description: description
          },
          customer: {
            email: paymentRequest.customerEmail || ''
          },
          billTo: paymentRequest.billingAddress ? {
            firstName: paymentRequest.billingAddress.firstName || '',
            lastName: paymentRequest.billingAddress.lastName || '',
            address: paymentRequest.billingAddress.address || '',
            city: paymentRequest.billingAddress.city || '',
            state: paymentRequest.billingAddress.state || '',
            zip: paymentRequest.billingAddress.zip || '',
            country: paymentRequest.billingAddress.country || 'US'
          } : undefined
        },
        hostedPaymentSettings: {
          setting: [
            {
              settingName: 'hostedPaymentReturnOptions',
              settingValue: JSON.stringify({
                url: 'https://your-production-domain.com/checkout/success',
                urlText: 'Continue',
                cancelUrl: 'https://your-production-domain.com/checkout/failed?cancelled=true',
                cancelUrlText: 'Cancel'
              })
            },
            {
              settingName: 'hostedPaymentPaymentOptions',
              settingValue: JSON.stringify({
                cardCodeRequired: true,
                showCreditCard: true,
                showBankAccount: false
              })
            }
          ]
        }
      }
    };

    return {
      hostedPaymentRequest,
      formUrl: this.hostedFormUrl,
      apiUrl: this.baseUrl
    };
  }

  /**
   * Process a direct payment transaction
   */
  async processPayment(paymentRequest: PaymentRequest & { 
    cardNumber: string;
    expiryMonth: string;
    expiryYear: string;
    cvv: string;
  }): Promise<PaymentResponse> {
    const transactionRequest = {
      createTransactionRequest: {
        merchantAuthentication: {
          name: this.config.apiLoginId,
          transactionKey: this.config.transactionKey
        },
        refId: `REF-${Date.now()}`,
        transactionRequest: {
          transactionType: 'authCaptureTransaction',
          amount: paymentRequest.amount.toFixed(2),
          payment: {
            creditCard: {
              cardNumber: paymentRequest.cardNumber,
              expirationDate: `${paymentRequest.expiryMonth}/${paymentRequest.expiryYear}`,
              cardCode: paymentRequest.cvv
            }
          },
          order: {
            invoiceNumber: `INV-${paymentRequest.productId}-${Date.now()}`,
            description: paymentRequest.productName
          },
          ...(paymentRequest.billingAddress && {
            billTo: {
              firstName: paymentRequest.billingAddress.firstName,
              lastName: paymentRequest.billingAddress.lastName,
              address: paymentRequest.billingAddress.address,
              city: paymentRequest.billingAddress.city,
              state: paymentRequest.billingAddress.state,
              zip: paymentRequest.billingAddress.zip,
              country: paymentRequest.billingAddress.country
            }
          }),
          ...(paymentRequest.customerEmail && {
            customer: {
              email: paymentRequest.customerEmail
            }
          })
        }
      }
    };

    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(transactionRequest)
      });

      const result = await response.json();
      
      if (result.transactionResponse?.responseCode === '1') {
        return {
          success: true,
          transactionId: result.transactionResponse.transId,
          authCode: result.transactionResponse.authCode,
          rawResponse: result
        };
      } else {
        return {
          success: false,
          error: result.transactionResponse?.errors?.[0]?.errorText || 'Transaction failed',
          rawResponse: result
        };
      }
    } catch (error) {
      console.error('Authorize.Net API Error:', error);
      return {
        success: false,
        error: 'Payment processing failed. Please try again.',
        rawResponse: error
      };
    }
  }

  /**
   * Verify webhook signature for payment notifications
   */
  verifyWebhookSignature(payload: string, signature: string): boolean {
    if (!this.config.signatureKey) {
      console.warn('Signature key not configured, skipping verification');
      return true;
    }

    const expectedSignature = crypto
      .createHmac('sha512', this.config.signatureKey)
      .update(payload)
      .digest('hex')
      .toUpperCase();

    return signature.toUpperCase() === expectedSignature;
  }
}

// Singleton instance
let authorizeNetService: AuthorizeNetService | null = null;

export const getAuthorizeNetService = (): AuthorizeNetService => {
  if (!authorizeNetService) {
    authorizeNetService = new AuthorizeNetService();
  }
  return authorizeNetService;
};

export type { PaymentRequest, PaymentResponse };
export { AuthorizeNetService };