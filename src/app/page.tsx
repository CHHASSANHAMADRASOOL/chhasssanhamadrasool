"use client";

import { useState, useEffect, useRef } from "react";
import { ChatMessage } from "@/components/chat-message";
import { ChatInput } from "@/components/chat-input";
import { MemoryBadge } from "@/components/memory-badge";
import { ChatSidebar } from "@/components/chat-sidebar";
import { ChatHeader } from "@/components/chat-header";
import { MemoryStorageService } from "@/lib/memory-storage";
import { MemorySummarizationService } from "@/lib/memory-summarization";
import { TitleGenerationService } from "@/lib/title-generation";
import { ConversationMemory, ChatMessage as MemoryChatMessage } from "@/lib/memory-types";

interface ChatMessageType {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

export default function Home() {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentConversation, setCurrentConversation] = useState<ConversationMemory | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isGeneratingTitle, setIsGeneratingTitle] = useState(false);
  const [sidebarRefreshTrigger, setSidebarRefreshTrigger] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const memoryStorage = MemoryStorageService.getInstance();
  const summarizationService = MemorySummarizationService.getInstance();
  const titleGenerationService = TitleGenerationService.getInstance();

  // Auto-scroll to bottom on new messages or streaming updates
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Initialize conversation and load context
  useEffect(() => {
    const initializeConversation = () => {
      let conversation = memoryStorage.getCurrentConversation();
      
      if (!conversation) {
        const savedContext = localStorage.getItem('chat_context') || '';
        conversation = memoryStorage.createConversation(savedContext);
      } else {
        const latestContext = localStorage.getItem('chat_context') || '';
        if (latestContext !== conversation.context) {
          conversation.context = latestContext;
          memoryStorage.updateConversation(conversation);
        }
      }
      
      setCurrentConversation(conversation);
      
      const displayMessages: ChatMessageType[] = conversation.messages.map((msg: MemoryChatMessage) => ({
        id: msg.id,
        content: msg.content,
        isUser: msg.isUser,
        timestamp: new Date(msg.timestamp)
      }));
      
      setMessages(displayMessages);
    };

    initializeConversation();
  }, []);

  // Listen for context changes
  useEffect(() => {
    const handleContextChange = () => {
      const latestContext = localStorage.getItem('chat_context') || '';
      if (currentConversation) {
        currentConversation.context = latestContext;
        memoryStorage.updateConversation(currentConversation);
      }
    };

    window.addEventListener('storage', handleContextChange);
    window.addEventListener('contextUpdated', handleContextChange);
    
    return () => {
      window.removeEventListener('storage', handleContextChange);
      window.removeEventListener('contextUpdated', handleContextChange);
    };
  }, [currentConversation]);

  // Handle summarization when needed
  const handleSummarization = async () => {
    if (!currentConversation || isSummarizing) return;

    setIsSummarizing(true);
    try {
      const { oldMessages, recentMessages } = memoryStorage.getMessagesForSummarization();
      if (oldMessages.length === 0) {
        setIsSummarizing(false);
        return;
      }

      const selectedProvider = localStorage.getItem('selected_provider') || 'gemini';
      const apiKey = selectedProvider === 'gemini' 
        ? localStorage.getItem('gemini_api_key')
        : localStorage.getItem('openai_api_key');

      if (!apiKey) {
        setIsSummarizing(false);
        return;
      }

      const result = await summarizationService.summarizeConversation(
        oldMessages,
        currentConversation.context,
        apiKey,
        selectedProvider
      );

      const updatedConversation = {
        ...currentConversation,
        summary: result.summary,
        messages: [...recentMessages],
        totalWords: result.totalWords + recentMessages.reduce((sum, msg) => sum + msg.content.split(/\s+/).length, 0),
        lastSummarizedAt: new Date(),
        isSummarizing: false
      };

      memoryStorage.updateConversation(updatedConversation);
      setCurrentConversation(updatedConversation);

      const displayMessages: ChatMessageType[] = recentMessages.map((msg: MemoryChatMessage) => ({
        id: msg.id,
        content: msg.content,
        isUser: msg.isUser,
        timestamp: new Date(msg.timestamp)
      }));
      
      setMessages(displayMessages);
    } catch (error) {
      console.error('Summarization failed:', error);
    } finally {
      setIsSummarizing(false);
    }
  };

  // Generate title for conversation
  const generateTitle = async (firstMessage: string) => {
    if (!currentConversation || currentConversation.title !== 'New Chat') return;

    setIsGeneratingTitle(true);
    try {
      const selectedProvider = localStorage.getItem('selected_provider') || 'gemini';
      const apiKey = selectedProvider === 'gemini' 
        ? localStorage.getItem('gemini_api_key')
        : localStorage.getItem('openai_api_key');

      if (!apiKey) return;

      const title = await titleGenerationService.generateTitle(firstMessage, apiKey, selectedProvider);
      memoryStorage.updateConversationTitle(currentConversation.id, title);
      
      setCurrentConversation(prev => prev ? { ...prev, title } : null);
      setSidebarRefreshTrigger(prev => prev + 1);
    } catch (error) {
      console.error('Title generation failed:', error);
    } finally {
      setIsGeneratingTitle(false);
    }
  };

  // Handle new chat
  const handleNewChat = () => {
    const savedContext = localStorage.getItem('chat_context') || '';
    const newConversation = memoryStorage.createConversation(savedContext);
    
    setCurrentConversation(newConversation);
    setMessages([]);
    setIsSidebarOpen(false);
    setSidebarRefreshTrigger(prev => prev + 1);
  };

  // Handle conversation selection
  const handleConversationSelect = (conversation: ConversationMemory) => {
    setCurrentConversation(conversation);
    const displayMessages: ChatMessageType[] = conversation.messages.map(msg => ({
      id: msg.id,
      content: msg.content,
      isUser: msg.isUser,
      timestamp: new Date(msg.timestamp)
    }));
    setMessages(displayMessages);
    setIsSidebarOpen(false);
  };

  // Handle conversation delete
  const handleConversationDelete = (conversationId: string) => {
    if (currentConversation?.id === conversationId) {
      handleNewChat();
    }
  };

  // Handle conversation rename
  const handleConversationRename = (conversationId: string, newTitle: string) => {
    if (currentConversation?.id === conversationId) {
      setCurrentConversation(prev => prev ? { ...prev, title: newTitle } : null);
    }
    setSidebarRefreshTrigger(prev => prev + 1);
  };

  const handleSendMessage = async (message: string) => {
    if (!currentConversation) return;

    const userMessage: ChatMessageType = {
      id: Date.now().toString(),
      content: message,
      isUser: true,
      timestamp: new Date()
    };
    
    const memoryUserMessage: MemoryChatMessage = {
      id: userMessage.id,
      content: userMessage.content,
      isUser: userMessage.isUser,
      timestamp: userMessage.timestamp
    };
    
    const isFirstMessage = currentConversation.messages.length === 0;
    
    memoryStorage.addMessage(memoryUserMessage);
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    if (isFirstMessage) {
      generateTitle(message);
    }
    
    try {
      const selectedProvider = localStorage.getItem('selected_provider') || 'gemini';
      const apiKey = selectedProvider === 'gemini' 
        ? localStorage.getItem('gemini_api_key')
        : localStorage.getItem('openai_api_key');

      if (!apiKey) {
        const errorMessage: ChatMessageType = {
          id: (Date.now() + 1).toString(),
          content: `Please add your ${selectedProvider} API key in the settings dialog.`,
          isUser: false,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, errorMessage]);
        return;
      }

      if (memoryStorage.needsSummarization()) {
        await handleSummarization();
      }

      const aiMessageId = (Date.now() + 1).toString();
      const aiMessage: ChatMessageType = {
        id: aiMessageId,
        content: '',
        isUser: false,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiMessage]);

      const conversation = memoryStorage.getCurrentConversation();
      const latestContext = localStorage.getItem('chat_context') || '';
      let fullContext = latestContext || conversation?.context || '';
      
      if (conversation?.summary) {
        fullContext += `\n\nPrevious conversation summary: ${conversation.summary}`;
      }
      
      if (conversation?.messages && conversation.messages.length > 0) {
        const conversationHistory = conversation.messages
          .map((msg: MemoryChatMessage) => `${msg.isUser ? 'User' : 'Assistant'}: ${msg.content}`)
          .join('\n\n');
        fullContext += `\n\nRecent conversation history:\n${conversationHistory}`;
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          context: fullContext,
          apiKey,
          selectedProvider
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        setMessages(prev => prev.map(msg => 
          msg.id === aiMessageId ? { ...msg, content: `Error: ${errorData.error}` } : msg
        ));
        return;
      }

      const data = await response.json();
      
      if (data.error) {
        setMessages(prev => prev.map(msg => 
          msg.id === aiMessageId ? { ...msg, content: `Error: ${data.error}` } : msg
        ));
      } else {
        const words = data.message.split(' ');
        let currentContent = '';
        
        for (let i = 0; i < words.length; i++) {
          currentContent += words[i] + (i < words.length - 1 ? ' ' : '');
          setMessages(prev => prev.map(msg => 
            msg.id === aiMessageId ? { ...msg, content: currentContent } : msg
          ));
          await new Promise(resolve => setTimeout(resolve, 35));
        }

        const memoryAiMessage: MemoryChatMessage = {
          id: aiMessageId,
          content: data.message,
          isUser: false,
          timestamp: new Date()
        };
        
        memoryStorage.addMessage(memoryAiMessage);
      }
    } catch {
      const errorMessage: ChatMessageType = {
        id: (Date.now() + 1).toString(),
        content: 'Failed to send message. Please try again.',
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background w-full overflow-hidden">
      {/* Header */}
      <ChatHeader
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        currentConversation={currentConversation}
        isGeneratingTitle={isGeneratingTitle}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* Sidebar */}
        <ChatSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          currentConversationId={currentConversation?.id || null}
          onConversationSelect={handleConversationSelect}
          onNewChat={handleNewChat}
          onConversationDelete={handleConversationDelete}
          onConversationRename={handleConversationRename}
          refreshTrigger={sidebarRefreshTrigger}
        />

        {/* Chat Content */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {/* Memory Badge */}
          <MemoryBadge 
            isSummarizing={isSummarizing}
            totalWords={currentConversation?.totalWords || 0}
            maxWords={262144}
          />

          {/* Chat Messages Area */}
          <div className="flex-1 p-4 md:p-6 space-y-4 overflow-y-auto">
            <div className="max-w-4xl mx-auto space-y-4 w-full">
              {messages.length === 0 ? (
                <div className="h-[50vh] flex flex-col items-center justify-center text-center text-muted-foreground">
                  <h2 className="text-2xl font-bold mb-2">How can I help you today?</h2>
                  <p className="text-sm">Start typing below to chat with your custom memory AI.</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <ChatMessage
                    key={msg.id}
                    content={msg.content}
                    role={msg.isUser ? 'user' : 'assistant'}
                  />
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Message Input Area */}
          <ChatInput 
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}