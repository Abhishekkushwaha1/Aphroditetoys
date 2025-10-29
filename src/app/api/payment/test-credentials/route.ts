import { NextRequest, NextResponse } from 'next/server';
import { getAuthorizeNetService } from '@/lib/authorize-net';

export async function GET(request: NextRequest) {
  try {
    const authorizeNet = getAuthorizeNetService();
    
    // Test the credentials
    const credentialsTest = await authorizeNet.testCredentials();
    
    if (credentialsTest.valid) {
      return NextResponse.json({
        success: true,
        message: 'Authorize.Net credentials are valid',
        environment: process.env.AUTHORIZE_NET_ENVIRONMENT || 'sandbox',
        apiLoginId: process.env.AUTHORIZE_NET_API_LOGIN_ID || 'not_set'
      });
    } else {
      return NextResponse.json({
        success: false,
        error: credentialsTest.error,
        message: 'Authorize.Net credentials are invalid',
        environment: process.env.AUTHORIZE_NET_ENVIRONMENT || 'sandbox',
        apiLoginId: process.env.AUTHORIZE_NET_API_LOGIN_ID || 'not_set'
      }, { status: 401 });
    }

  } catch (error) {
    console.error('Credentials test error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      message: 'Failed to test Authorize.Net credentials'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { apiLoginId, transactionKey, environment } = body;

    if (!apiLoginId || !transactionKey) {
      return NextResponse.json({
        success: false,
        error: 'API Login ID and Transaction Key are required'
      }, { status: 400 });
    }

    // Test custom credentials
    const testRequest = {
      createTransactionRequest: {
        merchantAuthentication: {
          name: apiLoginId,
          transactionKey: transactionKey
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

    const baseUrl = environment === 'production' 
      ? 'https://api.authorize.net/xml/v1/request.api'
      : 'https://apitest.authorize.net/xml/v1/request.api';

    const response = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testRequest)
    });

    const result = await response.json();
    
    if (result.messages?.resultCode === 'Ok' || 
        (result.transactionResponse && result.transactionResponse.responseCode)) {
      return NextResponse.json({
        success: true,
        message: 'Custom credentials are valid',
        environment: environment
      });
    } else {
      const errorMessage = result.messages?.message?.[0]?.text || 'Unknown authentication error';
      return NextResponse.json({
        success: false,
        error: errorMessage,
        message: 'Custom credentials are invalid',
        environment: environment
      }, { status: 401 });
    }

  } catch (error) {
    console.error('Custom credentials test error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      message: 'Failed to test custom credentials'
    }, { status: 500 });
  }
}