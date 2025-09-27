'use server';

import { calculateThinFileScore } from '@/lib/scoring';
import { generatePersonalizedRecommendations } from '@/ai/flows/generate-personalized-recommendations';
import { anonymizeDocuments } from '@/ai/flows/anonymize-documents';
import type { DocumentCounts, ProcessedData, ScoreResult, StepInFormValues } from '@/lib/types';
import type { GeneratePersonalizedRecommendationsInput } from '@/ai/flows/generate-personalized-recommendations';

export async function generateReportAction(
  formData: Record<string, any>, 
  docCounts: DocumentCounts,
  documents: string[]
): Promise<{ success: boolean; data?: string; error?: string }> {
  try {
    const scoreResult = calculateThinFileScore(docCounts);
    
    // We are converting date string back to Date object for type consistency
    const processedFormData: StepInFormValues = {
      ...formData,
      dob: new Date(formData.dob),
    } as StepInFormValues;

    // Remove documents from the data passed to the URL to avoid "Request Entity Too Large" error.
    const dataToEncode: Omit<ProcessedData, 'documents'> = {
      formData: processedFormData,
      scoreResult,
      docCounts,
    };
    
    const dataString = JSON.stringify(dataToEncode);
    const encodedData = Buffer.from(dataString).toString('base64');
    
    // We can still kick off the anonymization process in the background if needed,
    // without waiting for it or passing the documents to the next page.
    // For now, we'll just handle it on the results page.

    return { success: true, data: encodedData };

  } catch (error) {
    console.error('Error in generateReportAction:', error);
    return { success: false, error: 'Failed to process the report.' };
  }
}

export async function getRecommendationsAction(
  formData: StepInFormValues,
  scoreResult: ScoreResult,
  docCounts: DocumentCounts
): Promise<{ recommendations: string[] }> {
    try {
        const input: GeneratePersonalizedRecommendationsInput = {
            firstName: formData.firstName,
            lastName: formData.lastName,
            dob: formData.dob.toLocaleDateString(),
            address: formData.address,
            phoneMasked: formData.phone.slice(0, -4) + 'xxxx',
            email: formData.email || '',
            nationalIdMasked: formData.nationalId ? `xxxx-xxxx-${formData.nationalId.slice(-4)}` : '',
            electricityCount: docCounts.electricityBills,
            waterCount: docCounts.waterBills,
            phoneCount: docCounts.phoneBills,
            incomeDocs: docCounts.incomeProof,
            insuranceDocs: docCounts.insurancePremium,
            rentDocs: docCounts.rentReceipts,
            score: scoreResult.totalScore,
            positives: scoreResult.positives,
            concerns: scoreResult.concerns,
        };
        const result = await generatePersonalizedRecommendations(input);
        return { recommendations: result.recommendations };
    } catch (error) {
        console.error("Error fetching recommendations:", error);
        return { recommendations: ["We couldn't generate recommendations at this time. Please try again later."] };
    }
}


export async function anonymizeDocumentsAction(documents: string[]): Promise<{anonymizedDocs: string[]}> {
    try {
        const result = await anonymizeDocuments({ documents });
        return { anonymizedDocs: result.anonymizedDocuments };
    } catch(error) {
        console.error("Error anonymizing documents:", error);
        return { anonymizedDocs: [] };
    }
}
