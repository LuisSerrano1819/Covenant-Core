'use server';
/**
 * @fileOverview This file implements a Genkit flow to extract key doctrinal concepts, principles, and themes from scripture passages.
 *
 * - extractScriptureConcepts - A function that handles the concept extraction process.
 * - ExtractScriptureConceptsInput - The input type for the extractScriptureConcepts function.
 * - ExtractScriptureConceptsOutput - The return type for the extractScriptureConcepts function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ExtractScriptureConceptsInputSchema = z.object({
  passage: z.string().describe('The scripture passage to analyze.'),
});
export type ExtractScriptureConceptsInput = z.infer<typeof ExtractScriptureConceptsInputSchema>;

const ExtractScriptureConceptsOutputSchema = z.object({
  concepts: z
    .array(z.string())
    .describe('An array of key doctrinal concepts, principles, and themes extracted from the passage.'),
});
export type ExtractScriptureConceptsOutput = z.infer<typeof ExtractScriptureConceptsOutputSchema>;

export async function extractScriptureConcepts(
  input: ExtractScriptureConceptsInput
): Promise<ExtractScriptureConceptsOutput> {
  return extractScriptureConceptsFlow(input);
}

const extractScriptureConceptsPrompt = ai.definePrompt({
  name: 'extractScriptureConceptsPrompt',
  input: { schema: ExtractScriptureConceptsInputSchema },
  output: { schema: ExtractScriptureConceptsOutputSchema },
  prompt: `You are an expert in LDS doctrine and scripture analysis. Your task is to carefully read the provided scripture passage and identify all key doctrinal concepts, principles, and themes contained within it.

List these concepts as an array of strings in JSON format. Do not include any introductory or concluding text, only the JSON array.

Scripture Passage: """{{{passage}}}"""`,
});

const extractScriptureConceptsFlow = ai.defineFlow(
  {
    name: 'extractScriptureConceptsFlow',
    inputSchema: ExtractScriptureConceptsInputSchema,
    outputSchema: ExtractScriptureConceptsOutputSchema,
  },
  async (input) => {
    const { output } = await extractScriptureConceptsPrompt(input);
    return output!;
  }
);
