import Link from 'next/link';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileUp, BarChartBig, Download } from 'lucide-react';
import Header from '@/components/layout/Header';

export default function WelcomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 sm:py-12 md:py-16">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground font-headline">
            Build Your Credit Profile, Simply.
          </h1>
          <p className="mt-4 text-lg md:text-xl text-muted-foreground">
            StepIn is a mobile-first assistant that helps India’s credit-invisible population build a financial identity. By using everyday documents, it creates a transparent path to becoming “credit ready” even without a prior credit history.
          </p>
          <Button asChild size="lg" className="mt-8 text-lg px-10 py-6">
            <Link href="/get-started">Get Started</Link>
          </Button>
        </div>

        <section id="how-it-works" className="mt-16 md:mt-24">
          <h2 className="text-3xl font-bold text-center mb-10 font-headline">How It Works in 3 Simple Steps</h2>
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <Card>
              <CardHeader>
                <div className="mx-auto bg-secondary p-4 rounded-full w-fit">
                  <FileUp className="h-8 w-8 text-accent" />
                </div>
                <CardTitle className="mt-4">1. Upload Documents</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Securely upload utility bills, income proofs, and other documents. We accept PDFs and photos.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="mx-auto bg-secondary p-4 rounded-full w-fit">
                  <BarChartBig className="h-8 w-8 text-accent" />
                </div>
                <CardTitle className="mt-4">2. Generate Score</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Our system analyzes your documents to generate a transparent, explainable Thin-file Score.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="mx-auto bg-secondary p-4 rounded-full w-fit">
                  <Download className="h-8 w-8 text-accent" />
                </div>
                <CardTitle className="mt-4">3. Get Report</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Download your Credit Readiness Report with actionable steps to improve your financial standing.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section id="faq" className="mt-16 md:mt-24 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8 font-headline">Learn More</h2>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-lg">About StepIn</AccordionTrigger>
              <AccordionContent className="text-base text-muted-foreground">
                StepIn is a mobile-friendly AI assistant created for India’s credit-invisible population. Instead of relying on past credit records, it uses simple documents like bills, salary slips, and rent receipts to build a transparent financial profile. With StepIn, anyone can move from “no score” to being credit ready.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger className="text-lg">Frequently Asked Questions</AccordionTrigger>
              <AccordionContent className="text-base text-muted-foreground">
                <strong>Is this an official credit score?</strong> No, the Thin-file Score is a readiness report to help you build your profile for lenders. It is not an official CIBIL score. <br /><br />
                <strong>Is my data safe?</strong> Yes, your privacy is our priority. Documents are encrypted, processed with your consent, and we ask for anonymization. We never share your data without your explicit permission.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger className="text-lg">Contact & Support</AccordionTrigger>
              <AccordionContent className="text-base text-muted-foreground">
                For any questions or support, please email us at support@stepin.example.com. We're here to help you on your financial journey.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>
      </main>
      <footer className="text-center p-4 text-sm text-muted-foreground">
        © {new Date().getFullYear()} StepIn. All rights reserved.
      </footer>
    </div>
  );
}
