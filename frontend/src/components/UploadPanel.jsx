import { useEffect, useRef, useState } from "react";

export default function UploadPanel({ file, onFile, onAnalyse, onReset, loading }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (f) => f && f.type.startsWith("image/") && onFile(f);

  return (
    <section className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-lg space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
            1 • Optical Specimen Ingest
          </h2>
        </div>
        <span className="px-2 py-0.5 rounded bg-surface-container font-mono text-[11px] text-on-surface-variant">
          224×224 RGB
        </span>
      </div>

      <div
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
        className={`relative rounded-lg border-2 border-dashed transition-all cursor-pointer overflow-hidden flex flex-col items-center justify-center min-h-[220px] p-4 text-center ${
          drag ? "border-primary bg-primary/10" : "border-outline-variant/40 bg-surface-container-low hover:border-primary/60"
        }`}
      >
        <div className="absolute top-2.5 left-2.5 w-4 h-4 border-t-2 border-l-2 border-primary pointer-events-none" />
        <div className="absolute top-2.5 right-2.5 w-4 h-4 border-t-2 border-r-2 border-primary pointer-events-none" />
        <div className="absolute bottom-2.5 left-2.5 w-4 h-4 border-b-2 border-l-2 border-primary pointer-events-none" />
        <div className="absolute bottom-2.5 right-2.5 w-4 h-4 border-b-2 border-r-2 border-primary pointer-events-none" />

        {preview ? (
          <img src={preview} alt="Selected leaf" className="max-h-60 w-auto rounded object-contain shadow-md" />
        ) : (
          <div className="space-y-2">
            <div className="w-12 h-12 mx-auto rounded-lg bg-surface-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[28px]">cloud_upload</span>
            </div>
            <p className="text-sm font-semibold text-on-surface">Drag &amp; drop a leaf specimen, or click to browse</p>
            <small className="block text-xs text-on-surface-variant font-mono">JPG / PNG / WEBP • Max 8 MB • Single leaf, clear focus</small>
          </div>
        )}

        <input ref={inputRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => pick(e.target.files[0])} />
      </div>

      <div className="flex items-center gap-2">
        <button
          disabled={!file || loading}
          onClick={onAnalyse}
          className="flex-1 py-2.5 px-4 rounded-lg bg-primary-container text-on-primary-container font-bold text-sm shadow-[0_0_16px_rgba(34,197,94,0.3)] hover:bg-primary disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">biotech</span>
          <span>{loading ? "Running Bio-Inference…" : "Analyse Leaf"}</span>
        </button>
        <button
          disabled={!file || loading}
          onClick={onReset}
          className="py-2.5 px-4 rounded-lg bg-surface-container-high hover:bg-surface-container text-on-surface font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          Clear
        </button>
      </div>
    </section>
  );
}
