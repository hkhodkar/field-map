import { CONTENT, useLang } from "../i18n/lang";

export function LanguageButton() {
  const { lang, setLang } = useLang();
  const otherLang = lang === "en" ? "ar" : "en";

  return (
    <button
      type="button"
      lang={otherLang}
      onClick={() => setLang(otherLang)}
      className="rounded-full border border-shallow/50 px-4 py-1.5 text-sm transition-colors hover:bg-lagoon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
    >
      {CONTENT[otherLang].name}
    </button>
  );
}
