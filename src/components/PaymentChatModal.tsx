import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { X, Send, Bot, User } from 'lucide-react';

interface PaymentChatModalProps {
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
}

export default function PaymentChatModal({ onClose }: PaymentChatModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'ai', text: 'नमस्कार! तुम्हाला किती कॉइन्स हवे आहेत?' }
  ]);
  const [inputText, setInputText] = useState('');
  const [step, setStep] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), sender: 'user', text: inputText };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');

    // AI Response Logic
    setTimeout(() => {
      let aiResponse = '';
      
      if (step === 0) {
        // Extract number from input if possible
        const match = userMsg.text.match(/\d+/);
        const coins = match ? parseInt(match[0]) : 800;
        const price = Math.max(10, Math.floor(coins / 80));
        
        aiResponse = `नक्कीच! ${coins} कॉइन्ससाठी तुम्हाला ${price} रुपये भरावे लागतील. कृपया adityadake627@okhdfcbank या UPI ID वर पेमेंट करा आणि त्यानंतर तुमचा 'Transaction ID' इथे द्या.`;
        setStep(1);
      } else if (step === 1) {
        aiResponse = `धन्यवाद! तुमच्या ट्रांझॅक्शनची (ID: ${userMsg.text}) पडताळणी केली जात आहे. लवकरच कॉइन्स तुमच्या अकाउंटमध्ये दिसतील.`;
        setStep(2);
      } else {
        aiResponse = 'तुमची विनंती प्रक्रियेत आहे. कृपया थोडा वेळ प्रतीक्षा करा.';
      }

      setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'ai', text: aiResponse }]);
    }, 1000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-[300] bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-4"
    >
      <div className="bg-[#0A1033] border-2 border-[#2A3A8C] rounded-3xl w-full max-w-md h-[80vh] flex flex-col relative shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 flex justify-between items-center shadow-md z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Bot className="text-white w-6 h-6" />
            </div>
            <div>
              <h2 className="text-white font-bold text-lg leading-tight">Payment Assistant</h2>
              <span className="text-blue-200 text-xs">Online</span>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 bg-black/20 rounded-full flex items-center justify-center text-white hover:bg-black/40 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-game-gradient">
          {messages.map((msg) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={msg.id} 
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] p-3 rounded-2xl ${
                msg.sender === 'user' 
                  ? 'bg-blue-500 text-white rounded-tr-sm' 
                  : 'bg-gray-800 border border-gray-700 text-gray-100 rounded-tl-sm'
              }`}>
                <p className="text-sm leading-relaxed">{msg.text}</p>
              </div>
            </motion.div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-[#0A1033] border-t border-[#2A3A8C]">
          <div className="flex gap-2">
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your message..."
              className="flex-1 bg-black/50 border border-white/10 rounded-full px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
            />
            <button 
              onClick={handleSend}
              disabled={!inputText.trim()}
              className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-400 transition-colors shadow-[0_0_10px_rgba(59,130,246,0.5)]"
            >
              <Send className="w-5 h-5 ml-1" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
