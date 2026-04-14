
"use client";

import { ScriptureEntry } from "@/types/scriptures";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Quote, Trash2, Tag, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ScriptureCardProps {
  scripture: ScriptureEntry;
  onDelete?: (id: string) => void;
}

export function ScriptureCard({ scripture, onDelete }: ScriptureCardProps) {
  return (
    <Card className="group transition-all hover:shadow-md border-border/60 overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-headline text-primary flex items-center gap-2">
          <BookOpen size={18} className="text-accent" />
          {scripture.reference}
        </CardTitle>
        {onDelete && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(scripture.id)}
            className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Trash2 size={16} />
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Quote className="absolute -left-2 -top-2 h-4 w-4 text-accent/30" />
          <p className="text-sm italic text-foreground leading-relaxed pl-4 line-clamp-3">
            {scripture.text}
          </p>
        </div>

        {scripture.notes && (
          <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded">
            <span className="font-semibold block mb-1">Notas Personales:</span>
            {scripture.notes}
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 pt-2">
          {scripture.concepts.map((concept, idx) => (
            <Badge key={idx} variant="secondary" className="text-[10px] bg-primary/5 text-primary border-primary/20">
              {concept}
            </Badge>
          ))}
          {scripture.labels.map((label, idx) => (
            <Badge key={idx} variant="outline" className="text-[10px] flex items-center gap-1">
              <Tag size={10} />
              {label}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
