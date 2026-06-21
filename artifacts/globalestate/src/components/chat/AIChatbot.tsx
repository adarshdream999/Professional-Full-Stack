import { useState, useRef } from "react";
import { MessageCircle, X, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSendChatMessage } from "@workspace/api-client-react";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
}

export function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", text: "Hello! I am your GlobalEstate assistant. How can I help you today?", isUser: false }
  ]);
  const [inputValue, setInputValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const chatMutation = useSendChatMessage();

  const handleSend = (text: string) => {
    if (!text.trim()) return;

    const userMessage: Message = { id: Date.now().toString(), text, isUser: true };
    setMessages(prev => [...prev, userMessage]);
    setInputValue("");

    chatMutation.mutate(
      { data: { message: text } },
      {
        onSuccess: (data) => {
          setMessages(prev => [
            ...prev,
            { id: Date.now().toString(), text: data.reply, isUser: false }
          ]);
        },
        onError: () => {
          setMessages(prev => [
            ...prev,
            { id: Date.now().toString(), text: "I'm sorry, I encountered an error. Please try again.", isUser: false }
          ]);
        }
      }
    );
  };

  const quickReplies = [
    "How to list a property?",
    "Check commission rates",
    "Find rooms near me"
  ];

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg transition-all duration-300 ${isOpen ? "scale-0 opacity-0" : "scale-100 opacity-100"}`}
        size="icon"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-[350px] max-w-[calc(100vw-3rem)] bg-card border shadow-xl rounded-2xl overflow-hidden flex flex-col z-50 animate-in slide-in-from-bottom-5">
          <div className="bg-primary text-primary-foreground p-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold font-serif">GlobalEstate Concierge</h3>
              <p className="text-xs opacity-90 text-primary-foreground">Always here to help</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-primary-foreground hover:bg-white/20">
              <X className="h-5 w-5" />
            </Button>
          </div>

          <ScrollArea className="flex-1 p-4 h-[350px]" ref={scrollRef}>
            <div className="space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.isUser ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl p-3 text-sm ${msg.isUser ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-muted rounded-tl-sm"}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatMutation.isPending && (
                <div className="flex justify-start">
                  <div className="bg-muted max-w-[85%] rounded-2xl p-3 text-sm rounded-tl-sm flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    <span className="text-muted-foreground text-xs">Typing...</span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-3 bg-muted/30 border-t">
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {quickReplies.map((reply, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(reply)}
                    className="text-xs bg-background border px-3 py-1.5 rounded-full hover:bg-muted transition-colors"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            )}
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(inputValue); }}
              className="flex items-center space-x-2"
            >
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 rounded-full bg-background"
                disabled={chatMutation.isPending}
              />
              <Button type="submit" size="icon" className="rounded-full shrink-0" disabled={!inputValue.trim() || chatMutation.isPending}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}