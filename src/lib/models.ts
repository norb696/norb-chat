// Available LLM models config
import type { Model } from '@/types';

export const AVAILABLE_MODELS: Model[] = [
  {
    id: 'cx/gpt-5.5',
    name: 'GPT-5.5',
    provider: '9router',
    vision: true,
    description: 'Latest GPT model, fast and capable',
  },
  {
    id: 'morph/morph-minimax27-230b',
    name: 'Morph MiniMax 27B',
    provider: '9router',
    vision: false,
    description: 'Large open-source model',
  },
  {
    id: 'ftstoresz/claude-opus-4.7',
    name: 'Claude Opus 4.7',
    provider: '9router',
    vision: true,
    description: 'Anthropic\'s most capable model',
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: '9router',
    vision: true,
    description: 'OpenAI multimodal model',
  },
  {
    id: 'claude-sonnet-4',
    name: 'Claude Sonnet 4',
    provider: '9router',
    vision: true,
    description: 'Balanced Claude model',
  },
];

export const DEFAULT_MODEL = 'cx/gpt-5.5';
