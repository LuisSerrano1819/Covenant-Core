
"use client";

import { ScriptureEntry } from "@/types/scriptures";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Quote, Trash2, BookOpen, Edit2, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface ScriptureCardProps {
  scripture: ScriptureEntry;
  onDelete?: (id: string) => void;
  onEdit?: (scripture: ScriptureEntry) => void;
}

export function ScriptureCard({ scripture, onDelete, onEdit }: ScriptureCardProps) {
  return (
    <Card className="group transition-all hover:shadow-md border-border/60 overflow-hidden bg-card">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-headline text-primary flex items-center gap-2">
          <BookOpen size={18} className="text-accent" />
          {scripture.reference}
        </CardTitle>
        <div className="flex gap-1">
          <Link href={`/memorize/${scripture.id}`}>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-accent md:opacity-0 group-hover:opacity-100 transition-opacity"
              title="Memorizar"
            >
              <Brain size={16} />
            </Button>
          </Link>
          {onEdit && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(scripture)}
              className="h-8 w-8 text-muted-foreground hover:text-primary md:opacity-0 group-hover:opacity-100 transition-opacity"
              title="Editar"
            >
              <Edit2 size={16} />
            </Button>
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(scripture.id)}
              className="h-8 w-8 text-muted-foreground hover:text-destructive md:opacity-0 group-hover:opacity-100 transition-opacity"
              title="Eliminar"
            >
              <Trash2 size={16} />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Quote className="absolute -left-2 -top-2 h-4 w-4 text-accent/20" />
          <p className="text-sm italic text-foreground leading-relaxed pl-4 line-clamp-4">
            {scripture.text}
          </p>
        </div>

        {scripture.concepts.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border/40">
            {scripture.concepts.map((concept, idx) => (
              <Badge key={idx} variant="secondary" className="text-[10px] bg-primary/5 text-primary border-primary/20 hover:bg-primary/10">
                {concept}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
