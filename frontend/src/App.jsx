import { useEffect, useState } from "react";
import { getHealth, predictLeaf } from "./api";
import CropSelector from "./CropSelector";
import UploadPanel from "./components/UploadPanel.jsx";
import ResultPanel from "./components/ResultPanel.jsx";
import HistoryPanel from "./components/HistoryPanel.jsx";

const navItems = [
  { id: "overview", icon: "dashboard", label: "Overview & Landing" },
  { id: "diagnose", icon: "filter_center_focus", label: "Analyze Leaf", tag: "CORE" },
  { id: "history", icon: "inventory_2", label: "Detection History" },
  { id: "library", icon: "menu_book", label: "Disease Library", badge: "14 Crops" },
  { id: "about", icon: "science", label: "About LeafGuard" },
  { id: "settings", icon: "tune", label: "Settings" },
];

export default function App() {
  const [tab, setTab] = useState("diagnose");
  const [health, setHealth] = useState(null);
  const [file, setFile] = useState(null);
  const [selectedCrop, setSelectedCrop] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getHealth().then(setHealth).catch(() => setHealth({ offline: true }));
  }, []);

  const analyse = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      setResult(await predictLeaf(file, selectedCrop));
    } catch (e) {
      setError(e.response?.data?.detail || e.response?.data?.error || "Could not reach the backend.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setSelectedCrop("");
    setResult(null);
    setError("");
  };

  const online = health && !health.offline && health.model_loaded;

  return (
    <div className="min-h-screen bg-surface text-on-surface flex">
      {/* Stitch Fixed Left Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-72 bg-surface-container-lowest border-r border-outline-variant/30 z-50 hidden lg:flex flex-col justify-between overflow-y-auto">
        <div className="flex flex-col">
          <div className="p-4 border-b border-outline-variant/20 space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/40 flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[22px]">eco</span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-lg font-bold tracking-tight text-on-surface">LeafGuard</span>
                  <span className="font-mono text-xs font-bold text-primary">AI 2.0</span>
                </div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant/80">Bio-Inference System</span>
              </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-outline-variant/10">
              <span className="px-2 py-0.5 rounded bg-surface-container-high border border-outline-variant/40 font-mono text-[11px] text-secondary">v2.4-MobileNetV2</span>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-surface-container-low">
                <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${online ? "bg-primary" : "bg-error"}`} />
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${online ? "bg-primary" : "bg-error"}`} />
                </span>
                <span className="font-mono text-[11px] text-on-surface-variant">{online ? "TF Online" : "Offline"}</span>
              </div>
            </div>
          </div>

          <nav className="p-2 space-y-1">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    active
                      ? "bg-surface-container-high text-primary border-l-2 border-primary font-semibold"
                      : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                  {item.tag && <span className="px-1.5 py-0.5 rounded bg-primary/20 text-primary font-mono text-[10px] font-bold">{item.tag}</span>}
                  {item.badge && <span className="px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-mono text-[10px]">{item.badge}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 space-y-2 border-t border-outline-variant/20 bg-surface-container-lowest">
          <div className="p-3 rounded-lg bg-surface-container-low border border-outline-variant/30 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Edge Telemetry</span>
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            </div>
            <div className="grid grid-cols-2 gap-1 font-mono text-[11px]">
              <span className="text-on-surface-variant">Model:</span><span className="text-right text-on-surface">MNV2-Agri</span>
              <span className="text-on-surface-variant">Classes:</span><span className="text-right text-primary font-bold">{health?.classes ?? 38}</span>
              <span className="text-on-surface-variant">OOD Thresh:</span><span className="text-right text-secondary">-2.28</span>
              <span className="text-on-surface-variant">Status:</span><span className="text-right text-primary">{online ? "Calibrated" : "Checking"}</span>
            </div>
          </div>
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg bg-surface-container-low/60">
            <div className="w-8 h-8 rounded-full bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-primary shrink-0">
              <span className="material-symbols-outlined text-[18px]">biotech</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-on-surface truncate">Dr. Elena Vance</div>
              <div className="font-mono text-[10px] text-on-surface-variant truncate">Sector 4B • Senior Lead</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-72 flex-1 flex flex-col min-h-screen w-full">
        <header className="sticky top-0 h-16 bg-surface/85 backdrop-blur-xl border-b border-outline-variant/20 z-40 flex items-center justify-between px-6">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-on-surface-variant">LEAFGUARD</span>
            <span className="text-outline">/</span>
            <span className="text-primary font-bold uppercase">{navItems.find((n) => n.id === tab)?.label}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-surface-container-low border border-outline-variant/30 font-mono text-xs">
              <span className={`w-2 h-2 rounded-full ${online ? "bg-primary animate-pulse" : "bg-error"}`} />
              <span className="text-on-surface-variant">SYNC:</span>
              <span className="text-primary font-semibold">{online ? "ACTIVE (Sector 4B)" : "OFFLINE"}</span>
            </div>
            <button
              onClick={() => setTab("diagnose")}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary-container text-on-primary-container text-xs font-bold shadow-[0_0_16px_rgba(34,197,94,0.35)] hover:bg-primary transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
              <span>Quick Upload &amp; Scan</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
          {tab === "overview" && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center p-6 rounded-2xl bg-surface-container-low border border-outline-variant/30">
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/30 font-mono text-[11px] text-primary">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                    AGRITECH NEURAL INTELLIGENCE v2.0 • EDGE_ONLINE
                  </div>
                  <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-on-surface">
                    See Beyond <span className="text-primary">the Leaf.</span>
                  </h1>
                  <p className="text-sm sm:text-base text-on-surface-variant max-w-xl leading-relaxed">
                    AI-powered plant disease detection, Grad-CAM visual explainability, and Monte Carlo Dropout uncertainty screening engineered for computational agronomy.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      onClick={() => setTab("diagnose")}
                      className="px-5 py-2.5 rounded-lg bg-primary-container text-on-primary-container font-bold text-sm shadow-[0_0_16px_rgba(34,197,94,0.3)] hover:bg-primary transition-all flex items-center gap-1.5"
                    >
                      <span>Analyze a Leaf</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </button>
                    <button
                      onClick={() => setTab("about")}
                      className="px-5 py-2.5 rounded-lg bg-surface-container-high hover:bg-surface-container text-on-surface font-semibold text-sm transition-all"
                    >
                      Explore Technology
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 p-5 rounded-xl bg-surface-container-lowest border border-outline-variant/40 space-y-4">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-primary">OPTICAL TELEMETRY HUD</span>
                    <span className="text-secondary">38 TAXA READY</span>
                  </div>
                  <div className="h-44 rounded-lg bg-surface-container-low border border-primary/30 flex flex-col items-center justify-center relative">
                    <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-primary" />
                    <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-primary" />
                    <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-primary" />
                    <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-primary" />
                    <span className="material-symbols-outlined text-[48px] text-primary">psychiatry</span>
                    <span className="font-mono text-[11px] text-on-surface-variant mt-2">224×224×3 TENSOR PIPELINE</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 font-mono text-xs text-center">
                    <div className="p-2 rounded bg-surface-container-low"><div className="text-[10px] text-on-surface-variant">BACKBONE</div><div className="text-on-surface font-bold">MobileNetV2</div></div>
                    <div className="p-2 rounded bg-surface-container-low"><div className="text-[10px] text-on-surface-variant">SALIENCY</div><div className="text-secondary font-bold">Grad-CAM</div></div>
                    <div className="p-2 rounded bg-surface-container-low"><div className="text-[10px] text-on-surface-variant">SAFETY</div><div className="text-primary font-bold">OOD Energy</div></div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  ["14 Crops", "Supported Plant Taxa", "Apple, Tomato, Peach, Potato & more"],
                  ["38 Classes", "Pathogen & Healthy Labels", "PlantVillage calibrated benchmark"],
                  ["MC-Dropout", "Epistemic Uncertainty", "Stochastic forward pass variance"],
                  ["Dual Guard", "OOD + Confidence Gate", "Rejects blurry or unknown inputs"],
                ].map(([title, sub, desc]) => (
                  <div key={title} className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30">
                    <div className="font-display text-2xl font-bold text-primary">{title}</div>
                    <div className="text-xs font-semibold text-on-surface mt-1">{sub}</div>
                    <div className="text-[11px] text-on-surface-variant mt-0.5">{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "diagnose" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <span className="font-mono text-[11px] text-primary uppercase tracking-wider">Core Module • Single Specimen</span>
                  <h1 className="font-display text-2xl font-bold text-on-surface">Analyze Leaf Specimen</h1>
                </div>
                <div className="px-3 py-1 rounded-lg bg-surface-container-low border border-outline-variant/30 font-mono text-xs text-on-surface-variant">
                  Arch: <span className="text-primary font-semibold">MobileNetV2-GAP</span> • 38 Classes
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-4">
                  <CropSelector value={selectedCrop} onChange={setSelectedCrop} />
                  <UploadPanel file={file} onFile={setFile} onAnalyse={analyse} onReset={reset} loading={loading} />
                </div>

                <div className="lg:col-span-7">
                  {error && (
                    <div className="p-4 rounded-xl bg-error-container/30 border border-error text-sm text-on-error-container font-mono">
                      {error}
                    </div>
                  )}
                  {loading && (
                    <div className="p-10 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-center space-y-3">
                      <span className="material-symbols-outlined text-[40px] text-primary animate-spin">progress_activity</span>
                      <p className="font-display font-semibold text-on-surface">Running MobileNetV2, MC-Dropout &amp; Grad-CAM…</p>
                      <p className="font-mono text-xs text-on-surface-variant">Evaluating calibrated confidence, entropy, and OOD logit energy</p>
                    </div>
                  )}
                  {!loading && !result && !error && (
                    <div className="p-10 rounded-xl bg-surface-container-lowest border border-outline-variant/30 border-dashed text-center space-y-3">
                      <span className="material-symbols-outlined text-[44px] text-primary/70">filter_center_focus</span>
                      <div className="font-mono text-xs text-secondary uppercase tracking-wider">Awaiting Specimen</div>
                      <h2 className="font-display text-xl font-bold text-on-surface">Diagnostic Telemetry Ready</h2>
                      <p className="text-sm text-on-surface-variant max-w-md mx-auto">
                        Select a target crop (or leave on Automatic), upload a clear leaf image, and click <strong>Analyse Leaf</strong> to view Grad-CAM saliency and uncertainty metrics.
                      </p>
                    </div>
                  )}
                  {result && <ResultPanel result={result} />}
                </div>
              </div>
            </div>
          )}

          {tab === "history" && (
            <div className="space-y-4">
              <div>
                <span className="font-mono text-[11px] text-primary uppercase tracking-wider">Field Archive • Sector 4B</span>
                <h1 className="font-display text-2xl font-bold text-on-surface">Agricultural Detection Archive</h1>
              </div>
              <HistoryPanel />
            </div>
          )}

          {tab === "library" && (
            <div className="p-6 rounded-xl bg-surface-container-low border border-outline-variant/30 space-y-4">
              <h1 className="font-display text-2xl font-bold text-on-surface">Supported Crops &amp; Disease Library</h1>
              <p className="text-sm text-on-surface-variant">Trained across 14 crop species and 38 disease/healthy conditions: Apple, Blueberry, Cherry, Corn (Maize), Grape, Orange, Peach, Bell Pepper, Potato, Raspberry, Soybean, Squash, Strawberry, and Tomato.</p>
              <button onClick={() => setTab("diagnose")} className="px-4 py-2 rounded-lg bg-primary-container text-on-primary-container font-bold text-sm">Launch Diagnostic Suite</button>
            </div>
          )}

          {tab === "about" && (
            <div className="p-6 rounded-xl bg-surface-container-low border border-outline-variant/30 space-y-3">
              <h1 className="font-display text-2xl font-bold text-on-surface">About LeafGuard AI 2.0</h1>
              <p className="text-sm text-on-surface-variant leading-relaxed">Combines MobileNetV2 transfer learning, Grad-CAM visual saliency heatmaps, temperature-scaled confidence calibration, Monte Carlo Dropout epistemic uncertainty, and free-energy Out-of-Distribution (OOD) detection.</p>
            </div>
          )}

          {tab === "settings" && (
            <div className="p-6 rounded-xl bg-surface-container-low border border-outline-variant/30 space-y-2 font-mono text-xs">
              <h1 className="font-display text-xl font-bold text-on-surface mb-3">System Diagnostics</h1>
              <div>API Status: <span className="text-primary">{online ? "ONLINE" : "OFFLINE"}</span></div>
              <div>Model Loaded: <span className="text-primary">{health?.model_loaded ? "True" : "False"}</span></div>
              <div>Output Classes: <span className="text-secondary">{health?.classes ?? "—"}</span></div>
            </div>
          )}
        </main>

        <footer className="border-t border-outline-variant/20 px-6 py-4 flex flex-wrap justify-between gap-2 font-mono text-[11px] text-on-surface-variant">
          <span>LEAFGUARD AI 2.0 • BIO-INFERENCE SYSTEM</span>
          <span>DEEP LEARNING AAT PROJECT • ADVISORY TOOL, NOT A SUBSTITUTE FOR EXPERT DIAGNOSIS</span>
        </footer>
      </div>
    </div>
  );
}
