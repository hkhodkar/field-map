import { LanguageSelect } from "./components/LanguageSelect";
import { useLang } from "./i18n/lang";

function App() {
  const { content } = useLang();

  return (
    <div className="shell">
      <header className="shell-header">
        <h1>{content.title}</h1>
        <LanguageSelect />
      </header>

      <aside className="shell-panel" aria-labelledby="panel-title">
        <h2 id="panel-title">{content.panelTitle}</h2>
        <p>{content.panelEmpty}</p>
      </aside>

      <main className="shell-map" aria-label={content.mapLabel} />
    </div>
  );
}

export default App;
