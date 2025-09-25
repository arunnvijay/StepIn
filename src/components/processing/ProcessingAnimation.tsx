'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bot, CheckCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const steps = [
  "Extracting data from documents...",
  "Verifying payment history...",
  "Computing your Thin-file Score...",
  "Almost there..."
];

export function ProcessingAnimation() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const data = searchParams.get('data');
    if (!data) {
      router.push('/get-started');
      return;
    }

    const stepInterval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev < steps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 3000);

    const redirectTimeout = setTimeout(() => {
      clearInterval(stepInterval);
      router.push(`/results?data=${data}`);
    }, 12000);

    return () => {
      clearInterval(stepInterval);
      clearTimeout(redirectTimeout);
    };
  }, [searchParams, router]);


  return (
    <div className="text-center p-8 max-w-md w-full">
        <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping"></div>
            <div className="relative flex items-center justify-center w-full h-full bg-primary/80 rounded-full">
                <Bot className="w-12 h-12 text-primary-foreground" />
            </div>
        </div>

      <h1 className="text-2xl font-bold font-headline">Analyzing your documents securely...</h1>
      <p className="text-muted-foreground mt-2">This will just take a moment.</p>

      <div className="mt-8 space-y-3 text-left">
          <div className="flex items-center gap-3">
            {currentStep >= 0 ? <CheckCircle className="w-5 h-5 text-green-500" /> : <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
            <span className={cn("transition-colors", currentStep >= 0 ? "text-foreground" : "text-muted-foreground")}>Extracting document data</span>
          </div>
          <div className="flex items-center gap-3">
            {currentStep >= 1 ? <CheckCircle className="w-5 h-5 text-green-500" /> : <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
            <span className={cn("transition-colors", currentStep >= 1 ? "text-foreground" : "text-muted-foreground")}>Verifying payment history</span>
          </div>
          <div className="flex items-center gap-3">
            {currentStep >= 2 ? <CheckCircle className="w-5 h-5 text-green-500" /> : <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
            <span className={cn("transition-colors", currentStep >= 2 ? "text-foreground" : "text-muted-foreground")}>Computing your score</span>
          </div>
           <div className="flex items-center gap-3">
            {currentStep >= 3 ? <CheckCircle className="w-5 h-5 text-green-500" /> : <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
            <span className={cn("transition-colors", currentStep >= 3 ? "text-foreground" : "text-muted-foreground")}>Generating recommendations</span>
          </div>
      </div>
    </div>
  );
}
