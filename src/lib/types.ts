import { z } from 'zod';

export const formSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  dob: z.date({ required_error: 'Date of birth is required' }),
  address: z.string().min(1, 'Address is required'),
  phone: z.string().min(1, 'Phone number is required'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  nationalId: z.string().optional(),
  consent: z.boolean().refine((val) => val === true, {
    message: 'You must consent to document processing',
  }),
});

export type StepInFormValues = z.infer<typeof formSchema>;

export type DocumentCounts = {
  electricityBills: number;
  waterBills: number;
  phoneBills: number;
  incomeProof: number;
  insurancePremium: number;
  propertyTax: number;
  buildingTax: number;
  rentReceipts: number;
  additionalBills: number;
};

export type ScoringInput = StepInFormValues & DocumentCounts;

export type ScoreCategory = {
  name: string;
  points: number;
  maxPoints: number;
  reason: string;
};

export type ScoreResult = {
  totalScore: number;
  classification: string;
  color: string;
  breakdown: ScoreCategory[];
  positives: string[];
  concerns: string[];
};

export type ProcessedData = {
  formData: StepInFormValues;
  scoreResult: ScoreResult;
  docCounts: DocumentCounts;
  documents?: string[];
};
