'use client';

import { useState, type MouseEvent } from 'react';
import { MessageSquare, Trash2, Edit2, Check, X } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { Conversation } from '@/types';

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onClick: () => void;
  onRename: (newTitle: string) => void;
  onDelete: () => void;
}

export function ConversationItem({
  conversation,
  isActive,
  onClick,
  onRename,
  onDelete,
}: ConversationItemProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(conversation.title);

  function startEdit(e: MouseEvent) {
    e.stopPropagation();
    setDraft(conversation.title);
    setEditing(true);
  }

  function saveEdit(e: MouseEvent) {
    e.stopPropagation();
    const trimmed = draft.trim();
    if (trimmed && trimmed !== conversation.title) {
      onRename(trimmed);
    }
    setEditing(false);
  }

  function cancelEdit(e: MouseEvent) {
    e.stopPropagation();
    setDraft(conversation.title);
    setEditing(false);
  }

  function handleDelete(e: MouseEvent) {
    e.stopPropagation();
    if (confirm(`Hapus chat "${conversation.title}"?`)) {
      onDelete();
    }
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        'group flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm transition-colors',
        isActive
          ? 'bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
          : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/60'
      )}
    >
      <MessageSquare className="h-4 w-4 shrink-0 opacity-60" />

      {editing ? (
        <>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Enter') saveEdit(e as unknown as MouseEvent);
              if (e.key === 'Escape') cancelEdit(e as unknown as MouseEvent);
            }}
            className="flex-1 bg-transparent border-b border-zinc-400 outline-none text-sm"
            autoFocus
          />
          <button onClick={saveEdit} className="p-1 hover:bg-zinc-300 rounded dark:hover:bg-zinc-700" aria-label="Save">
            <Check className="h-3 w-3" />
          </button>
          <button onClick={cancelEdit} className="p-1 hover:bg-zinc-300 rounded dark:hover:bg-zinc-700" aria-label="Cancel">
            <X className="h-3 w-3" />
          </button>
        </>
      ) : (
        <>
          <div className="flex-1 min-w-0">
            <div className="truncate">{conversation.title}</div>
            <div className="text-[10px] text-zinc-500">{formatDate(conversation.updatedAt)}</div>
          </div>
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={startEdit}
              className="p-1 hover:bg-zinc-300 rounded dark:hover:bg-zinc-700"
              aria-label="Rename"
            >
              <Edit2 className="h-3 w-3" />
            </button>
            <button
              onClick={handleDelete}
              className="p-1 hover:bg-red-100 hover:text-red-600 rounded dark:hover:bg-red-900/30"
              aria-label="Delete"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
