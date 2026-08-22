import { Sparkles } from 'lucide-react';
import type { ChatTextMessage } from '@/types';

function AiAvatar() {
  return (
    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-primary to-brand-cyan">
      <Sparkles size={14} className="text-text-primary" />
    </div>
  );
}

export function ChatBubble({ message }: { message: ChatTextMessage }) {
  const isUser = message.fromUser;

  return (
    <div className={`flex w-full animate-fade-in-up ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="mr-2 shrink-0">
          <AiAvatar />
        </div>
      )}
      <div
        className={`max-w-[85%] whitespace-pre-line px-3.5 py-2.5 text-sm leading-relaxed sm:max-w-[70%] md:max-w-[60%] ${
          isUser
            ? 'rounded-chat-user bg-gradient-to-br from-brand-primary to-brand-secondary text-text-primary'
            : 'rounded-chat-ai border border-border-subtle bg-bg-elevated-1 text-text-primary'
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}

export { AiAvatar };
