'use client';

import { useState, useRef, type KeyboardEvent, type ChangeEvent, type ClipboardEvent } from 'react';
import { Send, Square, Paperclip, X, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ModelSelector } from './model-selector';
import { cn, formatBytes } from '@/lib/utils';
import type { Attachment } from '@/types';
import { nanoid } from 'nanoid';

interface ChatInputProps {
  onSend: (content: string, attachments: Attachment[]) => void;
  onStop?: () => void;
  isStreaming?: boolean;
  model: string;
  onModelChange: (model: string) => void;
  disabled?: boolean;
}

export function ChatInput({
  onSend,
  onStop,
  isStreaming = false,
  model,
  onModelChange,
  disabled,
}: ChatInputProps) {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const canSend = (input.trim().length > 0 || attachments.length > 0) && !isStreaming && !disabled;

  function handleSubmit() {
    if (!canSend) return;
    onSend(input.trim(), attachments);
    setInput('');
    setAttachments([]);
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  function autoResize() {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`;
  }

  function fileToAttachment(file: File): Promise<Attachment> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          id: nanoid(),
          type: file.type.startsWith('image/') ? 'image' : 'file',
          name: file.name,
          url: reader.result as string,
          size: file.size,
          mimeType: file.type,
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function handleFiles(files: FileList | File[]) {
    const arr = Array.from(files).slice(0, 5 - attachments.length);
    const converted = await Promise.all(arr.map(fileToAttachment));
    setAttachments((prev) => [...prev, ...converted]);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      handleFiles(e.target.files);
      e.target.value = ''; // reset
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLTextAreaElement>) {
    const items = e.clipboardData.items;
    const files: File[] = [];
    for (const item of items) {
      if (item.kind === 'file') {
        const f = item.getAsFile();
        if (f) files.push(f);
      }
    }
    if (files.length > 0) {
      e.preventDefault();
      handleFiles(files);
    }
  }

  function removeAttachment(id: string) {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <div className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3 sm:px-4 py-2 sm:py-3 shrink-0">
      <div className="mx-auto max-w-3xl">
        {/* Attachments preview */}
        {attachments.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="group relative flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
              >
                {att.type === 'image' ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={att.url} alt={att.name} className="h-10 w-10 rounded object-cover" />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded bg-zinc-200 dark:bg-zinc-800">
                    <Paperclip className="h-4 w-4" />
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="text-xs font-medium truncate max-w-[120px] sm:max-w-[150px]">{att.name}</span>
                  <span className="text-[10px] text-zinc-500">{formatBytes(att.size)}</span>
                </div>
                <button
                  onClick={() => removeAttachment(att.id)}
                  className="ml-1 rounded p-0.5 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                  aria-label="Remove attachment"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input area */}
        <div
          className={cn(
            'flex flex-col rounded-2xl border border-zinc-200 bg-white shadow-sm transition-all dark:border-zinc-700 dark:bg-zinc-900',
            'focus-within:border-zinc-400 focus-within:shadow-md dark:focus-within:border-zinc-500'
          )}
        >
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              autoResize();
            }}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            placeholder="Tanya apa aja, brok..."
            disabled={disabled}
            rows={1}
            className="border-0 px-3 sm:px-4 py-3 max-h-[200px] text-base sm:text-sm"
          />

          <div className="flex items-center justify-between gap-2 px-2 pb-2">
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="iconSm"
                onClick={() => fileInputRef.current?.click()}
                disabled={disabled || attachments.length >= 5}
                aria-label="Attach file"
              >
                <ImageIcon className="h-4 w-4" />
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={handleFileChange}
              />
              <ModelSelector
                currentModel={model}
                onChange={onModelChange}
                disabled={isStreaming}
              />
            </div>

            <div className="flex items-center gap-2">
              {isStreaming ? (
                <Button onClick={onStop} variant="primary" size="icon" aria-label="Stop">
                  <Square className="h-4 w-4 fill-current" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  variant="primary"
                  size="icon"
                  disabled={!canSend}
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>

        <p className="mt-1.5 sm:mt-2 text-center text-[10px] text-zinc-500 hidden sm:block">
          Norb dapat membuat kesalahan. Verifikasi info penting.
        </p>
      </div>
    </div>
  );
}
