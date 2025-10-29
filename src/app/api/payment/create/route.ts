import { NextRequest, NextResponse } from 'next/server';
import { getAuthorizeNetService } from '@/lib/authorize-net';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, productName, amount, customerInfo } = body;

    // Validate required fields
    if (!productId || !productName || !amount) {
      return NextResponse.json(
        { error: 'Missing required fields: productId, productName, amount' },
        { status: 400 }
      );
    }

    const authorizeNet = getAuthorizeNetService();
    
    // Create hosted payment form data
    const paymentFormData = authorizeNet.createHostedPaymentForm({
      amount: parseFloat(amount),
      productId: parseInt(productId),
      productName,
      customerEmail: customerInfo?.email,
      customerName: customerInfo?.name,
      billingAddress: customerInfo?.billingAddress
    });

    // Make API call to get hosted payment token
    const response = await fetch(paymentFormData.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(paymentFormData.hostedPaymentRequest)
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const result = await response.json();

    // Check if the request was successful
    if (result.messages?.resultCode === 'Ok') {
      const token = result.token;
      
      return NextResponse.json({
        success: true,
        paymentForm: {
          formUrl: paymentFormData.formUrl,
          token: token,
          hostedPaymentUrl: `${paymentFormData.formUrl}?token=${token}`
        },
        message: 'Hosted payment form created successfully'
      });
    } else {
      const errorMessages = result.messages?.message || [];
      const primaryError = errorMessages[0]?.text || 'Failed to create hosted payment form';
      
      console.error('Authorize.Net API Error:', {
        resultCode: result.messages?.resultCode,
        messages: errorMessages,
        fullResponse: result
      });

      // Log the exact request data for debugging
      console.error('Request data that caused error:', {
        requestBody: JSON.stringify(paymentFormData.hostedPaymentRequest, null, 2),
        apiUrl: paymentFormData.apiUrl
      });

      console.error('First error message details:', errorMessages[0]);
      
      // Provide more user-friendly error messages
      let userFriendlyError = primaryError;
      if (primaryError.includes('refId') && primaryError.includes('MaxLength')) {
        userFriendlyError = 'Payment reference is too long. This has been fixed, please try again.';
      } else if (primaryError.includes('merchant') && primaryError.includes('invalid')) {
        userFriendlyError = 'Payment gateway authentication failed. Please contact support.';
      } else if (primaryError.includes('AnetApi')) {
        userFriendlyError = 'Payment system validation error. Please check your information and try again.';
      }
      
      return NextResponse.json(
        { 
          error: userFriendlyError,
          technical_error: primaryError,
          error_code: errorMessages[0]?.code || 'UNKNOWN'
        },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('Payment creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create payment form' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const authorizeNet = getAuthorizeNetService();
    const acceptJsConfig = authorizeNet.generateAcceptJsConfig();
    
    return NextResponse.json({
      success: true,
      config: acceptJsConfig,
      message: 'Accept.js configuration retrieved'
    });

  } catch (error) {
    console.error('Accept.js config error:', error);
    return NextResponse.json(
      { error: 'Failed to get payment configuration' },
      { status: 500 }
    );
  }
}