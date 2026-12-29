import type { ChangeEvent } from "react";
import { CONTENT, LANGS, isLang, useLang } from "../i18n/lang";

export function LanguageSelect() {
  const { lang, setLang, content } = useLang();

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const { value } = event.target;
    if (isLang(value)) setLang(value);
  };

  return (
    <label className="language-select">
      {content.selectLabel}
      <select value={lang} onChange={handleChange}>
        {LANGS.map((option) => (
          <option key={option} value={option} lang={option}>
            {CONTENT[option].name}
          </option>
        ))}
      </select>
    </label>
  );
}
