// Zustand store for chat state
import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type { Conversation, Message, UserSettings, Attachment } from '@/types';
import {
  conversationStorage,
  activeIdStorage,
  settingsStorage,
} from '@/lib/storage';
import { DEFAULT_MODEL } from '@/lib/models';
import { generateTitle } from '@/lib/utils';

interface ChatState {
  conversations: Conversation[];
  activeId: string | null;
  settings: UserSettings;
  isStreaming: boolean;
  hydrated: boolean;

  // Actions
  hydrate: () => void;
  newConversation: (model?: string) => string;
  setActive: (id: string | null) => void;
  deleteConversation: (id: string) => void;
  renameConversation: (id: string, title: string) => void;
  clearAll: () => void;

  addMessage: (convId: string, message: Omit<Message, 'id' | 'createdAt'>) => Message;
  updateMessage: (convId: string, msgId: string, content: string) => void;
  setModel: (convId: string, model: string) => void;
  setStreaming: (streaming: boolean) => void;

  updateSettings: (settings: Partial<UserSettings>) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeId: null,
  settings: { defaultModel: DEFAULT_MODEL, theme: 'dark' },
  isStreaming: false,
  hydrated: false,

  hydrate: () => {
    const conversations = conversationStorage.getAll();
    const activeId = activeIdStorage.get();
    const settings = settingsStorage.get();
    set({ conversations, activeId, settings, hydrated: true });
  },

  newConversation: (model?: string) => {
    const id = nanoid();
    const conv: Conversation = {
      id,
      title: 'New Chat',
      model: model || get().settings.defaultModel,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    conversationStorage.upsert(conv);
    activeIdStorage.set(id);
    set((state) => ({
      conversations: [conv, ...state.conversations],
      activeId: id,
    }));
    return id;
  },

  setActive: (id) => {
    activeIdStorage.set(id);
    set({ activeId: id });
  },

  deleteConversation: (id) => {
    conversationStorage.delete(id);
    set((state) => {
      const filtered = state.conversations.filter((c) => c.id !== id);
      const newActive = state.activeId === id ? filtered[0]?.id ?? null : state.activeId;
      activeIdStorage.set(newActive);
      return { conversations: filtered, activeId: newActive };
    });
  },

  renameConversation: (id, title) => {
    set((state) => {
      const conversations = state.conversations.map((c) =>
        c.id === id ? { ...c, title, updatedAt: Date.now() } : c
      );
      const updated = conversations.find((c) => c.id === id);
      if (updated) conversationStorage.upsert(updated);
      return { conversations };
    });
  },

  clearAll: () => {
    conversationStorage.clear();
    activeIdStorage.set(null);
    set({ conversations: [], activeId: null });
  },

  addMessage: (convId, message) => {
    const newMsg: Message = {
      ...message,
      id: nanoid(),
      createdAt: Date.now(),
    };

    set((state) => {
      const conversations = state.conversations.map((c) => {
        if (c.id !== convId) return c;
        const updated: Conversation = {
          ...c,
          messages: [...c.messages, newMsg],
          updatedAt: Date.now(),
          // Auto-generate title from first user message
          title:
            c.title === 'New Chat' && message.role === 'user'
              ? generateTitle(message.content)
              : c.title,
        };
        conversationStorage.upsert(updated);
        return updated;
      });
      return { conversations };
    });

    return newMsg;
  },

  updateMessage: (convId, msgId, content) => {
    set((state) => {
      const conversations = state.conversations.map((c) => {
        if (c.id !== convId) return c;
        const messages = c.messages.map((m) =>
          m.id === msgId ? { ...m, content } : m
        );
        const updated = { ...c, messages, updatedAt: Date.now() };
        conversationStorage.upsert(updated);
        return updated;
      });
      return { conversations };
    });
  },

  setModel: (convId, model) => {
    set((state) => {
      const conversations = state.conversations.map((c) => {
        if (c.id !== convId) return c;
        const updated = { ...c, model };
        conversationStorage.upsert(updated);
        return updated;
      });
      return { conversations };
    });
  },

  setStreaming: (streaming) => set({ isStreaming: streaming }),

  updateSettings: (newSettings) => {
    settingsStorage.save(newSettings);
    set((state) => ({ settings: { ...state.settings, ...newSettings } }));
  },
}));
