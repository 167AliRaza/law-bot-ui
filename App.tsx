import React, { useState, useEffect, useRef } from 'react';
import { Message } from './types';
import { sendMessageToWebhook } from './services/api';
import { getSessionId, clearSession } from './utils/storage';
import ChatMessage from './components/ChatMessage';
import { SendIcon, TrashIcon, SparkleIcon, BotIcon, PlusIcon } from './components/Icons';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState(getSessionId());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (val?: string) => {
    const textToSend = val || inputValue;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: textToSend.trim(),
      sender: 'user',
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setHasStarted(true);

    try {
      const responseText = await sendMessageToWebhook({
        message: userMessage.text,
        sessionId: currentSessionId,
      });

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: responseText,
        sender: 'bot',
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "I'm sorry, I'm having trouble connecting to the service. Please try again later.",
        sender: 'bot',
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm('Are you sure you want to clear this conversation and start fresh?')) {
      setMessages([]);
      setHasStarted(false);
      setInputValue('');
      clearSession();
      setCurrentSessionId(getSessionId());
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#0e0e10] text-zinc-100 relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[400px] bg-blue-600/5 blur-[120px] pointer-events-none rounded-full" />

      {/* Header */}
      <header className={`p-4 z-30 flex justify-between items-center bg-zinc-900/50 backdrop-blur-md border-b border-zinc-800/50 transition-all duration-700 ${hasStarted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center">
            <SparkleIcon className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-semibold text-zinc-200 tracking-tight">Legal Consultant Agent</h1>
        </div>

        <button
          onClick={handleClearChat}
          className="flex items-center space-x-2 px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-all"
        >
          <PlusIcon className="w-4 h-4" />
          <span className="hidden sm:inline">New Chat</span>
        </button>
      </header>

      {/* Main Content Area */}
      <main className={`flex-1 overflow-y-auto w-full relative transition-all duration-700 ${!hasStarted ? 'flex items-center justify-center' : ''}`}>
        <div className={`w-full max-w-4xl mx-auto px-4 ${hasStarted ? 'py-8 pb-40' : 'py-0'}`}>
          {!hasStarted ? (
            /* Centered Welcome Screen */
            <div className="flex flex-col items-center justify-center text-center space-y-6 px-4 animate-in fade-in zoom-in-95 duration-700 max-w-2xl mx-auto w-full">
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-700 shadow-2xl shadow-blue-500/20 flex items-center justify-center">
                <SparkleIcon className="w-8 h-8 md:w-10 md:h-10 text-white" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl md:text-4xl font-bold tracking-tight text-white">Legal Consultant Agent</h2>
                <p className="text-zinc-400 text-sm md:text-base max-w-md mx-auto">Your specialized agent for legal document analysis and professional law consultation.</p>
              </div>

              {/* Centered Chat Input - Primary Focus */}
              <div className="w-full max-w-2xl mt-4">
                <ChatInput
                  value={inputValue}
                  onChange={setInputValue}
                  onSubmit={() => handleSend()}
                  isLoading={isLoading}
                  placeholder="Ask a legal question..."
                />
              </div>

              {/* Suggestions Grid - Below Input */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left mt-4">
                {[
                  "Explain the key clauses in this employment contract",
                  "What are the legal implications of an NDA?",
                  "Help me draft a standard service agreement",
                  "Summarize corporate compliance law changes"
                ].map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(suggestion)}
                    className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800/60 hover:border-zinc-700 transition-all text-xs md:text-sm text-zinc-300 group"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Active Chat Messages */
            <div className="flex flex-col w-full">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}

              {isLoading && (
                <div className="flex justify-start mb-8 animate-in fade-in duration-300">
                  <div className="flex items-start max-w-[85%] md:max-w-[70%]">
                    <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full border border-zinc-700 bg-zinc-800/50 mr-3">
                      <BotIcon className="text-blue-400 animate-pulse" />
                    </div>
                    <div className="bg-zinc-800/40 border border-zinc-700/50 px-5 py-4 rounded-2xl flex items-center space-x-2">
                      <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce"></div>
                    </div>
                  </div>
                </div>
              )}

              {!isLoading && messages.length > 0 && (
                <div className="flex justify-center mt-4 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                  <button
                    onClick={handleClearChat}
                    className="flex items-center space-x-2 px-4 py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-300 border border-zinc-800/50 hover:border-zinc-700 bg-zinc-900/30 rounded-full transition-all shadow-sm"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                    <span>Clear conversation</span>
                  </button>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </main>

      {/* Persistent Bottom Chat Input (Only visible when hasStarted) */}
      <footer className={`fixed bottom-0 left-0 right-0 p-4 md:p-8 z-20 transition-all duration-700 transform ${hasStarted ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'}`}>
        <div className="max-w-3xl mx-auto">
          <ChatInput
            value={inputValue}
            onChange={setInputValue}
            onSubmit={() => handleSend()}
            isLoading={isLoading}
            placeholder="Ask a legal question..."
          />
        </div>
      </footer>
    </div>
  );
};

interface ChatInputProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  placeholder: string;
}

const ChatInput: React.FC<ChatInputProps> = ({ value, onChange, onSubmit, isLoading, placeholder }) => {
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
      className="relative flex items-center bg-zinc-900/90 border border-zinc-700/50 rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 backdrop-blur-xl focus-within:border-blue-500/50 focus-within:ring-4 focus-within:ring-blue-500/10"
    >
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSubmit();
          }
        }}
        placeholder={placeholder}
        className="w-full bg-transparent px-6 py-4 outline-none text-zinc-200 placeholder-zinc-500 resize-none min-h-[56px] max-h-32"
        rows={1}
      />

      <div className="pr-3 flex items-center space-x-2">
        <button
          type="submit"
          disabled={!value.trim() || isLoading}
          className={`
            p-2.5 rounded-xl transition-all flex items-center justify-center
            ${value.trim() && !isLoading
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500'
              : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'}
          `}
        >
          <SendIcon className={`w-5 h-5 ${isLoading ? 'animate-pulse' : ''}`} />
        </button>
      </div>
    </form>
  );
};

export default App;
