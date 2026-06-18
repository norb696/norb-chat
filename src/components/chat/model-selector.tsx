'use client';

import { ChevronDown, Eye, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AVAILABLE_MODELS } from '@/lib/models';
import { cn } from '@/lib/utils';

interface ModelSelectorProps {
  currentModel: string;
  onChange: (modelId: string) => void;
  disabled?: boolean;
}

export function ModelSelector({ currentModel, onChange, disabled }: ModelSelectorProps) {
  const current = AVAILABLE_MODELS.find((m) => m.id === currentModel) || AVAILABLE_MODELS[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" disabled={disabled} className="gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
          <span className="font-medium">{current.name}</span>
          <ChevronDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        <DropdownMenuLabel>Pilih Model</DropdownMenuLabel>
        {AVAILABLE_MODELS.map((model) => (
          <DropdownMenuItem
            key={model.id}
            onClick={() => onChange(model.id)}
            className={cn(
              'flex flex-col items-start gap-0.5 py-2',
              model.id === currentModel && 'bg-zinc-100 dark:bg-zinc-800'
            )}
          >
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{model.name}</span>
                {model.vision && (
                  <Eye className="h-3 w-3 text-emerald-500" aria-label="Vision support" />
                )}
              </div>
              <span className="text-[10px] text-zinc-500 uppercase">{model.provider}</span>
            </div>
            {model.description && (
              <span className="text-xs text-zinc-500">{model.description}</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
