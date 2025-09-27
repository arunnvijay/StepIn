'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { generateReportAction } from '@/app/actions';
import { formSchema, type StepInFormValues } from '@/lib/types';
import type { DocumentCounts } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { CalendarIcon, Loader2, ShieldCheck, Info, AlertTriangle } from 'lucide-react';
import { DocumentUpload } from '@/components/get-started/DocumentUpload';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const documentCategories = [
  { id: 'electricityBills', label: '3 months electricity bills', required: true, maxFiles: 3 },
  { id: 'waterBills', label: '3 months water bills', required: true, maxFiles: 3 },
  { id: 'incomeProof', label: 'Monthly salary / daily wages proof', required: true, maxFiles: 1 },
  { id: 'phoneBills', label: '3 months phone bills', optional: true, maxFiles: 3 },
  { id: 'insurancePremium', label: 'Insurance premium receipts', optional: true, maxFiles: 6 },
  { id: 'rentReceipts', label: 'Rent receipts (3 months)', optional: true, maxFiles: 3 },
  { id: 'propertyTax', label: 'Property tax', optional: true, maxFiles: 1 },
  { id: 'buildingTax', label: 'Building tax', optional: true, maxFiles: 1 },
  { id: 'additionalBills', label: 'Additional bills (Gas, Internet etc)', optional: true, maxFiles: 3 },
] as const;


export function GetStartedClientPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [docState, setDocState] = useState<Record<string, File[]>>({});
  const allDocDataUris = useRef<string[]>([]);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);

  const form = useForm<StepInFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      address: '',
      phone: '',
      email: '',
      nationalId: '',
      consent: false,
    },
  });

  const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
  };

  const handleFileChange = async (category: string, files: File[]) => {
    setDocState(prev => ({ ...prev, [category]: files }));
    const allFiles: File[] = Object.values({ ...docState, [category]: files }).flat();
    allDocDataUris.current = await Promise.all(allFiles.map(readFileAsDataURL));
    if (typeof window !== 'undefined') {
        sessionStorage.setItem('documentDataUris', JSON.stringify(allDocDataUris.current));
    }
  };

  const validateDocuments = (): boolean => {
    const requiredDocs = documentCategories.filter(cat => cat.required);
    for (const doc of requiredDocs) {
      if (!docState[doc.id] || docState[doc.id].length === 0) {
        setDocError(`Please upload at least one file for "${doc.label}".`);
        return false;
      }
    }
    setDocError(null);
    return true;
  };

  async function onSubmit(values: StepInFormValues) {
    if (!validateDocuments()) {
      return;
    }
    
    setIsSubmitting(true);

    const docCounts: DocumentCounts = {
      electricityBills: docState.electricityBills?.length ?? 0,
      waterBills: docState.waterBills?.length ?? 0,
      phoneBills: docState.phoneBills?.length ?? 0,
      incomeProof: docState.incomeProof?.length ?? 0,
      insurancePremium: docState.insurancePremium?.length ?? 0,
      propertyTax: docState.propertyTax?.length ?? 0,
      buildingTax: docState.buildingTax?.length ?? 0,
      rentReceipts: docState.rentReceipts?.length ?? 0,
      additionalBills: docState.additionalBills?.length ?? 0,
    };
    
    const formData = {
      ...values,
      dob: values.dob.toISOString(),
    };

    try {
      const result = await generateReportAction(formData, docCounts, allDocDataUris.current);
      if (result.success) {
        router.push(`/processing?data=${result.data}`);
      } else {
        // Handle error, e.g., show a toast notification
        console.error(result.error);
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error('Failed to generate report:', error);
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold font-headline">Your Details & Documents</h1>
        <p className="text-muted-foreground mt-2">
          Provide your details and upload your documents to generate your Thin-file Score.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Personal Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Rohan" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Kumar" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="dob"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date of Birth</FormLabel>
                    <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn(
                              'w-full pl-3 text-left font-normal',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            {field.value ? (
                              format(field.value, 'PPP')
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          captionLayout="dropdown-buttons"
                          fromYear={1960}
                          toYear={new Date().getFullYear()}
                          selected={field.value}
                          onSelect={(date) => {
                            field.onChange(date);
                            setIsDatePickerOpen(false);
                          }}
                          disabled={(date) =>
                            date > new Date() || date < new Date('1900-01-01')
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Street, City, State, Pincode" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone</FormLabel>
                      <FormControl>
                        <Input type="tel" placeholder="Your 10-digit mobile number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email (Optional)</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="name@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

               <FormField
                  control={form.control}
                  name="nationalId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>National identity number (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="xxxx-xxxx-1234" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Alert>
                  <ShieldCheck className="h-4 w-4" />
                  <AlertTitle>Your Privacy is Protected</AlertTitle>
                  <AlertDescription>
                    We use this info only to create your Thin-file Score. Documents are processed securely with your consent.
                  </AlertDescription>
                </Alert>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Document Upload</CardTitle>
                <p className="text-sm text-muted-foreground pt-1">Please upload digital copies of available documents (DOC, PDF, JPG, PNG). The more you provide, the better your score will be.</p>
            </CardHeader>
            <CardContent className="space-y-4">
              {documentCategories.map(cat => (
                 <DocumentUpload 
                  key={cat.id}
                  category={cat.id}
                  label={cat.label}
                  onFileChange={handleFileChange}
                  maxFiles={cat.maxFiles}
                  required={cat.required}
                  optional={cat.optional}
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt"
                />
              ))}
               {docError && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Missing Required Documents</AlertTitle>
                  <AlertDescription>{docError}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>


          <Card>
            <CardContent className="pt-6 space-y-4">
               <Alert variant="destructive">
                  <Info className="h-4 w-4" />
                  <AlertTitle>Important: Please Read</AlertTitle>
                  <AlertDescription>
                    This is a mock readiness report, not an official credit score. By proceeding, you consent to StepIn reading your documents to compute a score.
                  </AlertDescription>
                </Alert>
              <FormField
                control={form.control}
                name="consent"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        I consent to StepIn reading these documents to extract payment history and compute a Thin-file Score.
                      </FormLabel>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />
               <Button type="submit" className="w-full text-lg py-6" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate Report'
                )}
              </Button>
            </CardContent>
          </Card>
        </form>
      </Form>
    </div>
  );
}
