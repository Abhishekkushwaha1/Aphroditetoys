'use client';

import React from 'react';
import Header, { Footer } from '@/components/Layout';
import PaymentFlowExplanation from '@/components/PaymentFlowExplanation';

export default function PaymentInfoPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="py-8">
        <PaymentFlowExplanation />
      </main>

      <Footer />
    </div>
  );
}