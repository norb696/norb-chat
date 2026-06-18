// Type definitions for chat-norb

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  attachments?: Attachment[];
  model?: string;
  createdAt: number;
}

export interface Attachment {
  id: string;
  type: 'image' | 'file';
  name: string;
  url: string;
  size: number;
  mimeType: string;
}

export interface Conversation {
  id: string;
  title: string;
  model: string;
  systemPrompt?: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface Model {
  id: string;
  name: string;
  provider: string;
  vision: boolean;
  description?: string;
}

export interface UserSettings {
  defaultModel: string;
  theme: 'light' | 'dark' | 'system';
  systemPrompt?: string;
}
