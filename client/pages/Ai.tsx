import { useState, useRef, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { BotMessageSquare, Send, User, Sparkles, Loader2, Plus, Paperclip, X, File } from "lucide-react";
import type { ChatMessage, ApiResponse, ChatResponse } from "@shared/api";

interface FilePreview {
  name: string;
  type: string;
  data: string;
  size: number;
}

export default function AiPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("ai_messages");
    return saved ? JSON.parse(saved) : [
      { role: "assistant", content: "Hi! I'm aseta, your educational assistant. Ask me anything about your studies, subjects, or homework!" },
    ];
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<FilePreview[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem("ai_messages", JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const readFile = (file: File): Promise<FilePreview> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ name: file.name, type: file.type, data: reader.result as string, size: file.size });
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected) return;
    const newFiles: FilePreview[] = [];
    for (let i = 0; i < selected.length; i++) {
      if (files.length + newFiles.length >= 5) break;
      newFiles.push(await readFile(selected[i]));
    }
    setFiles((prev) => [...prev, ...newFiles]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSend = async () => {
    if ((!input.trim() && files.length === 0) || loading) return;

    const userMsg: ChatMessage = { role: "user", content: input || "(file attached)" };
    setMessages((prev) => [...prev, userMsg]);
    const sentFiles = [...files];
    setInput("");
    setFiles([]);
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMsg], files: sentFiles }),
      });
      const json: ApiResponse<ChatResponse> = await res.json();

      if (json.success && json.data) {
        setMessages((prev) => [...prev, json.data!.message]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: `Error: ${json.error || "Something went wrong"}` }]);
      }
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Connection error. Is the server running?" }]);
    } finally {
      setLoading(false);
    }
  };

  const newChat = () => {
    setMessages([{ role: "assistant", content: "Hi! I'm aseta, your educational assistant. Ask me anything about your studies, subjects, or homework!" }]);
    localStorage.removeItem("ai_messages");
    setFiles([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isImage = (type: string) => type.startsWith("image/");

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 flex flex-col p-4 lg:p-6 max-w-4xl mx-auto w-full">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <BotMessageSquare className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">aseta AI Assistant</h1>
              <p className="text-sm text-muted-foreground">Powered by AI · Ask me anything</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                    <Sparkles className="w-4 h-4 text-primary" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "bg-card border border-border rounded-bl-md"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center flex-shrink-0 mt-1">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <div className="bg-card border border-border rounded-2xl rounded-bl-md px-4 py-3">
                  <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {files.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-2 bg-muted rounded-xl px-3 py-2 text-sm max-w-[200px]">
                  {isImage(f.type) ? (
                    <img src={f.data} alt={f.name} className="w-8 h-8 rounded object-cover" />
                  ) : (
                    <File className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  )}
                  <span className="truncate text-muted-foreground text-xs">{f.name}</span>
                  <button onClick={() => removeFile(i)} className="p-0.5 hover:bg-muted-foreground/20 rounded">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="bg-card border border-border rounded-2xl p-2 flex items-center gap-2">
            <button onClick={newChat} className="p-2.5 rounded-xl bg-muted text-muted-foreground hover:bg-muted/80 transition-colors flex-shrink-0" title="New chat">
              <Plus className="w-4 h-4" />
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="p-2.5 rounded-xl bg-muted text-muted-foreground hover:bg-muted/80 transition-colors flex-shrink-0" title="Attach file">
              <Paperclip className="w-4 h-4" />
            </button>
            <input ref={fileInputRef} type="file" multiple accept="image/*,.pdf" className="hidden" onChange={handleFileSelect} />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Aseta AI anything..."
              className="flex-1 bg-transparent border-none outline-none px-3 py-2 text-foreground placeholder:text-muted-foreground"
              disabled={loading}
            />
            <button onClick={handleSend} disabled={loading || (!input.trim() && files.length === 0)} className="p-2.5 rounded-xl bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
