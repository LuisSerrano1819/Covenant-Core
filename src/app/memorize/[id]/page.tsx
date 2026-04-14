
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

export default function MemorizePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [scripture, setScripture] = useState<ScriptureEntry | null>(null);
  const [visibility, setVisibility] = useState(100);
  const [showFull, setShowFull] = useState(false);

  useEffect(() => {
    const all = getScriptures();
    const found = all.find(s => s.id === id);
    if (found) {
      setScripture(found);
    } else {
      router.push('/library');
    }
  }, [id, router]);

  // Generamos una "puntuación de visibilidad" fija para cada carácter
  const charData = useMemo(() => {
    if (!scripture) return [];
    return scripture.text.split('').map(char => ({
      char,
      // Los caracteres alfanuméricos tienen un umbral aleatorio.
      // Un pequeño porcentaje (3%) tiene umbral 0 para ser siempre visible.
      // El resto escala de 1 a 100 para que al 1% se vean muy pocos.
      threshold: /\w/.test(char) 
        ? (Math.random() < 0.03 ? 0 : Math.random() * 99 + 1) 
        : 0 
    }));
  }, [scripture]);

  if (!scripture) return null;

  return (
    <div className="min-h-screen bg-background pb-20 md:pt-20">
      <Navbar />
      
      <main className="max-w-3xl mx-auto p-4 md:p-8 space-y-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/library">
              <Button variant="ghost" size="icon" className="rounded-full">
                <ArrowLeft size={20} />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
              <Brain className="text-accent" />
              Memorización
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

        <div className="text-center py-4">
          <h2 className="text-4xl md:text-6xl font-black text-primary tracking-tight">
            {scripture.reference}
          </h2>
        </div>

        <Card className="border-border/60 shadow-xl overflow-hidden bg-card">
          <CardHeader className="bg-primary/5 border-b py-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-primary/60">
                Texto del Pasaje
              </CardTitle>
              <div className="flex items-center gap-2 text-primary font-bold">
                <span className="text-lg">{visibility}%</span>
                <span className="text-xs text-muted-foreground font-normal">visible</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-8 pb-12 px-6 sm:px-12">
            <div className="text-xl sm:text-2xl font-body leading-relaxed text-center min-h-[200px] flex items-center justify-center">
              <p className="tracking-wide">
                {charData.map((item, idx) => {
                  const isVisible = showFull || visibility >= item.threshold;
                  return (
                    <span 
                      key={idx} 
                      className={`transition-all duration-300 ${
                        isVisible 
                          ? 'text-foreground opacity-100' 
                          : 'text-transparent bg-muted/40 rounded-sm mx-[1px]'
                      }`}
                      style={{ 
                        display: /\s/.test(item.char) ? 'inline' : 'inline-block',
                        minWidth: /\s/.test(item.char) ? '0.4em' : 'auto'
                      }}
                    >
                      {item.char}
                    </span>
                  );
                })}
              </p>
            </div>
          </CardContent>
          <div className="bg-muted/30 p-6 sm:p-8 border-t space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between text-xs font-bold text-muted-foreground uppercase tracking-tighter">
                <span>Dificultad</span>
                <span>Completo</span>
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
            
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                className="flex-1 gap-2 h-12" 
                variant={showFull ? "secondary" : "default"}
                onClick={() => setShowFull(!showFull)}
              >
                {showFull ? <EyeOff size={18} /> : <Eye size={18} />}
                {showFull ? "Ocultar Pasaje" : "Mostrar Texto"}
              </Button>
              <Button 
                variant="outline" 
                className="sm:hidden gap-2 h-12" 
                onClick={() => setVisibility(100)}
              >
                <RotateCcw size={18} /> Reiniciar
              </Button>
            </div>
          </div>
        </Card>

        <section className="bg-accent/5 border border-accent/20 rounded-2xl p-6 text-center">
          <p className="text-sm text-accent-foreground font-medium italic">
            "Recita el pasaje en voz alta mientras bajas gradualmente la visibilidad para fortalecer tu memoria."
          </p>
        </section>
      </main>
    </div>
  );
}
