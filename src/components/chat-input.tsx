"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send } from "lucide-react";
import Image from "next/image";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading?: boolean;
}

export function ChatInput({ onSendMessage, isLoading = false }: ChatInputProps) {
  const [message, setMessage] = useState("");

  const handleSendMessage = () => {
    if (message.trim()) {
      onSendMessage(message);
      setMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="border-t border-border p-4 bg-background/60 backdrop-blur-md">
      <div className="max-w-4xl mx-auto">
        {/* Main Input Container */}
        <div className="border border-border rounded-2xl overflow-hidden bg-card/80 backdrop-blur-sm shadow-lg shadow-black/20">
          {/* Message Input Area */}
          <div className="p-4">
            <Input
              placeholder="Type your message here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full border-0 focus-visible:ring-0 text-base placeholder:text-muted-foreground"
            />
          </div>

          {/* Control Bar — image on the left, send on the right, no other options */}
          <div className="border-t border-border p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image
                src="/asif.jpg"
                alt="Hassan"
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-cover ring-2 ring-primary/40"
              />
            </div>

            <Button
              onClick={handleSendMessage}
              disabled={isLoading || !message.trim()}
              size="icon"
              className="h-8 w-8 rounded-full"
            >
              {isLoading ? (
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
