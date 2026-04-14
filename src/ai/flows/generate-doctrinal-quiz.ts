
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
      concept: z.string().describe('Un concepto doctrinal extraído de las escrituras.'),
      scriptureReference: z
        .string()
        .describe('La referencia de las escrituras donde se encuentra el concepto (ej. "Mosíah 3:19").'),
    })
  ).describe('Una lista de conceptos doctrinales y sus referencias correspondientes.')
});
export type GenerateDoctrinalQuizInput = z.infer<typeof GenerateDoctrinalQuizInputSchema>;

// Esquema de Salida para una sola pregunta
const QuizQuestionSchema = z.object({
  question: z.string().describe('La pregunta del cuestionario en español.'),
  correctAnswer: z.string().describe('La referencia correcta de la escritura para la pregunta.'),
  conceptTested: z.string().describe('El concepto doctrinal evaluado por la pregunta.'),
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
  prompt: `Eres un asistente útil especializado en crear cuestionarios sobre doctrina.
Tu tarea es generar preguntas de cuestionario en español basadas en los conceptos doctrinales y sus pasajes de las escrituras asociados.
Para *cada* concepto proporcionado, crea una pregunta que pida al usuario identificar el pasaje de las escrituras donde se encuentra ese concepto.

Aquí están los conceptos doctrinales y sus referencias correspondientes:

{{#each doctrinalConcepts}}
- Concepto: "{{{concept}}}"
  Referencia: "{{{scriptureReference}}}"
{{/each}}

Genera un array de preguntas de cuestionario en el formato JSON exacto especificado por el esquema de salida.
Cada pregunta debe ser una cadena en español, por ejemplo: "¿En qué pasaje de las escrituras se encuentra el concepto de '{{concept}}'?"
El campo 'correctAnswer' debe contener la referencia exacta de la escritura proporcionada para el concepto.
El campo 'conceptTested' debe contener el concepto exacto de la entrada.`,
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
