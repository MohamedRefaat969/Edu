import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Languages, ArrowRightLeft, Copy, Check, Loader2 } from "lucide-react";
import type { ApiResponse, TranslateResponse } from "@shared/api";

const LANGUAGES = [
  { code: "auto", name: "Detect Language" },
  { code: "english", name: "English" },
  { code: "arabic", name: "Arabic" },
  { code: "french", name: "French" },
  { code: "spanish", name: "Spanish" },
  { code: "german", name: "German" },
  { code: "turkish", name: "Turkish" },
  { code: "russian", name: "Russian" },
  { code: "chinese", name: "Chinese" },
  { code: "japanese", name: "Japanese" },
  { code: "korean", name: "Korean" },
  { code: "italian", name: "Italian" },
  { code: "portuguese", name: "Portuguese" },
  { code: "hindi", name: "Hindi" },
];

export default function TranslatePage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("arabic");
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setTranslatedText("");

    try {
      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText, sourceLang, targetLang }),
      });
      const json: ApiResponse<TranslateResponse> = await res.json();
      if (json.success && json.data) {
        setTranslatedText(json.data.translatedText);
      } else {
        setTranslatedText(`Error: ${json.error || "Translation failed"}`);
      }
    } catch {
      setTranslatedText("Connection error. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  const swapLanguages = () => {
    if (sourceLang === "auto") return;
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputText(translatedText);
    setTranslatedText("");
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 p-4 lg:p-6 max-w-4xl mx-auto w-full">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <Languages className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">AI Translator</h1>
              <p className="text-sm text-muted-foreground">Translate text between any languages</p>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-6 flex-wrap">
            <select
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="bg-card border border-border rounded-xl px-4 py-2.5 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.name}</option>
              ))}
            </select>
            <button
              onClick={swapLanguages}
              disabled={sourceLang === "auto"}
              className="p-2.5 rounded-xl bg-card border border-border hover:bg-card/80 transition-colors disabled:opacity-30"
            >
              <ArrowRightLeft className="w-4 h-4 text-foreground" />
            </button>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="bg-card border border-border rounded-xl px-4 py-2.5 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {LANGUAGES.filter((l) => l.code !== "auto").map((l) => (
                <option key={l.code} value={l.code}>{l.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Source Text</label>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Enter text to translate..."
                rows={8}
                className="w-full bg-card border border-border rounded-2xl p-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Translation</label>
              <div className="relative">
                <textarea
                  value={translatedText}
                  readOnly
                  placeholder="Translation will appear here..."
                  rows={8}
                  className="w-full bg-card border border-border rounded-2xl p-4 text-foreground placeholder:text-muted-foreground resize-none"
                />
                {loading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-card/50 rounded-2xl">
                    <Loader2 className="w-6 h-6 text-primary animate-spin" />
                  </div>
                )}
                {translatedText && !loading && (
                  <button
                    onClick={handleCopy}
                    className="absolute bottom-3 right-3 p-2 rounded-lg bg-primary/20 hover:bg-primary/30 transition-colors"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-primary" />}
                  </button>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={handleTranslate}
            disabled={loading || !inputText.trim()}
            className="w-full py-3 rounded-2xl bg-primary text-white font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Translating...</>
            ) : (
              <><Languages className="w-4 h-4" /> Translate</>
            )}
          </button>
        </main>
      </div>
    </div>
  );
}
