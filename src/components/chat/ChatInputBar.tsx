import { useRef, type KeyboardEvent } from 'react';
import { Mic, Send } from 'lucide-react';

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
}

export function ChatInputBar({ value, onChange, onSend }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const hasContent = value.trim().length > 0;

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="border-t border-border-subtle bg-bg-base px-4 py-2.5 pb-[calc(env(safe-area-inset-bottom)+10px)] md:pb-2.5">
      <div className="flex items-center gap-1 rounded-full border border-border-subtle bg-bg-elevated-1 py-1 pl-4 pr-1.5">
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything..."
          aria-label="Message MoneyAI"
          className="min-w-0 flex-1 bg-transparent py-2 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none"
        />
        <button
          type="button"
          aria-label="Voice input"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-text-tertiary transition-colors hover:bg-bg-elevated-2 hover:text-text-secondary"
        >
          <Mic size={19} />
        </button>
        <button
          type="button"
          onClick={onSend}
          disabled={!hasContent}
          aria-label="Send message"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
            hasContent ? 'bg-gradient-to-br from-brand-primary to-brand-cyan' : 'bg-bg-elevated-2'
          }`}
        >
          <Send size={16} className={hasContent ? 'text-text-primary' : 'text-text-tertiary'} />
        </button>
      </div>
    </div>
  );
}
