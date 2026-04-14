
'use server';
/**
 * @fileOverview Un flujo de Genkit para generar preguntas de cuestionario personalizadas en español basadas en conceptos doctrinales.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Esquema de Entrada
const GenerateDoctrinalQuizInputSchema = z.object({
  doctrinalConcepts: z.array(
    z.object({
      concept: z.string().describe('Un concepto doctrinal o principio extraído de las escrituras.'),
      scriptureReference: z
        .string()
        .describe('La referencia de las escrituras donde se encuentra el concepto (ej. "Abraham 2:11").'),
    })
  ).describe('Una lista de conceptos doctrinales y sus referencias correspondientes.')
});
export type GenerateDoctrinalQuizInput = z.infer<typeof GenerateDoctrinalQuizInputSchema>;

// Esquema de Salida para una sola pregunta
const QuizQuestionSchema = z.object({
  conceptText: z.string().describe('El texto o descripción del principio doctrinal (ej. "El Señor prometió a Abraham que su descendencia llevaría este ministerio...").'),
  correctAnswer: z.string().describe('La referencia correcta de la escritura.'),
  conceptTested: z.string().describe('El nombre corto del concepto evaluado.'),
});

// Esquema de Salida para todo el cuestionario
const GenerateDoctrinalQuizOutputSchema = z.array(QuizQuestionSchema)
  .describe('Un array de preguntas de cuestionario en español.');
export type GenerateDoctrinalQuizOutput = z.infer<typeof GenerateDoctrinalQuizOutputSchema>;

// Función envoltorio para llamar al flujo
export async function generateDoctrinalQuiz(
  input: GenerateDoctrinalQuizInput
): Promise<GenerateDoctrinalQuizOutput> {
  return generateDoctrinalQuizFlow(input);
}

// Definición del Prompt
const quizPrompt = ai.definePrompt({
  name: 'generateDoctrinalQuizPrompt',
  input: {schema: GenerateDoctrinalQuizInputSchema},
  output: {schema: GenerateDoctrinalQuizOutputSchema},
  prompt: `Eres un asistente especializado en educación religiosa.
Tu tarea es generar un cuestionario en español donde el usuario debe identificar el pasaje correcto para un principio doctrinal dado.

Para cada concepto en la lista, crea una descripción clara y profunda del principio o verdad que se enseña en ese pasaje. No menciones la referencia dentro de la descripción.

Aquí están los datos:
{{#each doctrinalConcepts}}
- Concepto: "{{{concept}}}"
  Referencia: "{{{scriptureReference}}}"
{{/each}}

Formato de salida esperado:
- conceptText: Una frase explicativa o cita resumida del principio. Ejemplo: "El Señor prometió a Abraham que su descendencia llevaría este ministerio y sacerdocio a todas las naciones."
- correctAnswer: La referencia exacta proporcionada.
- conceptTested: El nombre original del concepto.

Responde únicamente con el JSON solicitado.`,
});

// Definición del flujo Genkit
const generateDoctrinalQuizFlow = ai.defineFlow(
  {
    name: 'generateDoctrinalQuizFlow',
    inputSchema: GenerateDoctrinalQuizInputSchema,
    outputSchema: GenerateDoctrinalQuizOutputSchema,
  },
  async (input) => {
    const {output} = await quizPrompt(input);
    if (!output) {
      throw new Error('Error al generar las preguntas del cuestionario.');
    }
    return output;
  }
);
