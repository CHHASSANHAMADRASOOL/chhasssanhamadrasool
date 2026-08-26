import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatMessageProps {
  content: string;
  role: 'user' | 'assistant';
}

export function ChatMessage({ content, role }: ChatMessageProps) {
  const isUser = role === 'user';

  // Typing indicator while the assistant response is being generated
  if (!content && !isUser) {
    return (
      <div className="flex w-full justify-start">
        <div className="flex gap-3 max-w-[85%] flex-row">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold bg-gradient-to-br from-emerald-400 to-sky-500 text-white">
            AI
          </div>
          <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm border border-border bg-card/70 backdrop-blur-sm px-4 py-3.5">
            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/70 [animation-delay:-0.3s]"></span>
            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/70 [animation-delay:-0.15s]"></span>
            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/70"></span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`flex gap-3 max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
      >
        {/* Avatar */}
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
            isUser
              ? 'bg-primary text-primary-foreground'
              : 'bg-gradient-to-br from-emerald-400 to-sky-500 text-white'
          }`}
        >
          {isUser ? 'U' : 'AI'}
        </div>

        {/* Bubble */}
        <div
          className={`prose dark:prose-invert max-w-none text-sm w-full overflow-hidden px-4 py-3 rounded-2xl ${
            isUser
              ? 'bg-primary/15 border border-primary/30 rounded-tr-sm text-foreground'
              : 'bg-card/70 backdrop-blur-sm border border-border rounded-tl-sm'
          }`}
        >
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              p({ children }: { children?: React.ReactNode }) {
                return <p className="mb-2 leading-relaxed last:mb-0">{children}</p>;
              },
              code({
                children,
                className,
                ...props
              }: {
                children?: React.ReactNode;
                className?: string;
                [key: string]: any;
              }) {
                return (
                  <code className={className} {...props}>
                    {children}
                  </code>
                );
              },
              a({
                children,
                href,
              }: {
                children?: React.ReactNode;
                href?: string;
              }) {
                return (
                  <a href={href} target="_blank" rel="noreferrer" className="text-emerald-400 underline">
                    {children}
                  </a>
                );
              },
              ul({ children }: { children?: React.ReactNode }) {
                return <ul className="list-disc pl-4 mb-2">{children}</ul>;
              },
              ol({ children }: { children?: React.ReactNode }) {
                return <ol className="list-decimal pl-4 mb-2">{children}</ol>;
              },
              li({ children }: { children?: React.ReactNode }) {
                return <li className="mb-1">{children}</li>;
              },
              blockquote({ children }: { children?: React.ReactNode }) {
                return <blockquote className="border-l-2 border-primary/50 pl-4 italic my-2">{children}</blockquote>;
              },
            }}
          >
            {content}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
