import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { Send, Bot as BotIcon, User as UserIcon, Loader2 } from "lucide-react";
import { getMentalHealthResponse } from "../services/gemini";
import Markdown from "react-markdown";

interface Message {
  role: "user" | "bot";
  text: string;
}

export default function Bot() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: "Hello! I'm your MindGuard companion. How are you feeling today? I'm here to listen and support you." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setLoading(true);

    try {
      const response = await getMentalHealthResponse(userMsg);
      setMessages(prev => [...prev, { role: "bot", text: response || "I'm here for you, but I couldn't process that right now." }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "bot", text: "I'm sorry, I'm having trouble connecting right now. Please try again later." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="h-[calc(100vh-12rem)] flex flex-col bg-white rounded-[32px] border border-black/5 shadow-sm overflow-hidden"
    >
      <div className="p-6 border-bottom border-black/5 bg-[#f5f2ed] flex items-center gap-3">
        <div className="w-10 h-10 bg-[#5A5A40] rounded-full flex items-center justify-center">
          <BotIcon className="text-white" size={20} />
        </div>
        <div>
          <h3 className="font-serif font-medium">MindGuard AI</h3>
          <p className="text-xs text-[#5A5A40]">Always here to listen</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`flex gap-3 max-w-[80%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                msg.role === "user" ? "bg-[#5A5A40]" : "bg-[#f5f2ed]"
              }`}>
                {msg.role === "user" ? <UserIcon size={14} className="text-white" /> : <BotIcon size={14} className="text-[#5A5A40]" />}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user" 
                  ? "bg-[#5A5A40] text-white rounded-tr-none" 
                  : "bg-[#f5f2ed] text-[#1a1a1a] rounded-tl-none"
              }`}>
                <Markdown>{msg.text}</Markdown>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-[#f5f2ed] flex items-center justify-center shrink-0">
                <Loader2 className="animate-spin text-[#5A5A40]" size={14} />
              </div>
              <div className="p-4 bg-[#f5f2ed] rounded-2xl rounded-tl-none">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-[#5A5A40]/40 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-[#5A5A40]/40 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-[#5A5A40]/40 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={handleSend} className="p-4 bg-[#f5f2ed] border-t border-black/5">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="w-full pl-6 pr-14 py-4 bg-white rounded-full border border-black/10 focus:border-[#5A5A40] focus:ring-1 focus:ring-[#5A5A40] outline-none transition-all"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="absolute right-2 top-2 w-10 h-10 bg-[#5A5A40] text-white rounded-full flex items-center justify-center hover:bg-[#4a4a35] transition-colors disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </motion.div>
  );
}
