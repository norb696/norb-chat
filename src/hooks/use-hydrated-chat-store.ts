// Custom hook to safely use chat store on client side
'use client';

import { useEffect } from 'react';
import { useChatStore } from '@/store/chat-store';

export function useHydratedChatStore() {
  const hydrated = useChatStore((s) => s.hydrated);
  const hydrate = useChatStore((s) => s.hydrate);

  useEffect(() => {
    if (!hydrated) {
      hydrate();
    }
  }, [hydrated, hydrate]);

  return hydrated;
}
