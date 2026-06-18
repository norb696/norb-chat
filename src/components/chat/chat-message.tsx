'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Copy, Check, User, Sparkles, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Message } from '@/types';
import 'highlight.js/styles/github-dark.css';

interface ChatMessageProps {
  message: Message;
  isStreaming?: boolean;
}

export function ChatMessage({ message, isStreaming }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  function copyMessage() {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div
      className={cn(
        'group w-full px-3 sm:px-4 py-4 sm:py-6',
        isUser ? 'bg-transparent' : 'bg-zinc-50/50 dark:bg-zinc-900/50'
      )}
    >
      <div className="mx-auto flex max-w-3xl gap-3 sm:gap-4">
        {/* Avatar */}
        <div
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white text-xs font-bold',
            isUser ? 'bg-zinc-700' : 'bg-emerald-600'
          )}
        >
          {isUser ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
        </div>

        {/* Content */}
        <div className="flex-1 space-y-2 overflow-hidden">
          <div className="flex items-center gap-2 text-xs font-semibold">
            {isUser ? 'Lu' : 'Norb'}
            {message.model && !isUser && (
              <span className="text-[10px] font-normal text-zinc-500">{message.model}</span>
            )}
          </div>

          {/* Attachments */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {message.attachments.map((att) => (
                <div key={att.id} className="rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700">
                  {att.type === 'image' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={att.url} alt={att.name} className="max-h-64 max-w-xs object-contain" />
                  ) : (
                    <div className="flex items-center gap-2 px-3 py-2 bg-zinc-50 dark:bg-zinc-900">
                      <Paperclip className="h-4 w-4" />
                      <span className="text-sm">{att.name}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Message body */}
          <div className="prose prose-sm dark:prose-invert max-w-none break-words">
            {isUser ? (
              <p className="whitespace-pre-wrap m-0">{message.content}</p>
            ) : message.content ? (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={{
                  pre: ({ children, ...props }) => (
                    <pre {...props} className="rounded-lg bg-zinc-900 dark:bg-black overflow-x-auto my-3">
                      {children}
                    </pre>
                  ),
                  code: ({ className, children, ...props }) => {
                    const isInline = !className;
                    if (isInline) {
                      return (
                        <code
                          {...props}
                          className="bg-zinc-200 dark:bg-zinc-800 px-1 py-0.5 rounded text-[13px]"
                        >
                          {children}
                        </code>
                      );
                    }
                    return (
                      <code {...props} className={className}>
                        {children}
                      </code>
                    );
                  },
                  a: ({ href, children, ...props }) => (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-600 hover:underline"
                      {...props}
                    >
                      {children}
                    </a>
                  ),
                }}
              >
                {message.content}
              </ReactMarkdown>
            ) : isStreaming ? (
              <div className="flex gap-1">
                <span className="h-2 w-2 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="h-2 w-2 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="h-2 w-2 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            ) : null}

            {/* Streaming cursor */}
            {!isUser && isStreaming && message.content && (
              <span className="inline-block h-4 w-1 bg-emerald-500 animate-pulse ml-0.5" />
            )}
          </div>

          {/* Actions */}
          {!isStreaming && message.content && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="iconSm"
                onClick={copyMessage}
                aria-label="Copy message"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
