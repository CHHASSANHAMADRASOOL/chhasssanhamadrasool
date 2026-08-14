import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatMessageProps {
  content: string;
  role: 'user' | 'assistant';
}

export function ChatMessage({ content, role }: ChatMessageProps) {
  return (
    <div className={`flex items-start gap-4 p-4 rounded-lg ${role === 'assistant' ? 'bg-muted/50' : 'bg-background'}`}>
      <div className="prose dark:prose-invert max-w-none text-sm w-full overflow-hidden">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            p({ children }: { children?: React.ReactNode }) {
              return <p className="mb-2 leading-relaxed">{children}</p>;
            },
            code({ 
              children, 
              className, 
              ...props 
            }: { 
              children?: React.ReactNode; 
              className?: string; 
              [key: string]: any 
            }) {
              return (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            },
            a({ 
              children, 
              href 
            }: { 
              children?: React.ReactNode; 
              href?: string 
            }) {
              return (
                <a href={href} target="_blank" rel="noreferrer" className="text-blue-500 underline">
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
              return <blockquote className="border-l-2 pl-4 italic my-2">{children}</blockquote>;
            },
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
}