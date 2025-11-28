import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Loader2 } from 'lucide-react';
import { createGeminiClient } from '../services/gemini';
import { SYSTEM_INSTRUCTION, bookAppointmentTool } from '../constants';
import { Message, Sender } from '../types';
import { GenerateContentResponse } from '@google/genai';

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      text: '¡Hola! Soy el asistente virtual de Quiropower. ¿En qué puedo ayudarte hoy? Puedo agendar tu cita.',
      sender: Sender.BOT,
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize chat session ref to persist conversation
  const chatSessionRef = useRef<any>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: Sender.USER,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const client = createGeminiClient();
      
      if (!chatSessionRef.current) {
        chatSessionRef.current = client.chats.create({
          model: 'gemini-2.5-flash',
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: [{ functionDeclarations: [bookAppointmentTool] }],
          },
        });
      }

      let response: GenerateContentResponse = await chatSessionRef.current.sendMessage({
        message: userMsg.text
      });

      // Handle Function Calls
      const functionCalls = response.candidates?.[0]?.content?.parts?.[0]?.functionCall;
      
      if (functionCalls) {
        // It's a single function call structure in standard chat, but let's handle as array just in case or strict checking
        const call = response.functionCalls?.[0]; // Helper getter from SDK if available, or manual parse
        
        if (call) {
             // Execute the tool (mocking the DB save)
             const args = call.args as any;
             const toolResult = `Cita agendada exitosamente para ${args.name} el ${args.date} a las ${args.time}. Tel: ${args.phone}`;
             
             // Send tool response back to model
             response = await chatSessionRef.current.sendMessage({
                message: [{
                    toolResponse: {
                        functionResponses: [{
                            id: call.id,
                            name: call.name,
                            response: { result: toolResult }
                        }]
                    }
                }]
             });
        }
      }

      const botText = response.text || "Lo siento, tuve un problema procesando eso.";

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        text: botText,
        sender: Sender.BOT,
        timestamp: new Date()
      }]);

    } catch (error) {
      console.error("Chat Error", error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        text: "Lo siento, ha ocurrido un error de conexión. Por favor intenta más tarde.",
        sender: Sender.SYSTEM,
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button with Text */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 px-6 py-4 rounded-full shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-teal-600/30 z-40 flex items-center gap-3 font-semibold ${isOpen ? 'scale-0 opacity-0 translate-y-10' : 'scale-100 opacity-100 translate-y-0'} bg-teal-600 text-white`}
        aria-label="Abrir chat para agendar"
      >
        <MessageCircle size={24} />
        <span>Agendar por chat</span>
      </button>

      {/* Chat Window */}
      <div className={`fixed bottom-6 right-6 w-96 max-w-[90vw] bg-white rounded-2xl shadow-2xl z-50 transition-all duration-300 transform ${isOpen ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
        {/* Header */}
        <div className="bg-teal-600 text-white p-4 rounded-t-2xl flex justify-between items-center">
          <div>
            <h3 className="font-bold">Chat Quiropower</h3>
            <p className="text-xs text-teal-100">Asistente Virtual</p>
          </div>
          <button onClick={() => setIsOpen(false)} className="hover:bg-teal-700 p-1 rounded cursor-pointer">
            <X size={20} />
          </button>
        </div>

        {/* Messages */}
        <div className="h-80 overflow-y-auto p-4 bg-slate-50 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === Sender.USER ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                  msg.sender === Sender.USER
                    ? 'bg-teal-600 text-white rounded-br-none'
                    : msg.sender === Sender.SYSTEM 
                    ? 'bg-red-100 text-red-800' 
                    : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none px-4 py-2 shadow-sm">
                <Loader2 size={16} className="animate-spin text-teal-600" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t border-slate-100 bg-white rounded-b-2xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Escribe tu mensaje..."
              className="flex-1 px-4 py-2 border border-slate-200 rounded-full focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 text-sm"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="bg-teal-600 text-white p-2 rounded-full hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default ChatWidget;