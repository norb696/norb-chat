'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Menu } from 'lucide-react';
import { Sidebar } from '@/components/sidebar/sidebar';
import { ChatList } from '@/components/chat/chat-list';
import { ChatInput } from '@/components/chat/chat-input';
import { useChatStore } from '@/store/chat-store';
import { useHydratedChatStore } from '@/hooks/use-hydrated-chat-store';
import { AVAILABLE_MODELS, DEFAULT_MODEL } from '@/lib/models';
import { Sparkles } from 'lucide-react';
import type { Attachment, Message } from '@/types';

export function ChatLayout() {
  const hydrated = useHydratedChatStore();
  const conversations = useChatStore((s) => s.conversations);
  const activeId = useChatStore((s) => s.activeId);
  const settings = useChatStore((s) => s.settings);
  const newConversation = useChatStore((s) => s.newConversation);
  const addMessage = useChatStore((s) => s.addMessage);
  const updateMessage = useChatStore((s) => s.updateMessage);
  const setModel = useChatStore((s) => s.setModel);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const setStreaming = useChatStore((s) => s.setStreaming);

  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Auto-open sidebar on desktop, closed on mobile
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    setSidebarOpen(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setSidebarOpen(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const activeConv = conversations.find((c) => c.id === activeId);
  const currentModel = activeConv?.model || settings.defaultModel || DEFAULT_MODEL;

  const handleSend = useCallback(
    async (content: string, attachments: Attachment[]) => {
      let convId = activeId;
      if (!convId) {
        convId = newConversation(currentModel);
      }

      addMessage(convId, {
        role: 'user',
        content,
        attachments: attachments.length > 0 ? attachments : undefined,
      });

      const assistantMsg = addMessage(convId, {
        role: 'assistant',
        content: '',
        model: currentModel,
      });
      setStreamingMsgId(assistantMsg.id);
      setStreaming(true);

      abortControllerRef.current = new AbortController();
      try {
        const mockResponse = generateMockResponse(content, currentModel, attachments);
        await streamText(mockResponse, abortControllerRef.current.signal, (partial) => {
          updateMessage(convId!, assistantMsg.id, partial);
        });
      } catch (e) {
        if ((e as Error).name !== 'AbortError') {
          console.error(e);
          updateMessage(convId, assistantMsg.id, '⚠️ Error: ' + (e as Error).message);
        }
      } finally {
        setStreaming(false);
        setStreamingMsgId(null);
        abortControllerRef.current = null;
      }
    },
    [activeId, currentModel, newConversation, addMessage, updateMessage, setStreaming]
  );

  const handleStop = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const handleModelChange = useCallback(
    (modelId: string) => {
      if (activeId) {
        setModel(activeId, modelId);
      }
    },
    [activeId, setModel]
  );

  if (!hydrated) {
    return (
      <div className="flex h-screen items-center justify-center bg-white dark:bg-zinc-950">
        <div className="text-zinc-500 text-sm">Loading...</div>
      </div>
    );
  }

  const messages: Message[] = activeConv?.messages || [];
  const modelInfo = AVAILABLE_MODELS.find((m) => m.id === currentModel);

  return (
    <div className="flex h-[100dvh] bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-2 px-3 py-2.5 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {/* Hamburger menu (mobile only) */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 shrink-0"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Sparkles className="h-4 w-4 text-emerald-500 shrink-0" />
            <span className="font-semibold text-sm truncate">
              {activeConv?.title || 'Chat Baru'}
            </span>
          </div>
          <div className="text-xs text-zinc-500 shrink-0 hidden sm:block">
            {modelInfo?.name || currentModel}
          </div>
        </header>

        {/* Chat area */}
        <ChatList
          messages={messages}
          isStreaming={isStreaming}
          streamingMessageId={streamingMsgId}
        />

        {/* Input */}
        <ChatInput
          onSend={handleSend}
          onStop={handleStop}
          isStreaming={isStreaming}
          model={currentModel}
          onModelChange={handleModelChange}
        />
      </main>
    </div>
  );
}

// === Mock streaming ===
function generateMockResponse(userInput: string, model: string, attachments: Attachment[]): string {
  const hasImages = attachments.some((a) => a.type === 'image');

  if (hasImages) {
    return `Gw liat lu attach ${attachments.length} gambar. Backend belum konek brok, jadi gw belum bisa analisis isinya.\n\nNanti kalo backend udah ready, gw bakal pake **${model}** buat:\n\n- Identifikasi objek di gambar\n- Baca text (OCR)\n- Jelasin konteks visual\n- Jawab pertanyaan tentang gambar\n\nLu coba kirim text dulu aja ya buat test UI.`;
  }

  if (userInput.toLowerCase().includes('halo') || userInput.toLowerCase().includes('hi')) {
    return `Halo brok! 👋\n\nGw **Norb**, AI chat lu. Saat ini lagi mode **frontend-only**, backend belum konek.\n\nTapi UI udah jalan:\n- ✅ Multi-conversation di sidebar\n- ✅ Streaming response (mock)\n- ✅ Markdown + code highlighting\n- ✅ Image upload\n- ✅ Model switcher\n- ✅ Dark mode\n- ✅ Mobile responsive\n\nNanti pas backend (Supabase + 9router) ready, semua bakal langsung jalan beneran.`;
  }

  if (userInput.toLowerCase().match(/code|kode|python|javascript|js/)) {
    return `Sip brok, ini contoh code response dengan syntax highlighting:\n\n\`\`\`python\ndef fibonacci(n: int) -> int:\n    """Generate the nth Fibonacci number."""\n    if n <= 1:\n        return n\n    a, b = 0, 1\n    for _ in range(2, n + 1):\n        a, b = b, a + b\n    return b\n\n# Test\nfor i in range(10):\n    print(f"fib({i}) = {fibonacci(i)}")\n\`\`\`\n\nNanti pas backend ready, gw bakal generate code beneran pake \`${model}\`.`;
  }

  return `Lu bilang: **"${userInput}"**\n\nIni mock response brok, backend belum konek.\n\nTapi UI nya udah lengkap:\n\n| Fitur | Status |\n|-------|--------|\n| Streaming | ✅ Mock |\n| Markdown | ✅ |\n| Code highlight | ✅ |\n| Image upload | ✅ |\n| Multi-chat | ✅ |\n| Dark mode | ✅ |\n| Mobile | ✅ |\n\nModel: \`${model}\`\n\nKalo lu udah siap setup Supabase + API key 9router, gw bisa konekin backend nya.`;
}

async function streamText(
  text: string,
  signal: AbortSignal,
  onChunk: (partial: string) => void
) {
  let current = '';
  for (let i = 0; i < text.length; i++) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    current += text[i];
    onChunk(current);
    const delay = text[i] === ' ' ? 5 : text[i] === '\n' ? 30 : Math.random() * 8 + 4;
    await new Promise((r) => setTimeout(r, delay));
  }
}
