
'use server';
/**
 * @fileOverview Este archivo implementa un flujo de Genkit para extraer conceptos doctrinales clave de pasajes de las escrituras en español.
 *
 * - extractScriptureConcepts - Función que maneja el proceso de extracción de conceptos.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ExtractScriptureConceptsInputSchema = z.object({
  passage: z.string().describe('El pasaje de las escrituras a analizar.'),
});
export type ExtractScriptureConceptsInput = z.infer<typeof ExtractScriptureConceptsInputSchema>;

const ExtractScriptureConceptsOutputSchema = z.object({
  concepts: z
    .array(z.string())
    .describe('Un array de conceptos doctrinales clave, principios y temas extraídos del pasaje en español.'),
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
  prompt: `Eres un experto en doctrina cristiana y análisis de escrituras. Tu tarea es leer cuidadosamente el pasaje de las escrituras proporcionado e identificar todos los conceptos doctrinales, principios y temas clave contenidos en él.

Debes listar estos conceptos en español como un array de cadenas en formato JSON. No incluyas texto introductorio ni de conclusión, solo el array JSON.

Pasaje de las escrituras: """{{{passage}}}"""`,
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
