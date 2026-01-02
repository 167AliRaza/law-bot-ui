
import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from '../types';
import { UserIcon, BotIcon, DownloadIcon } from './Icons';
import { downloadAsDoc } from '../utils/export';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isBot = message.sender === 'bot';

  return (
    <div className={`flex w-full mb-8 animate-in fade-in slide-in-from-bottom-2 duration-300 ${isBot ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[85%] md:max-w-[70%] ${isBot ? 'flex-row' : 'flex-row-reverse'}`}>
        <div className={`flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full border border-zinc-700 bg-zinc-800/50 shadow-sm ${isBot ? 'mr-3' : 'ml-3'}`}>
          {isBot ? <BotIcon className="text-blue-400" /> : <UserIcon className="text-zinc-300" />}
        </div>
        
        <div className="flex flex-col">
          <div className={`relative px-5 py-3 rounded-2xl shadow-sm border ${
            isBot 
              ? 'bg-zinc-800/40 border-zinc-700/50 text-zinc-100' 
              : 'bg-blue-600 border-blue-500 text-white'
          }`}>
            {isBot ? (
              <div className="text-sm md:text-base leading-relaxed prose-custom">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {message.text}
                </ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{message.text}</p>
            )}
            
            {isBot && (
              <button
                onClick={() => downloadAsDoc(message.text, `chat-response-${message.timestamp}.doc`)}
                className="mt-3 flex items-center space-x-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors group"
                title="Download as .doc"
              >
                <DownloadIcon className="w-3.5 h-3.5 group-hover:translate-y-[1px] transition-transform" />
                <span>Download as Doc</span>
              </button>
            )}
          </div>
          <span className={`text-[10px] mt-1 text-zinc-500 ${isBot ? 'text-left ml-1' : 'text-right mr-1'}`}>
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
