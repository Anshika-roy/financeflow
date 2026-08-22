import { AiAvatar } from './ChatBubble';

export function ThinkingBubble() {
  return (
    <div className="flex w-full animate-fade-in-up justify-start">
      <div className="mr-2 shrink-0">
        <AiAvatar />
      </div>
      <div className="rounded-chat-ai border border-border-subtle bg-bg-elevated-1 px-4 py-3">
        <div className="flex items-center gap-1">
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              className="h-[7px] w-[7px] rounded-full bg-brand-cyan animate-thinking-bounce"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
