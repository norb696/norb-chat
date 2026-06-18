'use client';

import { useEffect, useRef } from 'react';
import { ChatMessage } from './chat-message';
import { Sparkles } from 'lucide-react';
import type { Message } from '@/types';

interface ChatListProps {
  messages: Message[];
  isStreaming?: boolean;
  streamingMessageId?: string | null;
}

export function ChatList({ messages, isStreaming, streamingMessageId }: ChatListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, messages[messages.length - 1]?.content]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-emerald-600 flex items-center justify-center text-white">
            <Sparkles className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Halo, gw Norb</h2>
          <p className="text-sm text-zinc-500 mb-6">
            AI chat lu sendiri. Mau tanya apa nih, brok?
          </p>
          <div className="grid gap-2 text-left">
            {[
              '✨ Bantu gw bikin code Python',
              '📝 Tulis email dalam bahasa Indonesia formal',
              '🔍 Jelasin konsep machine learning',
              '🎨 Bikin ide nama buat startup',
            ].map((suggestion) => (
              <div
                key={suggestion}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                {suggestion}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="divide-y divide-zinc-200/50 dark:divide-zinc-800/50">
        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            message={msg}
            isStreaming={isStreaming && msg.id === streamingMessageId}
          />
        ))}
      </div>
      <div ref={bottomRef} />
    </div>
  );
}
