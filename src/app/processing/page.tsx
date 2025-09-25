'use client';

import { Suspense } from 'react';
import Header from '@/components/layout/Header';
import { ProcessingAnimation } from '@/components/processing/ProcessingAnimation';

export default function ProcessingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow flex items-center justify-center">
        <Suspense fallback={<div>Loading...</div>}>
          <ProcessingAnimation />
        </Suspense>
      </main>
    </div>
  );
}
