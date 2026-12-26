import { StrictMode, createContext, useContext, useEffect, useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { createRoot } from "react-dom/client";
import {
  createRootRoute, createRoute, createRouter, Link, Outlet, RouterProvider, useRouterState,
} from "@tanstack/react-router";
import { QueryClient, QueryClientProvider, useMutation, useQuery } from "@tanstack/react-query";
import {
  ArrowLeft, BookOpen, Check, ChevronLeft, ChevronRight, CircleHelp, FileText,
  Layers3, Link2, Moon, PenLine, Printer, RefreshCw, Settings2, Sparkles, Sun, Type,
} from "lucide-react";
import {
  DEFAULT_FONT, DEFAULT_PRACTICE_TEXT, PAPER_SIZES,
  type FontDefinition, type PaperSize, type PracticeText, type SheetSettings,
} from "@tracewell/core";
import { getJson } from "./api";
import { PracticeSheet, useSheetLayout } from "./sheet";
import "./styles.css";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: Infinity, retry: 1, refetchOnWindowFocus: false } },
});

function BrandMark() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="brand-mark">
      <rect width="40" height="40" rx="12" fill="#a94f2b" />
      <path d="M11 28.5c4.1-1.1 6.4-4 8.6-8.1l5.9-10.6 5 3-6.1 10.1c-2.3 3.9-5.9 6.6-10.3 7.5" fill="none" stroke="#f8e7d3" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m19.5 20.2 5.1 3M10.5 32h15" stroke="#f8e7d3" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

function Sidebar() {
  return (
    <aside className="sidebar">
      <Link to="/" className="brand" aria-label="Tracewell home">
        <BrandMark />
        <span><strong>Tracewell</strong><small>Handwriting studio</small></span>
      </Link>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="side-nav" aria-label="Workspace">
        <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "nav-active" }}>
          <PenLine size={19} strokeWidth={1.8} /> <span>Sheet builder</span>
        </Link>
        <Link to="/guide" activeProps={{ className: "nav-active" }}>
          <BookOpen size={19} strokeWidth={1.8} /> <span>Studio guide</span>
        </Link>
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-art" aria-hidden="true">
          <svg viewBox="0 0 150 76">
            <g transform="translate(48 5) rotate(-12 26 32)">
              <rect x="0" y="0" width="51" height="64" rx="4" fill="#d6b493" stroke="#a77c59" />
              <path d="M9 18h32M9 27h32M9 36h32M9 45h32" stroke="#b88f6a" strokeWidth="1.4" />
            </g>
            <g transform="translate(63 12) rotate(11 26 30)">
              <rect x="0" y="0" width="51" height="59" rx="4" fill="#f4e4cf" stroke="#a77c59" />
              <path d="M9 17h31M9 26h31M9 35h31M9 44h31" stroke="#cfb495" strokeWidth="1.4" />
              <path d="M10 15c4-9 6-8 5-1 4-7 5-4 5-2 3-5 5-4 7-2" fill="none" stroke="#a95530" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </svg>
        </div>
        <strong>Made for the page</strong>
        <p>Thoughtful tools for handwriting practice.</p>
      </div>
    </aside>
  );
}

const initialSettings: SheetSettings = {
  size: "A4", font: DEFAULT_FONT, text: DEFAULT_PRACTICE_TEXT,
  fontSize: 8, traceOpacity: 42, guideLines: true, alternateLines: false,
};
const SettingsContext = createContext<{
  settings: SheetSettings;
  setSettings: Dispatch<SetStateAction<SheetSettings>>;
} | null>(null);

function Shell() {
  const [settings, setSettings] = useState(initialSettings);
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    localStorage.getItem("tracewell-theme") === "dark" ? "dark" : "light"
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("tracewell-theme", theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#1b1714" : "#f3ece4");
  }, [theme]);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const guide = pathname.replace(/\/$/, "") === `${import.meta.env.BASE_URL}guide`;
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumbs"><Layers3 size={17} /><span>Workspace</span><ChevronRight size={15} /><strong>{guide ? "Studio guide" : "Sheet builder"}</strong></div>
          <div className="topbar-actions">
          <button className="theme-button" aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          {!guide && <button className="print-button" onClick={() => { void document.fonts.ready.then(() => window.print()); }}><Printer size={17} /> Print sheet</button>}
          </div>
        </header>
        <SettingsContext.Provider value={{ settings, setSettings }}>
          <main><Outlet /></main>
        </SettingsContext.Provider>
      </div>
    </div>
  );
}

function StepTitle({ number, children }: { number: string; children: React.ReactNode }) {
  return <div className="step-title"><span className="step-number">{number}</span><h3>{children}</h3></div>;
}

function useGoogleFont(font: FontDefinition) {
  const [state, setState] = useState<{ family: string; status: "loading" | "ready" | "error"; version: number }>({
    family: font.family, status: "loading", version: 0,
  });
  useEffect(() => {
    let active = true;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = font.cssUrl;
    setState((previous) => ({ family: font.family, status: "loading", version: previous.version }));
    link.onload = () => {
      void document.fonts.load(`16px ${JSON.stringify(font.family)}`).then((faces) => {
        if (active) setState((previous) => ({
          family: font.family, status: faces.length ? "ready" : "error", version: previous.version + 1,
        }));
      }).catch(() => {
        if (active) setState((previous) => ({ ...previous, status: "error" }));
      });
    };
    link.onerror = () => {
      if (active) setState((previous) => ({ ...previous, status: "error" }));
    };
    document.head.appendChild(link);
    return () => { active = false; link.remove(); };
  }, [font.cssUrl, font.family]);
  return { status: state.family === font.family ? state.status : "loading", version: state.version };
}

function Builder() {
  const { settings, setSettings } = useContext(SettingsContext)!;
  const [fontInput, setFontInput] = useState(settings.font.sourceUrl);
  const [fontError, setFontError] = useState("");
  const [requestedVariant, setRequestedVariant] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const fontState = useGoogleFont(settings.font);
  const layout = useSheetLayout(settings, fontState.version);
  const currentPage = Math.min(page, layout.pages.length - 1);
  const passage = useQuery({
    queryKey: ["practice-text", requestedVariant],
    queryFn: () => getJson<PracticeText>(`/api/practice-text?variant=${requestedVariant ?? 0}`),
    enabled: requestedVariant !== null,
  });
  useEffect(() => {
    if (passage.data) {
      setSettings((previous) => ({ ...previous, text: passage.data.text }));
      setPage(0);
    }
  }, [passage.data, setSettings]);
  const fontMutation = useMutation({
    mutationFn: (url: string) => getJson<FontDefinition>(`/api/font?url=${encodeURIComponent(url)}`),
    onSuccess: (font) => {
      setSettings((previous) => ({ ...previous, font }));
      setFontInput(font.sourceUrl);
      setFontError("");
      setPage(0);
    },
    onError: (error) => setFontError(error.message),
  });
  function applyFont(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFontError("");
    fontMutation.mutate(fontInput);
  }
  function update<K extends keyof SheetSettings>(key: K, value: SheetSettings[K]) {
    setSettings((previous) => ({ ...previous, [key]: value }));
    setPage(0);
  }
  return (
    <>
      <style media="print">{`@page { size: ${settings.size} portrait; margin: 0; }
        .print-page { width: ${layout.width}mm; height: ${layout.height}mm; }
        .print-page .practice-sheet { width: 100%; height: 100%; }`}</style>
      <div className="builder-content">
        <section className="intro">
          <div className="eyebrow"><span className="eyebrow-line" /> PRACTICE WORKSPACE</div>
          <h1>Tracing studio</h1>
          <p>Turn a Google Font into a printable handwriting practice sheet.</p>
        </section>
        <div className="workspace-grid">
          <section className="settings-card" aria-label="Sheet settings">
            <div className="card-heading">
              <div className="heading-icon"><Settings2 size={20} /></div>
              <div><h2>Sheet settings</h2><p>Customize your practice page.</p></div>
            </div>
            <div className="setting-section">
              <StepTitle number="01">Font source</StepTitle>
              <p className="field-hint">Paste a Google Fonts link to use its typeface.</p>
              <form className="font-form" onSubmit={applyFont}>
                <label className="sr-only" htmlFor="font-url">Google Fonts URL</label>
                <div className="url-field"><Link2 size={16} /><input id="font-url" type="url" required value={fontInput} onChange={(event) => setFontInput(event.target.value)} placeholder="https://fonts.google.com/specimen/…" /></div>
                <button className="apply-button" disabled={fontMutation.isPending} type="submit">{fontMutation.isPending ? "…" : "Apply"}</button>
              </form>
              {fontError && <p className="error" role="alert">{fontError}</p>}
              <div className="font-status">
                <Type size={15} /><strong>{settings.font.family}</strong>
                <span className="status-divider" />
                <span>{fontState.status === "ready" ? "Loaded" : fontState.status === "loading" ? "Loading…" : "Fallback font"}</span>
                {fontState.status === "ready" && <Check size={14} className="status-check" />}
              </div>
              {fontState.status === "error" && <p className="error" role="status">Google Fonts could not load. Check your connection before printing.</p>}
            </div>
            <div className="setting-section">
              <StepTitle number="02">Paper size</StepTitle>
              <div className="paper-options" role="group" aria-label="Paper size">
                {(Object.keys(PAPER_SIZES) as PaperSize[]).map((size) => (
                  <button key={size} className={settings.size === size ? "paper-option selected" : "paper-option"} aria-pressed={settings.size === size} onClick={() => update("size", size)}>
                    <span className={`paper-icon paper-${size.toLowerCase()}`} />
                    <strong>{size}</strong><small>{PAPER_SIZES[size].width} × {PAPER_SIZES[size].height}</small>
                  </button>
                ))}
              </div>
            </div>
            <div className="setting-section">
              <div className="section-heading-row">
                <StepTitle number="03">Practice text</StepTitle>
                <button className="generate-button" disabled={passage.isFetching} onClick={() => setRequestedVariant(((requestedVariant ?? 0) + 1) % 5)}><Sparkles size={14} /> Generate</button>
              </div>
              <p className="field-hint">Generated passages include every letter.</p>
              <label className="sr-only" htmlFor="practice-text">Practice text</label>
              <textarea id="practice-text" maxLength={600} value={settings.text} onChange={(event) => update("text", event.target.value)} />
              <div className="character-count">{settings.text.length}/600 characters</div>
              {passage.isError && <p className="error" role="alert">Could not load a practice passage. Try generating again.</p>}
            </div>
            <div className="setting-section last-section">
              <StepTitle number="04">Tracing options</StepTitle>
              <div className="range-label"><label htmlFor="font-size">Letter size</label><span>{settings.fontSize} mm</span></div>
              <input id="font-size" type="range" min="2.5" max="14" step="0.5" value={settings.fontSize} onChange={(event) => update("fontSize", Number(event.target.value))} />
              <div className="range-label"><label htmlFor="opacity">Trace darkness</label><span>{settings.traceOpacity}%</span></div>
              <input id="opacity" type="range" min="15" max="75" step="1" value={settings.traceOpacity} onChange={(event) => update("traceOpacity", Number(event.target.value))} />
              <label className="toggle-row"><span>Show guide lines</span><input type="checkbox" checked={settings.guideLines} onChange={(event) => update("guideLines", event.target.checked)} /><span className="toggle-track" /></label>
              <label className="toggle-row"><span>Leave every other line blank</span><input type="checkbox" checked={settings.alternateLines} onChange={(event) => update("alternateLines", event.target.checked)} /><span className="toggle-track" /></label>
            </div>
          </section>
          <section className="preview-card" aria-label="Sheet preview">
            <div className="preview-heading">
              <div className="preview-title"><div className="heading-icon"><FileText size={20} /></div><div><h2>Sheet preview</h2><p>Updates as you make changes.</p></div></div>
              <span className="live-badge"><span /> Live</span>
            </div>
            <div className="preview-stage">
              <div className="paper-wrap"><PracticeSheet settings={settings} layout={layout} page={currentPage} /></div>
            </div>
            <div className="preview-footer">
              <div><FileText size={15} /> <strong>{settings.size}</strong><span className="footer-dot">·</span>{PAPER_SIZES[settings.size].width} × {PAPER_SIZES[settings.size].height} mm</div>
              <div className="pagination">
                <button aria-label="Previous page" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={16} /></button>
                <span>{currentPage + 1} / {layout.pages.length}</span>
                <button aria-label="Next page" disabled={currentPage >= layout.pages.length - 1} onClick={() => setPage(currentPage + 1)}><ChevronRight size={16} /></button>
              </div>
            </div>
          </section>
        </div>
      </div>
      <div className="print-pages" aria-hidden="true">
        {layout.pages.map((_, index) => <div className="print-page" key={index}><PracticeSheet settings={settings} layout={layout} page={index} /></div>)}
      </div>
    </>
  );
}

function Guide() {
  return (
    <section className="guide-content">
      <div className="eyebrow"><span className="eyebrow-line" /> STUDIO GUIDE</div>
      <h1>Using Tracewell</h1>
      <p className="guide-lead">Create a page of handwriting practice in a few steps.</p>
      <div className="guide-list">
        {[
          ["Choose a font", "Copy a link from a Google Fonts specimen page or its CSS import URL, paste it into Font source, and select Apply."],
          ["Set up your page", "Choose A4, A5, or A6. Adjust letter size and trace darkness, and switch the guide lines on or off."],
          ["Choose practice text", "Generate a natural-language passage that includes all 26 letters, or enter your own text. Text repeats to fill the page."],
          ["Print your sheet", "Select Print sheet. Choose the matching paper size and use 100% scale with browser headers and footers disabled."],
        ].map(([title, description], index) => <article key={title}><StepTitle number={`0${index + 1}`}>{title}</StepTitle><p>{description}</p></article>)}
      </div>
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to sheet builder</Link>
    </section>
  );
}

const rootRoute = createRootRoute({ component: Shell });
const builderRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: Builder });
const guideRoute = createRoute({ getParentRoute: () => rootRoute, path: "/guide", component: Guide });
const router = createRouter({
  routeTree: rootRoute.addChildren([builderRoute, guideRoute]),
  basepath: import.meta.env.BASE_URL.replace(/\/$/, "") || "/",
});

declare module "@tanstack/react-router" {
  interface Register { router: typeof router }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode><QueryClientProvider client={queryClient}><RouterProvider router={router} /></QueryClientProvider></StrictMode>,
);
