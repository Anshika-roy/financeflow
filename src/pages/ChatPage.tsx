import { useEffect, useRef, useState } from 'react';
import type { ChatMessage, AIResponse } from '@/types';
import { loadMessages, saveMessages, getAssistantReply, newId } from '@/services/chatService';
import { suggestionChips } from '@/data/seed';
import { ChatTopBar } from '@/components/chat/ChatTopBar';
import { ChatBubble } from '@/components/chat/ChatBubble';
import { SpendingSummaryCard } from '@/components/chat/SpendingSummaryCard';
import { TransactionConfirmationBubble } from '@/components/chat/TransactionConfirmationBubble';
import { ThinkingBubble } from '@/components/chat/ThinkingBubble';
import { SuggestionChipsRow } from '@/components/chat/SuggestionChipsRow';
import { ChatInputBar } from '@/components/chat/ChatInputBar';

export function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadMessages());
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveMessages(messages);
  }, [messages]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isThinking]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;

    setMessages((prev) => [...prev, { id: newId(), type: 'text', fromUser: true, content: trimmed }]);
    setInput('');
    setIsThinking(true);

    const reply = await getAssistantReply(trimmed);

    setIsThinking(false);

    if (reply.intent === 'transaction_create' && reply.transaction) {
      setMessages((prev) => [...prev, { 
        id: newId(), 
        type: 'transaction_confirmation', 
        fromUser: false, 
        content: reply.message,
        transaction: reply.transaction!
      }]);
    } else {
      setMessages((prev) => [...prev, { id: newId(), type: 'text', fromUser: false, content: reply.message }]);
    }
  }

  return (
    <div className="flex h-dvh flex-col md:h-screen">
      <ChatTopBar />

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 md:px-6">
        <div className="mx-auto flex max-w-2xl flex-col gap-2.5">
          {messages.map((message) => {
            if (message.type === 'text') {
              return <ChatBubble key={message.id} message={message} />;
            } else if (message.type === 'transaction_confirmation') {
              return <TransactionConfirmationBubble key={message.id} message={message} />;
            } else {
              return <SpendingSummaryCard key={message.id} message={message} />;
            }
          })}
          {isThinking && <ThinkingBubble />}
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl">
        <SuggestionChipsRow chips={suggestionChips} onChipClick={sendMessage} />
        <ChatInputBar value={input} onChange={setInput} onSend={() => sendMessage(input)} />
      </div>
    </div>
  );
}
