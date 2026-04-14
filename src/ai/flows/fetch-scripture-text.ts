'use server';
/**
 * @fileOverview Un flujo de Genkit para buscar el texto de una escritura basado en su referencia.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FetchScriptureTextInputSchema = z.object({
  reference: z.string().describe('La referencia de la escritura (ej. "1 Nefi 3:7").'),
});
export type FetchScriptureTextInput = z.infer<typeof FetchScriptureTextInputSchema>;

const FetchScriptureTextOutputSchema = z.object({
  text: z.string().describe('El texto completo del pasaje en español.'),
});
export type FetchScriptureTextOutput = z.infer<typeof FetchScriptureTextOutputSchema>;

export async function fetchScriptureText(
  input: FetchScriptureTextInput
): Promise<FetchScriptureTextOutput> {
  return fetchScriptureTextFlow(input);
}

const fetchPrompt = ai.definePrompt({
  name: 'fetchScriptureTextPrompt',
  input: { schema: FetchScriptureTextInputSchema },
  output: { schema: FetchScriptureTextOutputSchema },
  prompt: `Eres un experto en las escrituras. Tu tarea es proporcionar el texto EXACTO y completo en español para la referencia bibliográfica proporcionada. 

Referencia: "{{{reference}}}"

Responde únicamente con el objeto JSON que contiene el campo "text".`,
});

const fetchScriptureTextFlow = ai.defineFlow(
  {
    name: 'fetchScriptureTextFlow',
    inputSchema: FetchScriptureTextInputSchema,
    outputSchema: FetchScriptureTextOutputSchema,
  },
  async (input) => {
    const { output } = await fetchPrompt(input);
    if (!output) throw new Error('No se pudo encontrar el texto para esa referencia.');
    return output;
  }
);
