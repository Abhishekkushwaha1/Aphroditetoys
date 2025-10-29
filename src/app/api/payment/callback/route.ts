import { NextRequest, NextResponse } from 'next/server';
import { getAuthorizeNetService } from '@/lib/authorize-net';

export async function POST(request: NextRequest) {
  try {
    // Parse form data from Authorize.Net Accept Hosted callback
    const formData = await request.formData();
    const responseData: Record<string, string> = {};
    
    for (const [key, value] of formData.entries()) {
      responseData[key] = value.toString();
    }

    console.log('Accept Hosted callback received:', responseData);

    // For Accept Hosted, the response might be in different format
    // Check for both old SIM format and new Accept Hosted format
    let isSuccess = false;
    let transactionId = '';
    let amount = '';
    let invoiceNumber = '';
    let reasonText = '';

    if (responseData.response_code) {
      // Accept Hosted format
      isSuccess = responseData.response_code === '1';
      transactionId = responseData.transaction_id || '';
      amount = responseData.amount || '';
      invoiceNumber = responseData.invoice_number || '';
      reasonText = responseData.response_reason_text || '';
    } else if (responseData.x_response_code) {
      // Legacy SIM format
      isSuccess = responseData.x_response_code === '1';
      transactionId = responseData.x_trans_id || '';
      amount = responseData.x_amount || '';
      invoiceNumber = responseData.x_invoice_num || '';
      reasonText = responseData.x_response_reason_text || '';
    }

    if (isSuccess) {
      // Payment successful
      console.log(`Payment successful: Transaction ID ${transactionId}, Amount: $${amount}`);
      
      // TODO: Update order status in your database
      // TODO: Send confirmation email to customer
      // TODO: Update inventory if needed
      
      // Redirect to success page with more details
      const successUrl = new URL('/checkout/success', request.url);
      successUrl.searchParams.set('transaction_id', transactionId);
      successUrl.searchParams.set('amount', amount);
      if (invoiceNumber) successUrl.searchParams.set('invoice', invoiceNumber);
      
      return NextResponse.redirect(successUrl);
    } else {
      // Payment failed
      console.log('Payment failed:', reasonText);
      
      const failedUrl = new URL('/checkout/failed', request.url);
      
      // Set appropriate reason based on response code
      const responseCode = responseData.response_code || responseData.x_response_code;
      if (responseCode === '2') {
        failedUrl.searchParams.set('reason', 'card_declined');
      } else if (responseCode === '3') {
        failedUrl.searchParams.set('reason', 'processing_error');
      } else {
        failedUrl.searchParams.set('reason', 'unknown_error');
      }
      
      if (reasonText) {
        failedUrl.searchParams.set('message', encodeURIComponent(reasonText));
      }
      
      return NextResponse.redirect(failedUrl);
    }

  } catch (error) {
    console.error('Payment callback error:', error);
    return NextResponse.redirect(
      new URL('/checkout/failed?reason=server_error', request.url)
    );
  }
}

export async function GET(request: NextRequest) {
  // Handle GET requests for payment cancellation or errors
  const url = new URL(request.url);
  const cancelled = url.searchParams.get('cancelled');
  
  if (cancelled === 'true') {
    return NextResponse.redirect(new URL('/checkout/failed?cancelled=true', request.url));
  }
  
  // Default to payment failed
  return NextResponse.redirect(new URL('/checkout/failed?reason=unknown_error', request.url));
}