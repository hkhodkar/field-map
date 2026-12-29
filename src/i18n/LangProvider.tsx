import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { CONTENT, LangContext, type Lang } from "./lang";
import { readSavedLang, saveLang } from "./savedLang";

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readSavedLang);

  // Runs before the browser paints, so the page never shows in the wrong direction
  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = CONTENT[lang].dir;
  }, [lang]);

  useEffect(() => {
    saveLang(lang);
  }, [lang]);

  return <LangContext value={{ lang, setLang }}>{children}</LangContext>;
}
