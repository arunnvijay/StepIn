import Header from '@/components/layout/Header';
import { ResultsClientPage } from './ResultsClientPage';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

function LoadingFallback() {
    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8 p-6 border rounded-lg">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-12 w-64" />
                </div>
                <Skeleton className="h-40 w-40 rounded-full" />
            </div>
             <Skeleton className="h-96 w-full" />
             <Skeleton className="h-64 w-full" />
        </div>
    );
}

export default function ResultsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Suspense fallback={<LoadingFallback />}>
          <ResultsClientPage />
        </Suspense>
      </main>
       <footer className="text-center p-4 text-sm text-muted-foreground">
        © {new Date().getFullYear()} StepIn. All rights reserved.
      </footer>
    </div>
  );
}
