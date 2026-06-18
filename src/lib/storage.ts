// localStorage helpers - rapih biar gampang swap ke API/DB nanti
import type { Conversation, UserSettings } from '@/types';
import { DEFAULT_MODEL } from './models';

const STORAGE_KEYS = {
  CONVERSATIONS: 'chat-norb:conversations',
  ACTIVE_ID: 'chat-norb:active-conversation-id',
  SETTINGS: 'chat-norb:settings',
} as const;

// Server-safe wrapper
const isClient = typeof window !== 'undefined';

function safeGet<T>(key: string, fallback: T): T {
  if (!isClient) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  if (!isClient) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage write failed:', e);
  }
}

// === Conversations ===
export const conversationStorage = {
  getAll(): Conversation[] {
    return safeGet<Conversation[]>(STORAGE_KEYS.CONVERSATIONS, []);
  },

  save(conversations: Conversation[]): void {
    safeSet(STORAGE_KEYS.CONVERSATIONS, conversations);
  },

  get(id: string): Conversation | undefined {
    return this.getAll().find((c) => c.id === id);
  },

  upsert(conv: Conversation): void {
    const all = this.getAll();
    const idx = all.findIndex((c) => c.id === conv.id);
    if (idx >= 0) {
      all[idx] = conv;
    } else {
      all.unshift(conv);
    }
    this.save(all);
  },

  delete(id: string): void {
    const filtered = this.getAll().filter((c) => c.id !== id);
    this.save(filtered);
  },

  clear(): void {
    safeSet(STORAGE_KEYS.CONVERSATIONS, []);
  },
};

// === Active Conversation ID ===
export const activeIdStorage = {
  get(): string | null {
    if (!isClient) return null;
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_ID);
  },
  set(id: string | null): void {
    if (!isClient) return;
    if (id) localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, id);
    else localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);
  },
};

// === Settings ===
const DEFAULT_SETTINGS: UserSettings = {
  defaultModel: DEFAULT_MODEL,
  theme: 'dark',
};

export const settingsStorage = {
  get(): UserSettings {
    return safeGet<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  },
  save(settings: Partial<UserSettings>): void {
    const current = this.get();
    safeSet(STORAGE_KEYS.SETTINGS, { ...current, ...settings });
  },
};
