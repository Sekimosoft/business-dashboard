"use client";

import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { useLocale } from "@/lib/locale-context";

export function LanguageToggle() {
  const { locale, setLocale } = useLocale();

  const onToggle = (nextLocale: Locale) => {
    setLocale(nextLocale);
  };

  return (
    <div className="languageToggle" role="group" aria-label={locale === "ja" ? "言語の切り替え" : "language switch"}>
      <button
        type="button"
        className={locale === "en" ? "active" : ""}
        onClick={() => onToggle("en")}
      >
        {t(locale, "localeEnglish")}
      </button>
      <button
        type="button"
        className={locale === "ja" ? "active" : ""}
        onClick={() => onToggle("ja")}
      >
        {t(locale, "localeJapanese")}
      </button>
    </div>
  );
}
