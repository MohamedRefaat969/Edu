import { useState, useEffect, useRef } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { ConversationItem, MessageItem } from "@shared/api";
import { Search, Send, ChevronLeft, Check, CheckCheck, Circle, MessageCircle } from "lucide-react";

const authHeaders = (): Record<string, string> => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const avatarColors = [
  "bg-blue-600",
  "bg-green-600",
  "bg-purple-600",
  "bg-orange-600",
  "bg-pink-600",
  "bg-red-600",
  "bg-teal-600",
  "bg-indigo-600",
];

export function Messagespages() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const updateBadge = (convs: ConversationItem[]) => {
    const total = convs.reduce((sum, c) => sum + c.unread, 0);
    localStorage.setItem("messagesBadge", String(total));
    window.dispatchEvent(new CustomEvent("messagesBadgeUpdate"));
  };

  const fetchConversations = () => {
    fetch("/api/messages", { headers: authHeaders() })
      .then((r) => {
        if (r.status === 401) window.location.href = "/login";
        return r.json();
      })
      .then((res) => {
        if (res.success) {
          const readIds: string[] = JSON.parse(localStorage.getItem("readConversations") || "[]");
          const merged = (res.data as ConversationItem[]).map((c) =>
            readIds.includes(c.id) ? { ...c, unread: 0 } : c
          );
          setConversations(merged);
          updateBadge(merged);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingList(false));
  };

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(fetchConversations, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Real-time polling every 3 seconds for active conversation
  useEffect(() => {
    if (!selectedId) return;
    const interval = setInterval(() => {
      fetch(`/api/messages/${selectedId}`, { headers: authHeaders() })
        .then((r) => r.json())
        .then((res) => {
          if (res.success) setMessages(res.data);
        })
        .catch(() => {});
    }, 5000);
    return () => clearInterval(interval);
  }, [selectedId]);

  const openConversation = (id: string) => {
    setSelectedId(id);
    setLoadingChat(true);
    setShowChat(true);
    setConversations((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c));
      updateBadge(next);
      return next;
    });
    const readIds: string[] = JSON.parse(localStorage.getItem("readConversations") || "[]");
    if (!readIds.includes(id)) {
      readIds.push(id);
      localStorage.setItem("readConversations", JSON.stringify(readIds));
    }
    fetch(`/api/messages/${id}`, { headers: authHeaders() })
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setMessages(res.data);
      })
      .finally(() => setLoadingChat(false));
  };

  const sendMessage = async () => {
    if (!input.trim() || !selectedId) return;
    const text = input.trim();
    setInput("");
    const optimistic: MessageItem = {
      id: "optimistic-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      conversationId: selectedId,
      sender: localStorage.getItem("displayName") || "Me",
      text,
      time: "Just now",
      isMe: true,
    };
    setMessages((prev) => [...prev, optimistic]);
    setConversations((prev) =>
      prev.map((c) =>
        c.id === selectedId ? { ...c, lastMessage: text, lastTime: "Just now" } : c
      )
    );
    const r = await fetch(`/api/messages/${selectedId}`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ text }),
    });
    const res = await r.json();
    if (res.success) {
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimistic.id),
        res.data,
      ]);
    }
  };

  const filtered = conversations.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const selected = conversations.find((c) => c.id === selectedId);

  const getAvatarColor = (name: string) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return avatarColors[hash % avatarColors.length];
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />
        <div className="flex flex-1 overflow-hidden">
          {showChat && (
            <button
              onClick={() => setShowChat(false)}
              className="lg:hidden fixed top-20 left-2 z-30 p-2 bg-card border rounded-full shadow"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <div
            className={`${
              showChat ? "hidden" : "flex"
            } lg:flex w-full lg:w-80 xl:w-96 flex-col border-r bg-card`}
          >
            <div className="p-4 border-b">
              <h1 className="text-xl font-bold mb-3">Messages</h1>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-lg bg-muted border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {loadingList ? (
                <div className="flex items-center justify-center h-32 text-muted-foreground">Loading...</div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                  <span>No messages yet</span>
                  <span className="text-xs mt-1">New conversations will appear here</span>
                </div>
              ) : (
                filtered.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => openConversation(conv.id)}
                    className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-accent/50 transition-colors ${
                      selectedId === conv.id ? "bg-accent" : ""
                    }`}
                  >
                    <div className="relative flex-shrink-0">
                      <div
                        className={`w-11 h-11 rounded-full text-white flex items-center justify-center font-bold text-lg ${getAvatarColor(conv.name)}`}
                      >
                        {conv.avatar}
                      </div>
                      {conv.online && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-card rounded-full" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm truncate">{conv.name}</span>
                        <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">{conv.lastTime}</span>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{conv.lastMessage}</p>
                    </div>
                    {conv.unread > 0 && (
                      <span className="flex-shrink-0 bg-primary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {conv.unread}
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
          <div
            className={`${
              !showChat ? "hidden" : "flex"
            } lg:flex flex-1 flex-col bg-background`}
          >
            {!selectedId ? (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg">Select a conversation to start chatting</p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 px-4 py-3 border-b bg-card">
                  <div
                    className={`w-10 h-10 rounded-full text-white flex items-center justify-center font-bold ${getAvatarColor(selected?.name || "")}`}
                  >
                    {selected?.avatar}
                  </div>
                  <div>
                    <p className="font-semibold">{selected?.name}</p>
                    <p className="text-xs text-muted-foreground">{selected?.online ? "Online" : "Offline"}</p>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {loadingChat ? (
                    <div className="flex items-center justify-center h-full text-muted-foreground">Loading messages...</div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.isMe ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                            msg.isMe
                              ? localStorage.getItem("role") === "teacher"
                                ? "bg-gray-900 text-white rounded-br-md"
                                : "bg-primary text-primary-foreground rounded-br-md"
                              : localStorage.getItem("role") === "teacher"
                              ? "bg-primary text-primary-foreground rounded-bl-md"
                              : "bg-gray-900 text-white rounded-bl-md"
                          }`}
                        >
                          {!msg.isMe && (
                            <p className="text-xs font-semibold text-primary mb-0.5">{msg.sender}</p>
                          )}
                          <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                          <div className={`flex items-center gap-1 mt-1 ${msg.isMe ? "justify-end" : ""}`}>
                            <span className="text-[10px] opacity-70">{msg.time}</span>
                            {msg.isMe && (
                              msg.id.startsWith("optimistic-") ? (
                                <Check className="w-3 h-3 opacity-50" />
                              ) : (
                                <CheckCheck className="w-3 h-3 text-blue-300" />
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>
                <div className="p-4 border-t bg-card">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                      className="flex-1 px-4 py-2.5 rounded-full bg-muted border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!input.trim()}
                      className="p-2.5 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 transition-colors"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
