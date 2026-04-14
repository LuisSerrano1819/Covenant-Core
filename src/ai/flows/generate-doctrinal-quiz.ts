'use server';
/**
 * @fileOverview A Genkit flow for generating personalized quiz questions based on doctrinal concepts.
 *
 * - generateDoctrinalQuiz - A function that generates a quiz.
 * - GenerateDoctrinalQuizInput - The input type for the generateDoctrinalQuiz function.
 * - GenerateDoctrinalQuizOutput - The return type for the generateDoctrinalQuiz function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const GenerateDoctrinalQuizInputSchema = z.object({
  doctrinalConcepts: z.array(
    z.object({
      concept: z.string().describe('A doctrinal concept extracted from scripture.'),
      scriptureReference: z
        .string()
        .describe('The scripture reference where the concept is found (e.g., "Mosiah 3:19").'),
    })
  ).describe('A list of doctrinal concepts and their corresponding scripture references.')
});
export type GenerateDoctrinalQuizInput = z.infer<typeof GenerateDoctrinalQuizInputSchema>;

// Output Schema for a single quiz question
const QuizQuestionSchema = z.object({
  question: z.string().describe('The quiz question.'),
  correctAnswer: z.string().describe('The correct scripture reference for the question.'),
  conceptTested: z.string().describe('The doctrinal concept tested by the question.'),
});

// Output Schema for the entire quiz
const GenerateDoctrinalQuizOutputSchema = z.array(QuizQuestionSchema)
  .describe('An array of quiz questions.');
export type GenerateDoctrinalQuizOutput = z.infer<typeof GenerateDoctrinalQuizOutputSchema>;

// Wrapper function to call the flow
export async function generateDoctrinalQuiz(
  input: GenerateDoctrinalQuizInput
): Promise<GenerateDoctrinalQuizOutput> {
  return generateDoctrinalQuizFlow(input);
}

// Prompt definition
const quizPrompt = ai.definePrompt({
  name: 'generateDoctrinalQuizPrompt',
  input: {schema: GenerateDoctrinalQuizInputSchema},
  output: {schema: GenerateDoctrinalQuizOutputSchema},
  prompt: `You are a helpful assistant specialized in creating quizzes about LDS doctrine.
Your task is to generate quiz questions based on the provided doctrinal concepts and their associated scripture passages.
For *each* concept provided, create a question that asks the user to identify the scripture passage where that concept is found.

Here are the doctrinal concepts and their corresponding scripture references:

{{#each doctrinalConcepts}}
- Concept: "{{{concept}}}"
  Scripture Reference: "{{{scriptureReference}}}"
{{/each}}

Generate an array of quiz questions in the exact JSON format specified by the output schema.
Each question should be a string, for example: "In which scripture passage is the concept of '{{concept}}' found?"
The 'correctAnswer' field must contain the exact scripture reference provided for the concept.
The 'conceptTested' field must contain the exact concept from the input.`,
});

// Genkit Flow definition
const generateDoctrinalQuizFlow = ai.defineFlow(
  {
    name: 'generateDoctrinalQuizFlow',
    inputSchema: GenerateDoctrinalQuizInputSchema,
    outputSchema: GenerateDoctrinalQuizOutputSchema,
  },
  async (input) => {
    const {output} = await quizPrompt(input);
    if (!output) {
      throw new Error('Failed to generate quiz questions.');
    }
    return output;
  }
);
