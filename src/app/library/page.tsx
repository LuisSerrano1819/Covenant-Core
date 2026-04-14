
"use client";

import { useState, useEffect } from 'react';
import { getScriptures, saveScripture, deleteScripture, updateScripture } from '@/lib/storage';
import { ScriptureEntry } from '@/types/scriptures';
import { Navbar } from '@/components/layout/Navbar';
import { ScriptureCard } from '@/components/scriptures/ScriptureCard';
import { Button } from '@/components/ui/button';
import { Plus, Search, BookMarked, Sparkles, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { extractScriptureConcepts } from '@/ai/flows/extract-scripture-concepts';
import { fetchScriptureText } from '@/ai/flows/fetch-scripture-text';
import { useToast } from '@/hooks/use-toast';

export default function LibraryPage() {
  const [scriptures, setScriptures] = useState<ScriptureEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    reference: '',
    text: '',
  });

  useEffect(() => {
    setScriptures(getScriptures());
  }, []);

  const handleFetchText = async (reference: string) => {
    if (!reference || reference.length < 3 || isFetching) return;

    setIsFetching(true);
    try {
      const result = await fetchScriptureText({ reference });
      setFormData(prev => ({ ...prev, text: result.text }));
    } catch (error) {
      // Silencioso si no encuentra, el usuario puede escribir manualmente
    } finally {
      setIsFetching(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.reference || !formData.text) return;

    setIsLoading(true);
    let concepts: string[] = [];
    
    try {
      // Intentamos analizar los conceptos con IA
      const result = await extractScriptureConcepts({ passage: formData.text });
      concepts = result.concepts;
    } catch (error) {
      // Si falla la IA, simplemente usamos los conceptos previos o vacío
      const existing = scriptures.find(s => s.id === editingId);
      concepts = existing?.concepts || [];
    }
    
    // Realizamos el guardado efectivo
    const existingEntry = scriptures.find(s => s.id === editingId);
    
    if (editingId && existingEntry) {
      const updated: ScriptureEntry = {
        ...existingEntry,
        reference: formData.reference,
        text: formData.text,
        concepts: concepts
      };
      updateScripture(updated);
    } else {
      const newEntry: ScriptureEntry = {
        id: crypto.randomUUID(),
        reference: formData.reference,
        text: formData.text,
        concepts: concepts,
        createdAt: Date.now()
      };
      saveScripture(newEntry);
    }

    // Notificamos éxito siempre
    toast({ 
      title: editingId ? "Cambios guardados" : "Añadido con éxito", 
      description: "El pasaje ya está en tu biblioteca personal." 
    });

    setScriptures(getScriptures());
    setIsOpen(false);
    resetForm();
    setIsLoading(false);
  };

  const handleEdit = (scripture: ScriptureEntry) => {
    setEditingId(scripture.id);
    setFormData({
      reference: scripture.reference,
      text: scripture.text
    });
    setIsOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ reference: '', text: '' });
  };

  const handleDelete = (id: string) => {
    deleteScripture(id);
    setScriptures(getScriptures());
    toast({ title: "Pasaje eliminado" });
  };

  const filtered = scriptures.filter(s => 
    s.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.concepts.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()))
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
            <p className="text-muted-foreground">Tus pasajes clave para el estudio personal.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input 
                placeholder="Buscar referencia o tema..." 
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <Dialog open={isOpen} onOpenChange={(open) => {
              setIsOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus size={18} />
                  Añadir Pasaje
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Sparkles className="text-accent w-5 h-5" />
                    {editingId ? 'Editar Escritura' : 'Nuevo Pasaje de Estudio'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSave} className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="ref">Referencia (ej. 2 Nefi 2:25)</Label>
                    <Input 
                      id="ref" 
                      required 
                      placeholder="ej. Alma 32:21" 
                      value={formData.reference}
                      onChange={e => setFormData({...formData, reference: e.target.value})}
                      onBlur={() => !editingId && handleFetchText(formData.reference)}
                    />
                    {!editingId && <p className="text-[10px] text-muted-foreground">Se buscará el texto automáticamente al terminar de escribir.</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="text">Texto del Pasaje</Label>
                    <div className="relative">
                      <Textarea 
                        id="text" 
                        required 
                        className="min-h-[160px] resize-none" 
                        placeholder="El texto se cargará aquí..." 
                        value={formData.text}
                        onChange={e => setFormData({...formData, text: e.target.value})}
                      />
                      {isFetching && (
                        <div className="absolute inset-0 bg-background/50 flex items-center justify-center rounded-md">
                          <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        </div>
                      )}
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Cancelar</Button>
                    <Button type="submit" disabled={isLoading || isFetching}>
                      {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Guardando...</> : 'Guardar Pasaje'}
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
                onEdit={handleEdit}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-4 bg-muted/20 rounded-3xl border-2 border-dashed">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <BookMarked size={32} className="text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h3 className="font-headline font-bold text-xl">Sin pasajes guardados</h3>
              <p className="text-muted-foreground max-w-xs mx-auto">
                Escribe una referencia y nosotros buscaremos el texto por ti.
              </p>
            </div>
            <Button onClick={() => setIsOpen(true)} variant="outline">Empezar a guardar</Button>
          </div>
        )}
      </main>
    </div>
  );
}
