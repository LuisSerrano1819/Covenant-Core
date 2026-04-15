
"use client";

import { useState, useEffect, useMemo, use } from 'react';
import { getScriptures } from '@/lib/storage';
import { ScriptureEntry } from '@/types/scriptures';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Brain, ArrowLeft, RotateCcw, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface WordPart {
  text: string;
  isSpace: boolean;
  chars: {
    char: string;
    threshold: number;
  }[];
}

export default function MemorizePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [scripture, setScripture] = useState<ScriptureEntry | null>(null);
  const [visibility, setVisibility] = useState(100);
  const [showFull, setShowFull] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [wordData, setWordData] = useState<WordPart[]>([]);

  useEffect(() => {
    setMounted(true);
    const all = getScriptures();
    const found = all.find(s => s.id === id);
    if (found) {
      setScripture(found);
    } else {
      router.push('/library');
    }
  }, [id, router]);

  // Generamos los datos de las palabras solo en el cliente para evitar errores de hidratación
  useEffect(() => {
    if (!scripture) return;

    const parts = scripture.text.split(/(\s+)/);
    const data = parts.map(part => {
      const isSpace = /^\s+$/.test(part);
      return {
        text: part,
        isSpace,
        chars: part.split('').map((char, index) => {
          let threshold = Math.random() * 99 + 1;
          
          // Anclas: El 5% de las letras o la primera letra de cada palabra 
          // o signos de puntuación son más probables de quedar visibles (umbral bajo)
          if (!isSpace && index === 0) threshold = 0; // Primera letra siempre visible
          if (!/\w/.test(char)) threshold = 0; // Puntuación siempre visible
          if (Math.random() < 0.05) threshold = 0; // 5% extra de anclas aleatorias

          return { char, threshold };
        })
      };
    });
    setWordData(data);
  }, [scripture]);

  if (!scripture || !mounted) return null;

  return (
    <div className="min-h-screen bg-background pb-20 md:pt-20">
      <Navbar />
      
      <main className="max-w-4xl mx-auto p-4 md:p-8 space-y-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/library">
              <Button variant="ghost" size="icon" className="rounded-full">
                <ArrowLeft size={20} />
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-muted-foreground flex items-center gap-2 uppercase tracking-widest">
              <Brain className="text-accent" size={18} />
              Práctica de Memoria
            </h1>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setVisibility(100)}
            className="hidden sm:flex items-center gap-2"
          >
            <RotateCcw size={14} /> Reiniciar
          </Button>
        </header>

        {/* Referencia en grande y destacada como protagonista */}
        <div className="text-center py-10">
          <h2 className="text-5xl md:text-8xl font-black text-primary tracking-tighter leading-none animate-in fade-in zoom-in duration-700">
            {scripture.reference}
          </h2>
        </div>

        <Card className="border-border/60 shadow-2xl overflow-hidden bg-card rounded-[2.5rem]">
          <CardHeader className="bg-primary/5 border-b py-6 px-8">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] text-primary/60">
                Texto del Pasaje
              </CardTitle>
              <div className="flex items-center gap-3 text-primary font-black">
                <span className="text-2xl">{visibility}%</span>
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">visible</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-12 pb-16 px-8 md:px-16">
            <div className="text-2xl md:text-3xl font-body leading-relaxed text-center min-h-[300px] flex items-center justify-center">
              <div className="flex flex-wrap justify-center gap-x-0 gap-y-2 max-w-3xl">
                {wordData.map((word, wIdx) => (
                  <span 
                    key={wIdx} 
                    className={word.isSpace ? "inline" : "inline-block whitespace-nowrap mx-[0.15em]"} 
                  >
                    {word.chars.map((item, cIdx) => {
                      const isVisible = showFull || visibility >= item.threshold;
                      return (
                        <span 
                          key={cIdx} 
                          className={`transition-all duration-700 ease-in-out ${
                            isVisible 
                              ? 'text-foreground opacity-100' 
                              : 'text-transparent bg-muted/30 rounded-sm'
                          }`}
                          style={{ 
                            display: 'inline-block',
                          }}
                        >
                          {item.char}
                        </span>
                      );
                    })}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
          
          <div className="bg-muted/10 p-8 md:p-12 border-t space-y-8">
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <span className="text-xs font-black text-primary/40 uppercase tracking-widest">Dificultad Máxima</span>
                <span className="text-xs font-black text-primary/40 uppercase tracking-widest">Texto Completo</span>
              </div>
              <Slider 
                value={[visibility]} 
                onValueChange={(val) => setVisibility(val[0])} 
                max={100} 
                min={1} 
                step={1}
                className="py-4"
              />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                className="flex-1 gap-3 h-16 text-lg font-bold rounded-2xl shadow-lg transition-all active:scale-95" 
                variant={showFull ? "secondary" : "default"}
                onClick={() => setShowFull(!showFull)}
              >
                {showFull ? <EyeOff size={22} /> : <Eye size={22} />}
                {showFull ? "Ocultar Ayuda" : "Ver Texto Original"}
              </Button>
              <Button 
                variant="outline" 
                className="sm:w-auto px-8 gap-2 h-16 rounded-2xl border-2 hover:bg-background" 
                onClick={() => setVisibility(100)}
              >
                <RotateCcw size={20} />
              </Button>
            </div>
          </div>
        </Card>

        <section className="bg-accent/5 border-2 border-dashed border-accent/20 rounded-3xl p-8 text-center max-w-2xl mx-auto">
          <p className="text-base text-accent-foreground font-medium italic leading-relaxed">
            "Recita el pasaje en voz alta. Si te bloqueas, sube el porcentaje gradualmente hasta que veas la pista que necesitas."
          </p>
        </section>
      </main>
    </div>
  );
}
