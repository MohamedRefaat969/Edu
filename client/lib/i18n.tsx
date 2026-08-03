import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { t as translate, isRtl as checkRtl, type Language } from "@shared/translations";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, vars?: Record<string, string>) => string;
  isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem("language") as Language) || "english";
  });

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  }, []);

  const isRtl = checkRtl(language);

  useEffect(() => {
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
    document.documentElement.lang = language === "arabic" ? "ar" : language === "french" ? "fr" : "en";
  }, [isRtl, language]);

  const tFn = useCallback(
    (key: string, vars?: Record<string, string>) => translate(key, language, vars),
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: tFn, isRtl }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
