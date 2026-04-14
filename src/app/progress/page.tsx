
"use client";

import { useState, useEffect } from 'react';
import { getQuizHistory } from '@/lib/storage';
import { QuizAttempt } from '@/types/scriptures';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LayoutDashboard, History, CheckCircle, Target, TrendingUp, BookOpen } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function ProgressPage() {
  const [history, setHistory] = useState<QuizAttempt[]>([]);

  useEffect(() => {
    setHistory(getQuizHistory());
  }, []);

  const totalQuizzes = history.length;
  const avgScore = totalQuizzes > 0 
    ? (history.reduce((acc, curr) => acc + (curr.score / curr.totalQuestions), 0) / totalQuizzes) * 100 
    : 0;
  
  const conceptsMastered = new Set(
    history.flatMap(h => h.details.filter(d => d.isCorrect).map(d => d.concept))
  ).size;

  const chartData = history.slice(0, 10).reverse().map((h, i) => ({
    name: format(new Date(h.timestamp), 'MMM d', { locale: es }),
    score: (h.score / h.totalQuestions) * 100,
  }));

  return (
    <div className="min-h-screen bg-background pb-20 md:pt-20">
      <Navbar />
      
      <main className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
        <header className="space-y-1">
          <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
            <LayoutDashboard className="text-accent" />
            Progreso de Aprendizaje
          </h1>
          <p className="text-muted-foreground">Monitorea tu dominio de los principios doctrinales.</p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-border/60">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <History size={24} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Cuestionarios</p>
                  <p className="text-2xl font-bold">{totalQuizzes}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/60">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-green-500/10 rounded-lg text-green-600">
                  <CheckCircle size={24} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Puntuación Media</p>
                  <p className="text-2xl font-bold">{Math.round(avgScore)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/60">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-accent/10 rounded-lg text-accent-foreground">
                  <Target size={24} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Conceptos Dominados</p>
                  <p className="text-2xl font-bold">{conceptsMastered}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/60">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-600">
                  <TrendingUp size={24} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Sesiones Recientes</p>
                  <p className="text-2xl font-bold">{totalQuizzes > 0 ? 'Activo' : 'Ninguna'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle>Historial de Puntuación</CardTitle>
              <CardDescription>Tendencias de rendimiento en tus últimas 10 sesiones.</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                    <Tooltip 
                      cursor={{fill: 'transparent'}}
                      contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                    />
                    <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.score >= 80 ? 'hsl(var(--primary))' : 'hsl(var(--accent))'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground italic">
                  Completa tu primer cuestionario para ver datos de rendimiento.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardHeader>
              <CardTitle>Actividad Reciente</CardTitle>
              <CardDescription>Resumen de tus últimas sesiones de práctica.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {history.slice(0, 5).map((attempt) => (
                  <div key={attempt.id} className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                    <div className="flex items-center gap-3">
                      <div className={`p-1.5 rounded-full ${
                        (attempt.score / attempt.totalQuestions) >= 0.8 ? 'bg-green-500/20 text-green-600' : 'bg-primary/10 text-primary'
                      }`}>
                        <BookOpen size={16} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{format(new Date(attempt.timestamp), 'PPpp', { locale: es })}</p>
                        <p className="text-xs text-muted-foreground">{attempt.totalQuestions} preguntas</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary">
                        {attempt.score}/{attempt.totalQuestions}
                      </p>
                      <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                        {Math.round((attempt.score / attempt.totalQuestions) * 100)}%
                      </p>
                    </div>
                  </div>
                ))}
                {history.length === 0 && (
                  <div className="py-8 text-center text-muted-foreground italic">
                    Aún no se ha registrado actividad.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
