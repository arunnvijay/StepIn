import Header from '@/components/layout/Header';
import { GetStartedClientPage } from './GetStartedClientPage';

export default function GetStartedPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <GetStartedClientPage />
      </main>
      <footer className="text-center p-4 text-sm text-muted-foreground">
        © {new Date().getFullYear()} StepIn. All rights reserved.
      </footer>
    </div>
  );
}
