'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle, Download, Edit, Share2, TrendingUp, XCircle, Info, FileLock, ChevronDown } from 'lucide-react';
import { ScoreMeter } from '@/components/results/ScoreMeter';
import { Recommendations } from '@/components/results/Recommendations';
import type { ProcessedData } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { anonymizeDocumentsAction } from '../actions';
import { generatePdf, generateDocx } from '@/lib/report-generator';
import { useToast } from '@/hooks/use-toast';

export function ResultsClientPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [data, setData] = useState<ProcessedData | null>(null);
  const [documents, setDocuments] = useState<string[]>([]);
  const [isAnonymizing, setIsAnonymizing] = useState(false);
  const [anonymized, setAnonymized] = useState(false);


  useEffect(() => {
    const encodedData = searchParams.get('data');
    if (encodedData) {
      try {
        const decodedData = Buffer.from(encodedData, 'base64').toString('utf-8');
        const parsedData: ProcessedData = JSON.parse(decodedData);
        // Date is stringified, so convert it back
        parsedData.formData.dob = new Date(parsedData.formData.dob);
        setData(parsedData);
        
        if (typeof window !== 'undefined') {
          const storedDocs = sessionStorage.getItem('documentDataUris');
          if (storedDocs) {
            setDocuments(JSON.parse(storedDocs));
          }
        }
      } catch (error) {
        console.error('Failed to parse data, redirecting.', error);
        router.push('/get-started');
      }
    } else {
      router.push('/get-started');
    }
  }, [searchParams, router]);

  const handleAnonymize = async () => {
    if (!documents || documents.length === 0) return;
    setIsAnonymizing(true);
    try {
        await anonymizeDocumentsAction(documents);
        setAnonymized(true);
        toast({
          title: "Documents Anonymized",
          description: "Your documents have been successfully anonymized.",
        });
    } catch (error) {
        console.error("Failed to anonymize documents", error);
        toast({
          variant: "destructive",
          title: "Anonymization Failed",
          description: "Could not anonymize your documents at this time.",
        });
    } finally {
        setIsAnonymizing(false);
    }
  };

  const handleShare = async () => {
    if (!data) return;

    const shareData = {
      title: 'My StepIn Thin-file Score',
      text: `I generated my Thin-file Score with StepIn! My score is ${data.scoreResult.totalScore}/100, which is classified as "${data.scoreResult.classification}".`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.error('Error sharing:', error);
        toast({
          variant: "destructive",
          title: "Sharing Failed",
          description: "Could not share the report at this time.",
        });
      }
    } else {
      // Fallback for browsers that don't support the Web Share API
      try {
        await navigator.clipboard.writeText(shareData.url);
        toast({
          title: "Link Copied!",
          description: "Report link copied to your clipboard.",
        });
      } catch (error) {
         toast({
          variant: "destructive",
          title: "Sharing not available",
          description: "Your browser does not support the share feature. Please copy the URL manually.",
        });
      }
    }
  };

  if (!data) {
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

  const { formData, scoreResult } = data;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
      <Card className="bg-card overflow-hidden">
        <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-2 text-center md:text-left">
                <p className="text-muted-foreground font-medium">
                    {formData.firstName}, your Thin-file Score is
                </p>
                <h1 className={`text-4xl md:text-5xl font-bold font-headline ${scoreResult.color}`}>
                    {scoreResult.classification}
                </h1>
                <div className="flex justify-center md:justify-start gap-4 pt-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button>
                          <Download className="mr-2 h-4 w-4" /> Download Report <ChevronDown className="ml-2 h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => generatePdf(data)}>Download as PDF</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => generateDocx(data)}>Download as DOCX</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <Button variant="secondary" onClick={handleShare}><Share2 className="mr-2 h-4 w-4" /> Share</Button>
                    <Button variant="ghost" asChild><Link href="/get-started"><Edit className="mr-2 h-4 w-4" /> Re-run</Link></Button>
                </div>
            </div>
            <ScoreMeter score={scoreResult.totalScore} />
        </CardContent>
      </Card>
      
      <div className="grid md:grid-cols-2 gap-8">
          <Card>
              <CardHeader><CardTitle>Positives</CardTitle></CardHeader>
              <CardContent>
                  <ul className="space-y-3">
                      {scoreResult.positives.map((item, index) => (
                          <li key={index} className="flex items-start gap-3">
                              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                              <span>{item}</span>
                          </li>
                      ))}
                  </ul>
              </CardContent>
          </Card>
           <Card>
              <CardHeader><CardTitle>Concerns</CardTitle></CardHeader>
              <CardContent>
                 {scoreResult.concerns.length > 0 ? (
                    <ul className="space-y-3">
                        {scoreResult.concerns.map((item, index) => (
                            <li key={index} className="flex items-start gap-3">
                                <XCircle className="h-5 w-5 text-orange-500 mt-0.5 flex-shrink-0" />
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                 ) : (
                    <p className="text-muted-foreground">No major concerns found. Well done!</p>
                 )}
              </CardContent>
          </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Score Breakdown</CardTitle></CardHeader>
        <CardContent className="space-y-4">
            {scoreResult.breakdown.map((category, index) => (
                <div key={index}>
                    <div className="flex justify-between items-center mb-1">
                        <span className="font-medium">{category.name}</span>
                        <span className="font-semibold text-foreground">{category.points} / {category.maxPoints}</span>
                    </div>
                    <Progress value={(category.points / category.maxPoints) * 100} />
                    <p className="text-sm text-muted-foreground mt-1">{category.reason}</p>
                </div>
            ))}
        </CardContent>
      </Card>

      <Card className="bg-accent text-accent-foreground">
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <TrendingUp />
                Recommendations & Next Steps
            </CardTitle>
        </CardHeader>
        <CardContent>
           <Recommendations processedData={data} />
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Privacy Control</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-medium">Anonymize Your Documents</p>
            <p className="text-sm text-muted-foreground">
              Remove all personal information from your uploaded documents before storage. This action is irreversible.
            </p>
          </div>
          <Button onClick={handleAnonymize} disabled={isAnonymizing || anonymized}>
            {isAnonymizing ? 'Anonymizing...' : (anonymized ? 'Anonymized' : 'Anonymize Now')}
            <FileLock className="ml-2 h-4 w-4" />
          </Button>
        </CardContent>
      </Card>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Disclaimer</AlertTitle>
        <AlertDescription>
          This is a mock readiness report, not an official credit score from a bureau like CIBIL. It is intended to help you understand your financial profile.
        </AlertDescription>
      </Alert>
    </div>
  );
}
