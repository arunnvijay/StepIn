'use server';

/**
 * @fileOverview This flow anonymizes user uploaded documents after the Thin-file Score is calculated.
 *
 * - anonymizeDocuments - A function that handles the document anonymization process.
 * - AnonymizeDocumentsInput - The input type for the anonymizeDocuments function.
 * - AnonymizeDocumentsOutput - The return type for the anonymizeDocuments function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnonymizeDocumentsInputSchema = z.object({
  documents: z
    .array(z.string())
    .describe(
      'An array of document data URIs that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});
export type AnonymizeDocumentsInput = z.infer<typeof AnonymizeDocumentsInputSchema>;

const AnonymizeDocumentsOutputSchema = z.object({
  anonymizedDocuments: z
    .array(z.string())
    .describe('An array of anonymized document data URIs.'),
});
export type AnonymizeDocumentsOutput = z.infer<typeof AnonymizeDocumentsOutputSchema>;

export async function anonymizeDocuments(input: AnonymizeDocumentsInput): Promise<AnonymizeDocumentsOutput> {
  return anonymizeDocumentsFlow(input);
}

const anonymizeDocumentsPrompt = ai.definePrompt({
  name: 'anonymizeDocumentsPrompt',
  input: {schema: AnonymizeDocumentsInputSchema},
  output: {schema: AnonymizeDocumentsOutputSchema},
  prompt: `You are an expert in data anonymization. You will receive a list of documents as data URIs, and you will return a list of anonymized documents.

  The anonymized documents should have all personally identifiable information (PII) removed or redacted. This includes names, addresses, phone numbers, email addresses, Aadhaar numbers, and any other information that could be used to identify the individual.

  Do not change the format or content of the document other than to redact PII.

  The documents are provided as data URIs, so you can use the {{media url=document}} Handlebars helper to process them.

  Here are the documents to anonymize:
  {{#each documents}}
    Document {{@index}}: {{media url=this}}
  {{/each}}`,
});

const anonymizeDocumentsFlow = ai.defineFlow(
  {
    name: 'anonymizeDocumentsFlow',
    inputSchema: AnonymizeDocumentsInputSchema,
    outputSchema: AnonymizeDocumentsOutputSchema,
  },
  async input => {
    // Call the anonymizeDocumentsPrompt with the input to get the anonymized documents
    const {output} = await anonymizeDocumentsPrompt(input);

    // Return the anonymized documents
    return output!;
  }
);
