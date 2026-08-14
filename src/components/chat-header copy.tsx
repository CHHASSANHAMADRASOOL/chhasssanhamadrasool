"use client";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
// Local fallback SidebarToggle to avoid import errors when './sidebar-toggle' is missing.
// Keeps the same public API used by this file.
function SidebarToggle({
  isOpen,
  onToggle,
}: {
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      aria-label="Toggle sidebar"
      onClick={onToggle}
      className="p-2 rounded-md hover:bg-accent/10"
      title={isOpen ? "Close sidebar" : "Open sidebar"}
    >
      {/* Simple icon: three horizontal lines */}
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 6H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 12H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 18H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
import { USER_NAME } from "@/lib/constants";
import { ConversationMemory } from "@/lib/memory-types";

interface ChatHeaderProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  currentConversation: ConversationMemory | null;
  isGeneratingTitle: boolean;
}

export function ChatHeader({
  isSidebarOpen,
  onToggleSidebar,
  currentConversation,
  isGeneratingTitle
}: ChatHeaderProps) {
  return (
    <div className="w-full border-b border-border p-4 shrink-0">
      <div className="w-full">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <SidebarToggle 
              isOpen={isSidebarOpen}
              onToggle={onToggleSidebar}
            />
            {currentConversation && (
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold truncate max-w-xs">
                  {currentConversation.title}
                </h1>
                {isGeneratingTitle && (
                  <div className="text-xs text-muted-foreground animate-pulse">
                    Generating title...
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src="/asif.jpg" alt="User Avatar" />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium">Welcome, {USER_NAME}</span>
          </div>
        </div>
      </div>
    </div>
  );
}