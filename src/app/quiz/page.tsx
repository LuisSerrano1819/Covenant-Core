
"use client";

import { useState, useEffect, useMemo } from 'react';
import { getScriptures, saveQuizAttempt } from '@/lib/storage';
import { ScriptureEntry, QuizAttempt } from '@/types/scriptures';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { BrainCircuit, CheckCircle2, XCircle, ChevronRight, History, PlayCircle, BookOpen, Layers, RotateCw, ChevronLeft } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

interface LocalQuestion {
  conceptText: string;
  correctAnswer: string;
  conceptTested: string;
}

export default function QuizPage() {
  const [scriptures, setScriptures] = useState<ScriptureEntry[]>([]);
  const [flashcardDeck, setFlashcardDeck] = useState<ScriptureEntry[]>([]);
  const [gameState, setGameState] = useState<'idle' | 'loading' | 'active' | 'finished' | 'flashcards'>('idle');
  const [questions, setQuestions] = useState<LocalQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    setScriptures(getScriptures());
  }, []);

  const startQuiz = () => {
    if (scriptures.length < 4) {
      toast({
        title: "Biblioteca pequeña",
        description: "Añade al menos 4 escrituras para poder generar opciones de respuesta desde tu propia colección."
      });
      return;
    }

    setGameState('loading');
    
    setTimeout(() => {
      const shuffled = [...scriptures].sort(() => 0.5 - Math.random()).slice(0, 5);
      
      const localQuestions: LocalQuestion[] = shuffled.map(s => ({
        conceptText: s.concepts && s.concepts.length > 0 ? s.concepts[0] : s.text,
        correctAnswer: s.reference,
        conceptTested: s.concepts && s.concepts.length > 0 ? s.concepts[0] : 'Escritura'
      }));

      setQuestions(localQuestions);
      setGameState('active');
      setCurrentIndex(0);
      setAnswers([]);
      setShowFeedback(false);
      setSelectedAnswer('');
    }, 400);
  };

  const startFlashcards = () => {
    if (scriptures.length < 1) {
      toast({
        title: "Biblioteca vacía",
        description: "Añade al menos una escritura para practicar con tarjetas."
      });
      return;
    }
    
    // Crear un mazo aleatorio cada vez que se inicia
    const randomDeck = [...scriptures].sort(() => 0.5 - Math.random());
    setFlashcardDeck(randomDeck);
    setGameState('flashcards');
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const currentQuestion = questions[currentIndex];
  const currentFlashcard = flashcardDeck[currentIndex];

  const currentOptions = useMemo(() => {
    if (!isClient || !currentQuestion || scriptures.length < 4) return [];
    
    const correct = currentQuestion.correctAnswer;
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

  const quizProgress = questions.length > 0 ? (currentIndex / questions.length) * 100 : 0;
  const flashcardProgress = flashcardDeck.length > 0 ? ((currentIndex + 1) / flashcardDeck.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-background pb-20 md:pt-20">
      <Navbar />
      
      <main className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
        <header className="space-y-1">
          <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
            <BrainCircuit className="text-accent" />
            Práctica Doctrinal
          </h1>
          <p className="text-muted-foreground">Repasa los principios de tu biblioteca personal.</p>
        </header>

        {gameState === 'idle' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-border/60 hover:shadow-md transition-shadow">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center space-y-6">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                  <PlayCircle size={40} className="text-primary" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-xl font-bold font-headline">Cuestionario de Estudio</h2>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    Identifica el pasaje correcto basado en el principio o texto de tus escrituras guardadas.
                  </p>
                </div>
                <Button size="lg" onClick={startQuiz} className="w-full max-w-[200px]" disabled={scriptures.length < 4}>
                  Empezar Cuestionario
                </Button>
                {scriptures.length < 4 && (
                  <p className="text-[10px] text-destructive font-medium">Necesitas 4 escrituras mínimo</p>
                )}
              </CardContent>
            </Card>

            <Card className="border-border/60 hover:shadow-md transition-shadow">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center space-y-6">
                <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center">
                  <Layers size={40} className="text-accent-foreground" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-xl font-bold font-headline">Tarjetas Mnemotécnicas</h2>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    Mira la referencia y trata de recordar el texto de la escritura antes de voltear la tarjeta.
                  </p>
                </div>
                <Button variant="outline" size="lg" onClick={startFlashcards} className="w-full max-w-[200px]" disabled={scriptures.length < 1}>
                  Estudiar Tarjetas
                </Button>
                {scriptures.length < 1 && (
                  <p className="text-[10px] text-destructive font-medium">Añade escrituras primero</p>
                )}
              </CardContent>
            </Card>

            <div className="md:col-span-2 flex justify-center">
               <Link href="/progress">
                <Button variant="ghost" className="text-muted-foreground">
                  <History className="mr-2 w-4 h-4" /> Ver Historial de Progreso
                </Button>
              </Link>
            </div>
          </div>
        )}

        {gameState === 'loading' && (
          <div className="flex flex-col items-center justify-center py-20 space-y-6">
            <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
            <p className="text-muted-foreground font-medium">Preparando sesión...</p>
          </div>
        )}

        {gameState === 'active' && currentQuestion && (
          <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between px-1">
              <span className="text-sm font-medium text-muted-foreground">Pregunta {currentIndex + 1} de {questions.length}</span>
              <span className="text-sm font-medium text-primary">{Math.round(quizProgress)}%</span>
            </div>
            <Progress value={quizProgress} className="h-2" />
            
            <Card className="border-border/60 shadow-lg">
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
                <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer} className="space-y-3" disabled={showFeedback}>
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
                        <Label htmlFor={`option-${idx}`} className="flex-1 cursor-pointer flex items-center justify-between">
                          <span className="font-semibold text-base">{option}</span>
                          {showFeedback && isCorrect && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                          {showFeedback && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-600" />}
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>
              </CardContent>
              <CardFooter className="pb-8">
                <Button className="w-full h-14 text-lg rounded-xl" onClick={handleNext} disabled={!selectedAnswer}>
                  {!showFeedback ? 'Comprobar' : currentIndex === questions.length - 1 ? 'Ver Resultados' : 'Siguiente'}
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}

        {gameState === 'flashcards' && currentFlashcard && (
          <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center justify-between px-1">
              <span className="text-sm font-medium text-muted-foreground">Tarjeta {currentIndex + 1} de {flashcardDeck.length}</span>
              <span className="text-sm font-medium text-primary">{Math.round(flashcardProgress)}%</span>
            </div>
            <Progress value={flashcardProgress} className="h-2" />

            <div 
              className="perspective-1000 w-full h-[400px] cursor-pointer"
              onClick={() => setIsFlipped(!isFlipped)}
            >
              <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
                {/* Frente: Muestra la referencia en grande */}
                <div className="absolute inset-0 w-full h-full backface-hidden">
                  <Card className="w-full h-full flex flex-col items-center justify-center p-8 border-border/60 shadow-xl bg-card">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">Referencia del Pasaje</p>
                    <div className="flex-1 flex items-center justify-center">
                      <p className="text-5xl md:text-7xl font-black text-primary tracking-tighter text-center">
                        {currentFlashcard.reference}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center gap-2 text-primary font-semibold text-sm animate-pulse">
                      <RotateCw size={16} /> Haz clic para ver el contenido
                    </div>
                  </Card>
                </div>
                {/* Detrás: Muestra el texto de la escritura */}
                <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180">
                  <Card className="w-full h-full flex flex-col items-center justify-center p-8 border-accent/20 shadow-xl bg-accent/5">
                    <p className="text-xs font-bold text-accent-foreground uppercase tracking-widest mb-4">Texto de la Escritura</p>
                    <div className="flex-1 flex items-center justify-center overflow-auto px-4">
                      <p className="text-xl md:text-2xl font-medium italic text-center leading-relaxed">
                        "{currentFlashcard.text}"
                      </p>
                    </div>
                    <Button variant="ghost" className="mt-4 text-primary">Volver a la referencia</Button>
                  </Card>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <Button 
                variant="outline" 
                className="flex-1 h-12 rounded-xl"
                disabled={currentIndex === 0}
                onClick={() => {
                  setCurrentIndex(currentIndex - 1);
                  setIsFlipped(false);
                }}
              >
                <ChevronLeft className="mr-2 h-4 w-4" /> Anterior
              </Button>
              {currentIndex < flashcardDeck.length - 1 ? (
                <Button 
                  className="flex-1 h-12 rounded-xl"
                  onClick={() => {
                    setCurrentIndex(currentIndex + 1);
                    setIsFlipped(false);
                  }}
                >
                  Siguiente <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button 
                  className="flex-1 h-12 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90"
                  onClick={() => setGameState('idle')}
                >
                  Finalizar Sesión
                </Button>
              )}
            </div>
            
            <p className="text-center text-xs text-muted-foreground italic">
              Mira la referencia y trata de recitar el texto antes de girar la tarjeta.
            </p>
          </div>
        )}

        {gameState === 'finished' && (
          <Card className="max-w-xl mx-auto border-border/60">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center space-y-8">
              <div className="relative">
                <div className="w-32 h-32 rounded-full border-4 border-accent flex items-center justify-center bg-accent/5">
                  <span className="text-4xl font-bold text-primary">
                    {Math.round((answers.reduce((acc, ans, idx) => ans === questions[idx].correctAnswer ? acc + 1 : acc, 0) / questions.length) * 100)}%
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold font-headline">¡Sesión Finalizada!</h2>
                <p className="text-muted-foreground">
                  Has identificado correctamente {answers.reduce((acc, ans, idx) => ans === questions[idx].correctAnswer ? acc + 1 : acc, 0)} de {questions.length} pasajes.
                </p>
              </div>
              <div className="flex gap-4 w-full">
                <Button onClick={startQuiz} className="flex-1 h-12">Otra Sesión</Button>
                <Button variant="outline" onClick={() => setGameState('idle')} className="flex-1 h-12">Menú Principal</Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      <style jsx global>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .transform-style-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
}
