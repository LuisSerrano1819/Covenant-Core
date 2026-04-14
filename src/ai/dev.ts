import { config } from 'dotenv';
config();

import '@/ai/flows/extract-scripture-concepts.ts';
import '@/ai/flows/generate-doctrinal-quiz.ts';
import '@/ai/flows/fetch-scripture-text.ts';
