
"use client";

import { useState, useEffect, useMemo } from 'react';
import { getScriptures, saveQuizAttempt } from '@/lib/storage';
import { ScriptureEntry, QuizAttempt } from '@/types/scriptures';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { BrainCircuit, Loader2, CheckCircle2, XCircle, ChevronRight, History, PlayCircle, Sparkles, BookOpen } from 'lucide-react';
import { generateDoctrinalQuiz, GenerateDoctrinalQuizOutput } from '@/ai/flows/generate-doctrinal-quiz';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function QuizPage() {
  const [scriptures, setScriptures] = useState<ScriptureEntry[]>([]);
  const [gameState, setGameState] = useState<'idle' | 'loading' | 'active' | 'finished'>('idle');
  const [questions, setQuestions] = useState<GenerateDoctrinalQuizOutput>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    setScriptures(getScriptures());
  }, []);

  const startQuiz = async () => {
    if (scriptures.length < 4) {
      toast({
        title: "Biblioteca pequeña",
        description: "Añade al menos 4 escrituras para poder generar opciones de respuesta desde tu propia colección."
      });
      return;
    }

    setGameState('loading');
    try {
      // Preparamos los datos para el flujo de IA. 
      // Si una escritura no tiene conceptos analizados, usamos su texto completo como base para que la IA genere la descripción.
      const quizInputs = scriptures.map(s => ({
        concept: s.concepts && s.concepts.length > 0 ? s.concepts[0] : s.text,
        scriptureReference: s.reference
      }));

      // Mezclamos y tomamos hasta 5 preguntas para la sesión
      const shuffledInputs = [...quizInputs].sort(() => 0.5 - Math.random()).slice(0, 5);
      
      const quiz = await generateDoctrinalQuiz({ doctrinalConcepts: shuffledInputs });
      setQuestions(quiz);
      setGameState('active');
      setCurrentIndex(0);
      setAnswers([]);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error al generar",
        description: "No pudimos crear el cuestionario en este momento. Por favor, intenta de nuevo."
      });
      setGameState('idle');
    }
  };

  const currentQuestion = questions[currentIndex];

  const currentOptions = useMemo(() => {
    if (!isClient || !currentQuestion || scriptures.length < 4) return [];
    
    const correct = currentQuestion.correctAnswer;
    // Las opciones de distracción se sacan EXCLUSIVAMENTE de las otras referencias en la biblioteca del usuario
    const others = scriptures
      .map(s => s.reference)
      .filter(ref => ref !== correct);
    
    const distractors = others.sort(() => 0.5 - Math.random()).slice(0, 3);
    
    return [correct, ...distractors].sort(() => 0.5 - Math.random());
  }, [currentIndex, questions, scriptures, isClient]);

  const handleNext = () => {
    if (!selectedAnswer) return;

    if (!showFeedback) {
      setShowFeedback(true);
      return;
    }

    const newAnswers = [...answers, selectedAnswer];
    setAnswers(newAnswers);
    setSelectedAnswer('');
    setShowFeedback(false);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      finishQuiz(newAnswers);
    }
  };

  const finishQuiz = (finalAnswers: string[]) => {
    const score = finalAnswers.reduce((acc, ans, idx) => 
      ans === questions[idx].correctAnswer ? acc + 1 : acc, 0
    );

    const attempt: QuizAttempt = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      score,
      totalQuestions: questions.length,
      details: questions.map((q, idx) => ({
        question: q.conceptText,
        userAnswer: finalAnswers[idx],
        correctAnswer: q.correctAnswer,
        isCorrect: finalAnswers[idx] === q.correctAnswer,
        concept: q.conceptTested
      }))
    };

    saveQuizAttempt(attempt);
    setGameState('finished');
  };

  if (!isClient) return null;

  const progress = questions.length > 0 ? (currentIndex / questions.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-background pb-20 md:pt-20">
      <Navbar />
      
      <main className="max-w-3xl mx-auto p-4 md:p-8 space-y-8">
        <header className="space-y-1">
          <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
            <BrainCircuit className="text-accent" />
            Práctica Doctrinal
          </h1>
          <p className="text-muted-foreground">Pon a prueba tu dominio de los principios guardados.</p>
        </header>

        {gameState === 'idle' && (
          <Card className="border-border/60">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center space-y-6">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                <PlayCircle size={48} className="text-primary" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold font-headline">Cuestionario Personalizado</h2>
                <p className="text-muted-foreground max-w-sm">
                  Las preguntas se basan en tu propia biblioteca. Las opciones de respuesta serán otras referencias de tu colección personal.
                </p>
                {scriptures.length < 4 && (
                  <p className="text-xs text-destructive font-medium bg-destructive/10 p-2 rounded-md">
                    Necesitas al menos 4 escrituras para empezar. Actualmente tienes {scriptures.length}.
                  </p>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                <Button size="lg" onClick={startQuiz} className="px-8" disabled={scriptures.length < 4}>
                  Empezar Sesión
                </Button>
                <Link href="/progress">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    <History className="mr-2 w-4 h-4" /> Historial
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {gameState === 'loading' && (
          <div className="flex flex-col items-center justify-center py-20 space-y-6">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold flex items-center gap-2 justify-center">
                <Sparkles size={20} className="text-accent" />
                Preparando preguntas
              </h3>
              <p className="text-muted-foreground">Analizando tu biblioteca personal para generar desafíos...</p>
            </div>
          </div>
        )}

        {gameState === 'active' && currentQuestion && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between px-1">
              <span className="text-sm font-medium text-muted-foreground">Pregunta {currentIndex + 1} de {questions.length}</span>
              <span className="text-sm font-medium text-primary">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            
            <Card className="border-border/60 shadow-lg overflow-hidden">
              <CardHeader className="bg-primary/5 pb-8 border-b">
                <div className="flex justify-center mb-4">
                  <BookOpen className="text-primary/40" size={32} />
                </div>
                <CardTitle className="text-lg leading-relaxed text-center font-body font-medium italic">
                  "{currentQuestion.conceptText}"
                </CardTitle>
                <p className="text-center text-sm font-bold text-primary mt-6 uppercase tracking-widest">
                  ¿En qué pasaje se encuentra?
                </p>
              </CardHeader>
              <CardContent className="space-y-6 pt-8">
                <RadioGroup 
                  value={selectedAnswer} 
                  onValueChange={setSelectedAnswer}
                  className="space-y-3"
                  disabled={showFeedback}
                >
                  {currentOptions.map((option, idx) => {
                    const isCorrect = option === currentQuestion.correctAnswer;
                    const isSelected = selectedAnswer === option;
                    
                    let bgClass = "bg-card border-border hover:bg-muted/50";
                    if (showFeedback) {
                      if (isCorrect) bgClass = "bg-green-50 border-green-500 text-green-700";
                      else if (isSelected) bgClass = "bg-red-50 border-red-500 text-red-700";
                    } else if (isSelected) {
                      bgClass = "bg-primary/5 border-primary ring-1 ring-primary";
                    }

                    return (
                      <div key={idx} className={`flex items-center space-x-2 border rounded-xl p-4 transition-all cursor-pointer ${bgClass}`}>
                        <RadioGroupItem value={option} id={`option-${idx}`} className="sr-only" />
                        <Label 
                          htmlFor={`option-${idx}`} 
                          className="flex-1 cursor-pointer flex items-center justify-between"
                        >
                          <span className="font-semibold text-base">{option}</span>
                          {showFeedback && isCorrect && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                          {showFeedback && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-600" />}
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>

                {showFeedback && (
                  <div className={`p-4 rounded-xl flex gap-3 animate-in zoom-in-95 duration-300 ${
                    selectedAnswer === currentQuestion.correctAnswer ? 'bg-green-100/30' : 'bg-red-100/30'
                  }`}>
                    <div className="space-y-1">
                      <p className="font-bold text-sm">
                        {selectedAnswer === currentQuestion.correctAnswer ? '¡Excelente!' : 'Sigue practicando...'}
                      </p>
                      <p className="text-sm opacity-80">
                        Este principio se enseña en <span className="font-bold">{currentQuestion.correctAnswer}</span>.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
              <CardFooter className="pb-8">
                <Button 
                  className="w-full gap-2 h-14 text-lg rounded-xl shadow-md transition-all active:scale-95" 
                  onClick={handleNext}
                  disabled={!selectedAnswer}
                >
                  {!showFeedback ? 'Comprobar' : currentIndex === questions.length - 1 ? 'Ver Resultados' : 'Siguiente Pregunta'}
                  {showFeedback && <ChevronRight size={20} />}
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}

        {gameState === 'finished' && (
          <Card className="animate-in zoom-in-95 duration-500 border-border/60">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center space-y-8">
              <div className="relative">
                <div className="w-40 h-40 rounded-full border-8 border-accent/20 flex items-center justify-center">
                  <div className="w-32 h-32 rounded-full border-4 border-accent flex items-center justify-center bg-accent/5">
                    <span className="text-4xl font-bold text-primary">
                      {Math.round((answers.reduce((acc, ans, idx) => ans === questions[idx].correctAnswer ? acc + 1 : acc, 0) / questions.length) * 100)}%
                    </span>
                  </div>
                </div>
                <div className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground p-2 rounded-full border-4 border-background shadow-lg">
                  <CheckCircle2 size={28} />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold font-headline">¡Sesión Finalizada!</h2>
                <p className="text-muted-foreground text-lg">
                  Has identificado correctamente {answers.reduce((acc, ans, idx) => ans === questions[idx].correctAnswer ? acc + 1 : acc, 0)} de {questions.length} principios de tu biblioteca.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md justify-center">
                <Button onClick={startQuiz} className="flex-1 h-12 rounded-xl">Otra Sesión</Button>
                <Link href="/library" className="flex-1">
                  <Button variant="outline" className="w-full h-12 rounded-xl">Ir a la Biblioteca</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
