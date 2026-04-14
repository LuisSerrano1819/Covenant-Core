
"use client";

import { useState, useEffect } from 'react';
import { getScriptures, saveQuizAttempt } from '@/lib/storage';
import { ScriptureEntry, QuizAttempt } from '@/types/scriptures';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { BrainCircuit, Loader2, CheckCircle2, XCircle, ChevronRight, History, PlayCircle, Sparkles } from 'lucide-react';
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
  const { toast } = useToast();

  useEffect(() => {
    setScriptures(getScriptures());
  }, []);

  const startQuiz = async () => {
    if (scriptures.length < 3) {
      toast({
        title: "Se necesitan más escrituras",
        description: "Añade al menos 3 escrituras a tu biblioteca para generar un cuestionario equilibrado."
      });
      return;
    }

    setGameState('loading');
    try {
      const concepts = scriptures
        .filter(s => s.concepts.length > 0)
        .flatMap(s => s.concepts.map(c => ({
          concept: c,
          scriptureReference: s.reference
        })));

      // Barajar y tomar los primeros 5
      const shuffled = concepts.sort(() => 0.5 - Math.random()).slice(0, 5);
      
      const quiz = await generateDoctrinalQuiz({ doctrinalConcepts: shuffled });
      setQuestions(quiz);
      setGameState('active');
      setCurrentIndex(0);
      setAnswers([]);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error al generar el cuestionario",
        description: "Hubo un error al crear tu cuestionario personalizado. Por favor, inténtalo de nuevo."
      });
      setGameState('idle');
    }
  };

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
        question: q.question,
        userAnswer: finalAnswers[idx],
        correctAnswer: q.correctAnswer,
        isCorrect: finalAnswers[idx] === q.correctAnswer,
        concept: q.conceptTested
      }))
    };

    saveQuizAttempt(attempt);
    setGameState('finished');
  };

  const progress = (currentIndex / questions.length) * 100;
  const currentQuestion = questions[currentIndex];

  // Distractores de otras escrituras
  const options = currentQuestion ? Array.from(new Set([
    currentQuestion.correctAnswer,
    ...scriptures
      .map(s => s.reference)
      .filter(ref => ref !== currentQuestion.correctAnswer)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3)
  ])).sort() : [];

  return (
    <div className="min-h-screen bg-background pb-20 md:pt-20">
      <Navbar />
      
      <main className="max-w-3xl mx-auto p-4 md:p-8 space-y-8">
        <header className="space-y-1">
          <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
            <BrainCircuit className="text-accent" />
            Práctica Doctrinal
          </h1>
          <p className="text-muted-foreground">Pon a prueba tu conocimiento de las escrituras que has añadido.</p>
        </header>

        {gameState === 'idle' && (
          <Card className="border-border/60">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center space-y-6">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                <PlayCircle size={48} className="text-primary" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold font-headline">¿Listo para estudiar?</h2>
                <p className="text-muted-foreground max-w-sm">
                  Generaremos un cuestionario personalizado basado en los conceptos doctrinales extraídos de tu biblioteca.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                <Button size="lg" onClick={startQuiz} className="px-8">Empezar Cuestionario</Button>
                <Link href="/progress">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    <History className="mr-2 w-4 h-4" /> Ver Historial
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
                Preparando tu sesión
              </h3>
              <p className="text-muted-foreground">La IA está curando preguntas basadas en tu biblioteca...</p>
            </div>
          </div>
        )}

        {gameState === 'active' && currentQuestion && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between px-1">
              <span className="text-sm font-medium text-muted-foreground">Pregunta {currentIndex + 1} de {questions.length}</span>
              <span className="text-sm font-medium text-primary">{Math.round(progress)}% Completado</span>
            </div>
            <Progress value={progress} className="h-2" />
            
            <Card className="border-border/60 shadow-lg">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl leading-relaxed text-center font-headline">
                  {currentQuestion.question}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <RadioGroup 
                  value={selectedAnswer} 
                  onValueChange={setSelectedAnswer}
                  className="space-y-3"
                  disabled={showFeedback}
                >
                  {options.map((option, idx) => {
                    const isCorrect = option === currentQuestion.correctAnswer;
                    const isSelected = selectedAnswer === option;
                    
                    let bgClass = "bg-card border-border hover:bg-muted/50";
                    if (showFeedback) {
                      if (isCorrect) bgClass = "bg-green-50 border-green-500 text-green-700";
                      else if (isSelected) bgClass = "bg-red-50 border-red-500 text-red-700";
                    } else if (isSelected) {
                      bgClass = "bg-primary/5 border-primary";
                    }

                    return (
                      <div key={idx} className={`flex items-center space-x-2 border rounded-lg p-4 transition-all cursor-pointer ${bgClass}`}>
                        <RadioGroupItem value={option} id={`option-${idx}`} className="sr-only" />
                        <Label 
                          htmlFor={`option-${idx}`} 
                          className="flex-1 cursor-pointer flex items-center justify-between"
                        >
                          <span className="font-medium">{option}</span>
                          {showFeedback && isCorrect && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                          {showFeedback && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-600" />}
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>

                {showFeedback && (
                  <div className={`p-4 rounded-lg flex gap-3 animate-in zoom-in-95 duration-300 ${
                    selectedAnswer === currentQuestion.correctAnswer ? 'bg-green-100/50' : 'bg-red-100/50'
                  }`}>
                    {selectedAnswer === currentQuestion.correctAnswer ? (
                      <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-600 shrink-0" />
                    )}
                    <div className="space-y-1">
                      <p className="font-bold text-sm">
                        {selectedAnswer === currentQuestion.correctAnswer ? '¡Correcto!' : 'Incorrecto'}
                      </p>
                      <p className="text-sm">
                        Este concepto de <span className="font-semibold">{currentQuestion.conceptTested}</span> se encuentra en <span className="font-semibold">{currentQuestion.correctAnswer}</span>.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full gap-2 h-12 text-lg" 
                  onClick={handleNext}
                  disabled={!selectedAnswer}
                >
                  {!showFeedback ? 'Comprobar Respuesta' : currentIndex === questions.length - 1 ? 'Terminar Cuestionario' : 'Siguiente Pregunta'}
                  {showFeedback && <ChevronRight size={20} />}
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}

        {gameState === 'finished' && (
          <Card className="animate-in zoom-in-95 duration-500">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center space-y-6">
              <div className="relative">
                <div className="w-32 h-32 rounded-full border-4 border-accent flex items-center justify-center">
                  <span className="text-4xl font-bold text-primary">
                    {Math.round((answers.reduce((acc, ans, idx) => ans === questions[idx].correctAnswer ? acc + 1 : acc, 0) / questions.length) * 100)}%
                  </span>
                </div>
                <div className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground p-1 rounded-full border-2 border-background">
                  <CheckCircle2 size={24} />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold font-headline">¡Estudio completado!</h2>
                <p className="text-muted-foreground">
                  Obtuviste {answers.reduce((acc, ans, idx) => ans === questions[idx].correctAnswer ? acc + 1 : acc, 0)} de {questions.length} preguntas correctas.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
                <Button onClick={startQuiz} className="flex-1">Practicar de nuevo</Button>
                <Link href="/library" className="flex-1">
                  <Button variant="outline" className="w-full">Revisar Biblioteca</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
