import { useEffect, useState, type ReactNode } from "react";
import { CONTENT, LangContext, type Lang } from "./lang";

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ar");

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = CONTENT[lang].dir;
  }, [lang]);

  return <LangContext value={{ lang, setLang }}>{children}</LangContext>;
}
