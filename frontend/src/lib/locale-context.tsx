"use client";

import type { ReactNode } from "react";
import { createContext, useContext, useMemo, useEffect, useState } from "react";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (next: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(()=>{
    const lang=new URLSearchParams(location.search).get("lang");
    if(isLocale(lang ?? "")) setLocale(lang as Locale);
  }, []);
  const value = useMemo(() => ({ locale, setLocale(next:Locale){setLocale(next);const url=new URL(window.location.href); url.searchParams.set("lang",next); window.history.replaceState(window.history.state,"",url);} }), [locale]);

  useEffect(()=>{document.documentElement.lang=locale},[locale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used within LocaleProvider");
  }
  return context;
}

export function safeLocale(value: string): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
