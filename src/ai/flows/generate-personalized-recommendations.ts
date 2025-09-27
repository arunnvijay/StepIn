'use server';

/**
 * @fileOverview A flow for generating personalized recommendations to improve a user's Thin-file Score.
 *
 * - generatePersonalizedRecommendations - A function that takes user data and uploaded document information
 *   and returns a list of personalized recommendations.
 * - GeneratePersonalizedRecommendationsInput - The input type for the generatePersonalizedRecommendations function.
 * - GeneratePersonalizedRecommendationsOutput - The return type for the generatePersonalizedRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePersonalizedRecommendationsInputSchema = z.object({
  firstName: z.string().describe('The first name of the user.'),
  lastName: z.string().describe('The last name of the user.'),
  dob: z.string().describe('The date of birth of the user.'),
  address: z.string().describe('The address of the user.'),
  phoneMasked: z.string().describe('The masked phone number of the user.'),
  email: z.string().optional().describe('The email of the user, if available.'),
  nationalIdMasked: z.string().optional().describe('The masked National ID number of the user, if available.'),
  electricityCount: z
    .number()
    .describe('The number of electricity bill files uploaded.'),
  waterCount: z.number().describe('The number of water bill files uploaded.'),
  phoneCount: z.number().describe('The number of phone bill files uploaded.'),
  incomeDocs: z.number().describe('The number of income documents uploaded.'),
  insuranceDocs: z.number().describe('The number of insurance documents uploaded.'),
  rentDocs: z.number().describe('The number of rent documents uploaded.'),
  score: z.number().describe('The user Thin-file score.'),
  positives: z.array(z.string()).describe('List of positives extracted.'),
  concerns: z.array(z.string()).describe('List of concerns extracted.'),
});

export type GeneratePersonalizedRecommendationsInput =
  z.infer<typeof GeneratePersonalizedRecommendationsInputSchema>;

const GeneratePersonalizedRecommendationsOutputSchema = z.object({
  recommendations: z
    .array(z.string())
    .describe('A list of personalized recommendations to improve the Thin-file Score.'),
});

export type GeneratePersonalizedRecommendationsOutput =
  z.infer<typeof GeneratePersonalizedRecommendationsOutputSchema>;

export async function generatePersonalizedRecommendations(
  input: GeneratePersonalizedRecommendationsInput
): Promise<GeneratePersonalizedRecommendationsOutput> {
  return generatePersonalizedRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePersonalizedRecommendationsPrompt',
  input: {schema: GeneratePersonalizedRecommendationsInputSchema},
  output: {schema: GeneratePersonalizedRecommendationsOutputSchema},
  prompt: `You are StepIn Assistant, a friendly, simple, and explainable financial-inclusion advisor.

  Based on the user's profile and uploaded documents, provide 3 personalized recommendations to improve their Thin-file Score.
  The score is out of 900.
  Be concise and actionable.

  Here's the user's profile:
  First Name: {{{firstName}}}
  Last Name: {{{lastName}}}
  Date of Birth: {{{dob}}}
  Address: {{{address}}}
  Phone: {{{phoneMasked}}}
  Email: {{{email}}}
  National ID: {{{nationalIdMasked}}}

  Here's a summary of their uploaded documents:
  Electricity Bills: {{{electricityCount}}}
  Water Bills: {{{waterCount}}}
  Phone Bills: {{{phoneCount}}}
  Income Documents: {{{incomeDocs}}}
  Insurance Documents: {{{insuranceDocs}}}
  Rent Documents: {{{rentDocs}}}
  Score: {{{score}}}
  Positives: {{#each positives}}- {{{this}}}\n{{/each}}
  Concerns: {{#each concerns}}- {{{this}}}\n{{/each}}

  Respond with a list of recommendations. Focus on specific actions they can take based on the concerns listed.
  For example, if there is a concern that they have no insurance premium evidence, recommend that they upload insurance premium receipts.
  If their score is low, suggest actions such as opening a bank account, applying for a secured credit card, or maintaining online bill payments.
  Consider suggesting micro-tasks such as "upload rent receipts" or "provide 3 more months of bank statements".
  Format the recommendations as a numbered list.
  `, 
});

const generatePersonalizedRecommendationsFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedRecommendationsFlow',
    inputSchema: GeneratePersonalizedRecommendationsInputSchema,
    outputSchema: GeneratePersonalizedRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
