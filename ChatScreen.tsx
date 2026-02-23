import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Send, Image as ImageIcon, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

// Mock chat data - in production, fetch from Firebase
const mockMessages = [
  {
    id: '1',
    senderId: 'rider',
    senderName: 'Ahmed',
    content: 'Hello! I am on my way with your order.',
    type: 'text',
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 5),
  },
  {
    id: '2',
    senderId: 'customer',
    senderName: 'You',
    content: 'Great! How long will it take?',
    type: 'text',
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 4),
  },
  {
    id: '3',
    senderId: 'rider',
    senderName: 'Ahmed',
    content: 'About 10 minutes. I will call you when I arrive.',
    type: 'text',
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 3),
  },
];

export default function ChatScreen() {
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [messages, setMessages] = useState(mockMessages);
  const [newMessage, setNewMessage] = useState('');
  const [chatInfo] = useState({
    name: 'Ahmed',
    type: 'rider',
    status: 'Online',
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const message = {
      id: Date.now().toString(),
      senderId: 'customer',
      senderName: 'You',
      content: newMessage,
      type: 'text',
      isRead: false,
      createdAt: new Date(),
    };

    setMessages([...messages, message]);
    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b-0 rounded-none px-4 py-3">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#2EC4B6]/20 flex items-center justify-center">
              <span className="text-xl">👤</span>
            </div>
            <div>
              <h1 className="font-semibold">{chatInfo.name}</h1>
              <p className="text-xs text-green-400">{chatInfo.status}</p>
            </div>
          </div>

          <button
            onClick={() => toast.info('Call feature coming soon')}
            className="ml-auto w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
          >
            <Phone className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="text-center">
          <span className="text-xs text-gray-500 bg-white/5 px-3 py-1 rounded-full">
            Today
          </span>
        </div>

        {messages.map((message) => {
          const isSent = message.senderId === 'customer';
          
          return (
            <div
              key={message.id}
              className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[75%] px-4 py-2 rounded-2xl ${
                  isSent
                    ? 'bg-[#FF6B35] text-white rounded-br-md'
                    : 'bg-white/10 text-white rounded-bl-md'
                }`}
              >
                <p>{message.content}</p>
                <span className={`text-xs mt-1 block ${isSent ? 'text-white/70' : 'text-gray-400'}`}>
                  {formatTime(message.createdAt)}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </main>

      {/* Input */}
      <footer className="p-4 bg-[#1A1A2E] border-t border-white/10">
        <div className="flex items-center gap-2">
          <button
            onClick={() => toast.info('Image upload coming soon')}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
          >
            <ImageIcon className="w-5 h-5 text-gray-400" />
          </button>
          <button
            onClick={() => toast.info('Location sharing coming soon')}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
          >
            <MapPin className="w-5 h-5 text-gray-400" />
          </button>
          
          <Input
            type="text"
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1 bg-white/5 border-white/10"
          />
          
          <Button
            onClick={handleSendMessage}
            disabled={!newMessage.trim()}
            className="w-10 h-10 p-0 bg-[#FF6B35] hover:bg-[#E55A2B] disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
