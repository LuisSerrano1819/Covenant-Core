
"use client";

import { useState, useEffect } from 'react';
import { getScriptures, getQuizHistory } from '@/lib/storage';
import { ScriptureEntry, QuizAttempt } from '@/types/scriptures';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BookOpen, Sparkles, GraduationCap, ChevronRight, Bookmark, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  const [stats, setStats] = useState({
    scriptures: 0,
    quizzes: 0,
    mastery: 0
  });

  useEffect(() => {
    const scriptures = getScriptures();
    const history = getQuizHistory();
    
    setStats({
      scriptures: scriptures.length,
      quizzes: history.length,
      mastery: history.length > 0 
        ? Math.round((history.reduce((acc, curr) => acc + (curr.score / curr.totalQuestions), 0) / history.length) * 100) 
        : 0
    });
  }, []);

  return (
    <div className="min-h-screen bg-background pb-20 md:pt-16">
      <Navbar />
      
      <main className="max-w-6xl mx-auto p-4 md:p-8 space-y-12">
        {/* Hero Section */}
        <section className="relative rounded-3xl overflow-hidden bg-primary text-primary-foreground min-h-[300px] flex items-center p-8 md:p-16">
          <Image 
            src="https://picsum.photos/seed/covenant-1/1200/400" 
            alt="Hero background"
            fill
            className="object-cover opacity-20 pointer-events-none"
            data-ai-hint="peaceful landscape"
          />
          <div className="relative z-10 max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/20 text-accent-foreground text-xs font-bold uppercase tracking-wider backdrop-blur-md border border-accent/20">
              <Sparkles size={14} />
              Deepen Your Understanding
            </div>
            <h1 className="text-4xl md:text-6xl font-bold font-headline leading-tight">
              Master LDS Doctrine through Scripture.
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 font-body">
              A minimalist study companion designed to help you organize personal scriptures and test your knowledge of doctrinal truths.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/library">
                <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold w-full sm:w-auto">
                  Build Your Library
                </Button>
              </Link>
              <Link href="/quiz">
                <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20 text-white w-full sm:w-auto">
                  Practice Now
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { label: 'Passages Collected', value: stats.scriptures, icon: Bookmark, color: 'text-primary' },
            { label: 'Practice Sessions', value: stats.quizzes, icon: GraduationCap, color: 'text-accent' },
            { label: 'Overall Mastery', value: `${stats.mastery}%`, icon: Sparkles, color: 'text-blue-500' }
          ].map((stat, idx) => (
            <Card key={idx} className="border-border/60 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="pt-6 flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-2xl bg-muted/30 ${stat.color}`}>
                  <stat.icon size={28} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Feature Highlights */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-primary">Study with Purpose</h2>
            <div className="space-y-4">
              <div className="flex gap-4 p-4 rounded-2xl bg-white border border-border shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <BookOpen size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Intelligent Library</h3>
                  <p className="text-muted-foreground text-sm">Add scriptures and let our AI extract key doctrinal principles automatically.</p>
                </div>
              </div>
              <div className="flex gap-4 p-4 rounded-2xl bg-white border border-border shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent-foreground shrink-0">
                  <GraduationCap size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Dynamic Quizzes</h3>
                  <p className="text-muted-foreground text-sm">Challenge yourself with questions generated directly from your personal study library.</p>
                </div>
              </div>
              <div className="flex gap-4 p-4 rounded-2xl bg-white border border-border shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                  <ArrowRight size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Continuous Growth</h3>
                  <p className="text-muted-foreground text-sm">Track your progress and see which doctrinal concepts you've mastered over time.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative rounded-3xl overflow-hidden min-h-[400px]">
            <Image 
              src="https://picsum.photos/seed/covenant-2/600/400" 
              alt="Feature highlight" 
              fill
              className="object-cover"
              data-ai-hint="clean study"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent flex flex-col justify-end p-8 text-primary-foreground">
              <p className="text-xl font-bold font-headline italic">"By small and simple things are great things brought to pass."</p>
              <p className="text-sm opacity-80 mt-2">— Alma 37:6</p>
            </div>
          </div>
        </section>

        {/* Footer Quick CTA */}
        <section className="bg-muted/30 rounded-3xl p-8 md:p-12 text-center space-y-6">
          <h2 className="text-2xl font-bold text-primary">Ready to begin your study session?</h2>
          <div className="flex justify-center gap-4">
            <Link href="/quiz">
              <Button size="lg" className="px-12 rounded-full">
                Take a Quiz <ChevronRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
