'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, MessageSquarePlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ConversationItem } from './conversation-item';
import { useChatStore } from '@/store/chat-store';
import { cn } from '@/lib/utils';

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({ open = true, onClose }: SidebarProps) {
  const conversations = useChatStore((s) => s.conversations);
  const activeId = useChatStore((s) => s.activeId);
  const newConversation = useChatStore((s) => s.newConversation);
  const setActive = useChatStore((s) => s.setActive);
  const deleteConversation = useChatStore((s) => s.deleteConversation);
  const renameConversation = useChatStore((s) => s.renameConversation);
  const clearAll = useChatStore((s) => s.clearAll);

  function handleNewChat() {
    newConversation();
    onClose?.();
  }

  function handleClickConv(id: string) {
    setActive(id);
    onClose?.();
  }

  function handleClearAll() {
    if (conversations.length === 0) return;
    if (confirm(`Hapus SEMUA ${conversations.length} chat? Aksi ini gak bisa di-undo.`)) {
      clearAll();
    }
  }

  return (
    <>
      {/* Mobile overlay backdrop */}
      <div
        className={cn(
          'fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden transition-opacity',
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
        aria-hidden
      />

      <aside
        className={cn(
          'flex h-full w-72 flex-col border-r border-zinc-200 bg-zinc-50/95 dark:border-zinc-800 dark:bg-zinc-950',
          // Mobile: fixed slide-in
          'fixed inset-y-0 left-0 z-40 transition-transform md:relative md:translate-x-0 md:w-64',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-sm">
              N
            </div>
            <span className="font-semibold text-sm">Norb</span>
          </div>
          {/* Close button (mobile only) */}
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* New chat */}
        <div className="p-2">
          <Button
            onClick={handleNewChat}
            variant="outline"
            className="w-full justify-start gap-2 h-10"
          >
            <MessageSquarePlus className="h-4 w-4" />
            Chat Baru
          </Button>
        </div>

        {/* Conversations list */}
        <div className="flex-1 overflow-y-auto px-2 py-1 overscroll-contain">
          {conversations.length === 0 ? (
            <div className="text-center text-xs text-zinc-500 py-8 px-4">
              Belum ada chat.
              <br />
              Klik &quot;Chat Baru&quot; buat mulai.
            </div>
          ) : (
            <div className="space-y-0.5">
              {conversations.map((conv) => (
                <ConversationItem
                  key={conv.id}
                  conversation={conv}
                  isActive={activeId === conv.id}
                  onClick={() => handleClickConv(conv.id)}
                  onRename={(title) => renameConversation(conv.id, title)}
                  onDelete={() => deleteConversation(conv.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {conversations.length > 0 && (
          <div className="p-2 border-t border-zinc-200 dark:border-zinc-800">
            <Button
              onClick={handleClearAll}
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <Trash2 className="h-3 w-3" />
              Hapus Semua Chat
            </Button>
          </div>
        )}
      </aside>
    </>
  );
}
