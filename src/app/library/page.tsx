
"use client";

import { useState, useEffect } from 'react';
import { getScriptures, saveScripture, deleteScripture } from '@/lib/storage';
import { ScriptureEntry } from '@/types/scriptures';
import { Navbar } from '@/components/layout/Navbar';
import { ScriptureCard } from '@/components/scriptures/ScriptureCard';
import { Button } from '@/components/ui/button';
import { Plus, Search, BookMarked, Sparkles, Loader2, BookSearch } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { extractScriptureConcepts } from '@/ai/flows/extract-scripture-concepts';
import { fetchScriptureText } from '@/ai/flows/fetch-scripture-text';
import { useToast } from '@/hooks/use-toast';

export default function LibraryPage() {
  const [scriptures, setScriptures] = useState<ScriptureEntry[]>([]);
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    reference: '',
    text: '',
  });

  useEffect(() => {
    setScriptures(getScriptures());
  }, []);

  const handleFetchText = async () => {
    if (!formData.reference) {
      toast({
        title: "Referencia necesaria",
        description: "Escribe una referencia primero (ej. Mosíah 2:17)."
      });
      return;
    }

    setIsFetching(true);
    try {
      const result = await fetchScriptureText({ reference: formData.reference });
      setFormData(prev => ({ ...prev, text: result.text }));
      toast({
        title: "Texto recuperado",
        description: "Se ha cargado el texto del pasaje automáticamente desde la biblioteca."
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error de búsqueda",
        description: "No pudimos encontrar ese pasaje automáticamente. Intenta escribirlo manualmente."
      });
    } finally {
      setIsFetching(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.reference || !formData.text) return;

    setIsLoading(true);
    try {
      const result = await extractScriptureConcepts({ passage: formData.text });
      
      const newEntry: ScriptureEntry = {
        id: crypto.randomUUID(),
        reference: formData.reference,
        text: formData.text,
        concepts: result.concepts,
        createdAt: Date.now()
      };

      saveScripture(newEntry);
      setScriptures(getScriptures());
      setIsOpen(false);
      setFormData({ reference: '', text: '' });
      toast({
        title: "Escritura Añadida",
        description: "El pasaje ha sido analizado y guardado con éxito."
      });
    } catch (error) {
      const fallbackEntry: ScriptureEntry = {
        id: crypto.randomUUID(),
        reference: formData.reference,
        text: formData.text,
        concepts: [],
        createdAt: Date.now()
      };
      saveScripture(fallbackEntry);
      setScriptures(getScriptures());
      setIsOpen(false);
      toast({
        title: "Guardado parcialmente",
        description: "Escritura guardada, pero hubo un problema al extraer los conceptos."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    deleteScripture(id);
    setScriptures(getScriptures());
  };

  const filtered = scriptures.filter(s => 
    s.reference.toLowerCase().includes(search.toLowerCase()) ||
    s.text.toLowerCase().includes(search.toLowerCase()) ||
    s.concepts.some(c => c.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-background pb-20 md:pt-20">
      <Navbar />
      
      <main className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
              <BookMarked className="text-accent" />
              Biblioteca Doctrinal
            </h1>
            <p className="text-muted-foreground">Gestiona tus pasajes clave para el estudio personal.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input 
                placeholder="Buscar por referencia o concepto..." 
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus size={18} />
                  Añadir Escritura
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Sparkles className="text-accent w-5 h-5" />
                    Nuevo Pasaje de Estudio
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAdd} className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="ref">Referencia (ej. 2 Nefi 2:25)</Label>
                    <div className="flex gap-2">
                      <Input 
                        id="ref" 
                        required 
                        placeholder="ej. Alma 32:21" 
                        value={formData.reference}
                        onChange={e => setFormData({...formData, reference: e.target.value})}
                      />
                      <Button 
                        type="button" 
                        variant="secondary" 
                        onClick={handleFetchText}
                        disabled={isFetching}
                        title="Buscar texto automáticamente"
                        className="shrink-0"
                      >
                        {isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <BookSearch className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="text">Texto de la Escritura</Label>
                    <Textarea 
                      id="text" 
                      required 
                      className="min-h-[160px] resize-none" 
                      placeholder="El texto aparecerá aquí al buscar la referencia..." 
                      value={formData.text}
                      onChange={e => setFormData({...formData, text: e.target.value})}
                    />
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Cancelar</Button>
                    <Button type="submit" disabled={isLoading || isFetching}>
                      {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analizando...</> : 'Guardar en Biblioteca'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(scripture => (
              <ScriptureCard 
                key={scripture.id} 
                scripture={scripture} 
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-4 bg-muted/20 rounded-3xl border-2 border-dashed">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <BookMarked size={32} className="text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h3 className="font-headline font-bold text-xl">Tu biblioteca está vacía</h3>
              <p className="text-muted-foreground max-w-xs mx-auto">
                Usa el botón de añadir para buscar pasajes por referencia. La IA te ayudará con el resto.
              </p>
            </div>
            <Button onClick={() => setIsOpen(true)} variant="outline">Comenzar mi colección</Button>
          </div>
        )}
      </main>
    </div>
  );
}
