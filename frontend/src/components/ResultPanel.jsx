import { useState } from "react";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fileUrl } from "../api";

const pct = (v) => `${(v * 100).toFixed(1)}%`;

export default function ResultPanel({ result }) {
  const { prediction, status, reliability, uncertainty: u, image_quality: q, recommendation: rec } = result;
  const accepted = status === "accepted";
  const isOod = status === "rejected_ood";
  const [viewMode, setViewMode] = useState("split");
  const [showGrid, setShowGrid] = useState(true);

  const chart = result.top3.map((t) => ({
    name: t.display_name,
    value: +(t.probability * 100).toFixed(1),
  }));

  const confOk = prediction.confidence >= u.thresholds.confidence;
  const entOk = u.normalized_entropy <= u.thresholds.entropy;
  const oodOk = u.energy <= u.thresholds.energy;

  return (
    <div className="space-y-4">
      <section className={`relative overflow-hidden rounded-xl p-5 shadow-xl border bg-surface-container-low ${accepted ? "border-primary/40" : "border-error/50"}`}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded bg-secondary/20 text-secondary font-mono text-[11px] font-bold uppercase">
                {isOod ? "Species: Unknown / Non-Crop" : `Identified Crop: ${prediction.crop_name}`}
              </span>
              <span className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold flex items-center gap-1.5 ${accepted ? "bg-primary/20 text-primary" : "bg-error-container text-on-error-container"}`}>
                <span className={`w-1.5 h-1.5 rounded-full animate-ping ${accepted ? "bg-primary" : "bg-error"}`} />
                {accepted ? "ACCEPTED" : isOod ? "UNRECOGNIZED LEAF" : "LOW CONFIDENCE"}
              </span>
              <span className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold ${reliability === "High" ? "bg-primary/15 text-primary" : reliability === "Moderate" ? "bg-secondary/15 text-secondary" : "bg-error/15 text-error"}`}>
                {reliability} Reliability
              </span>
              {accepted && prediction.severity !== "None" && prediction.severity !== "Unknown" && (
                <span className="px-2 py-0.5 rounded bg-tertiary-container/20 text-tertiary font-mono text-[11px] font-bold">
                  {prediction.severity} Severity
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl font-bold text-on-surface pt-1">
              {isOod ? "Unknown Leaf (Outside 14 Trained Crops)" : prediction.display_name}
            </h2>
            <p className="text-sm text-on-surface-variant">
              {isOod
                ? `Nearest visual match in trained dataset: ${prediction.display_name} (withheld — specimen falls outside trained crop domain).`
                : result.message}
            </p>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${accepted ? "bg-primary/15 text-primary" : "bg-error-container/30 text-error"}`}>
            <span className="material-symbols-outlined text-[28px]">{accepted ? "verified" : "warning"}</span>
          </div>
        </div>

        {(q.is_blurry || q.is_dark) && (
          <div className="mt-3 px-3 py-2 rounded-lg bg-error-container/25 border border-error/40 flex items-center gap-2 text-xs font-mono text-tertiary">
            <span className="material-symbols-outlined text-[16px]">warning</span>
            <span>Image quality warning: {q.is_blurry ? "blurry " : ""}{q.is_dark ? "low-light " : ""}— retake a sharper photo for higher accuracy.</span>
          </div>
        )}
      </section>

      <section className="rounded-xl bg-surface-container-lowest border border-outline-variant/30 p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-primary">Explainability • Grad-CAM Telemetry HUD</span>
          </div>
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-surface-container">
            {[["split", "Side-by-Side"], ["original", "Original"], ["heatmap", "Grad-CAM"]].map(([mode, label]) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-all ${viewMode === mode ? "bg-primary text-on-primary font-bold" : "text-on-surface-variant hover:text-on-surface"}`}
              >
                {label}
              </button>
            ))}
            <button
              onClick={() => setShowGrid((g) => !g)}
              className={`px-2 py-1 rounded text-xs font-mono ml-1 ${showGrid ? "text-secondary bg-surface-container-high" : "text-on-surface-variant"}`}
            >
              Mesh
            </button>
          </div>
        </div>

        <div className={`grid gap-3 ${viewMode === "split" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
          {(viewMode === "split" || viewMode === "original") && (
            <figure className="relative rounded-lg overflow-hidden bg-surface-container-low border border-outline-variant/30">
              <img src={fileUrl(result.images.original_url)} alt="Original leaf" className="w-full h-60 object-contain mx-auto" />
              {showGrid && <div className="absolute inset-0 pointer-events-none opacity-25" style={{ backgroundImage: "linear-gradient(to right, #4be277 1px, transparent 1px), linear-gradient(to bottom, #4be277 1px, transparent 1px)", backgroundSize: "32px 32px" }} />}
              <figcaption className="px-3 py-1.5 bg-surface-container-lowest/90 font-mono text-[11px] text-on-surface-variant flex justify-between">
                <span>ORIGINAL SPECIMEN</span><span className="text-primary">RGB INPUT</span>
              </figcaption>
            </figure>
          )}
          {(viewMode === "split" || viewMode === "heatmap") && (
            <figure className="relative rounded-lg overflow-hidden bg-surface-container-low border border-outline-variant/30">
              <img src={fileUrl(result.images.heatmap_url)} alt="Grad-CAM heatmap" className="w-full h-60 object-contain mx-auto" />
              {showGrid && <div className="absolute inset-0 pointer-events-none opacity-25" style={{ backgroundImage: "linear-gradient(to right, #44e2cd 1px, transparent 1px), linear-gradient(to bottom, #44e2cd 1px, transparent 1px)", backgroundSize: "32px 32px" }} />}
              <figcaption className="px-3 py-1.5 bg-surface-container-lowest/90 font-mono text-[11px] text-on-surface-variant flex justify-between">
                <span>WHERE THE MODEL LOOKED</span><span className="text-secondary">CONV SALIENCY</span>
              </figcaption>
            </figure>
          )}
        </div>
        <p className="text-xs text-on-surface-variant">Warm (<span className="text-tertiary font-semibold">red/yellow</span>) regions contributed most strongly to the convolutional feature activation.</p>
      </section>

      <section className="rounded-xl bg-surface-container-lowest border border-outline-variant/30 p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-[20px]">query_stats</span>
            <h2 className="font-display text-base font-semibold text-on-surface">Confidence &amp; Uncertainty Suite</h2>
          </div>
          <span className="font-mono text-xs text-primary">Temperature-Scaled + MC-Dropout</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-surface-container-low space-y-1.5">
            <div className="flex justify-between font-mono text-xs">
              <span className="text-on-surface font-semibold">Calibrated Confidence</span>
              <span className={`font-bold ${confOk ? "text-primary" : "text-error"}`}>{pct(prediction.confidence)}</span>
            </div>
            <div className="w-full h-2 bg-surface-container-lowest rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${confOk ? "bg-primary" : "bg-error"}`} style={{ width: `${Math.min(100, prediction.confidence * 100)}%` }} />
            </div>
            <div className="flex justify-between font-mono text-[10px] text-on-surface-variant">
              <span>Threshold ≥ {pct(u.thresholds.confidence)}</span>
              <span className={confOk ? "text-primary" : "text-error"}>{confOk ? "PASS" : "BELOW FLOOR"}</span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-surface-container-low space-y-1.5">
            <div className="flex justify-between font-mono text-xs">
              <span className="text-on-surface font-semibold">Predictive Entropy</span>
              <span className={`font-bold ${entOk ? "text-primary" : "text-error"}`}>{u.normalized_entropy.toFixed(3)} nats</span>
            </div>
            <div className="w-full h-2 bg-surface-container-lowest rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${entOk ? "bg-primary" : "bg-error"}`} style={{ width: `${Math.min(100, u.normalized_entropy * 100)}%` }} />
            </div>
            <div className="flex justify-between font-mono text-[10px] text-on-surface-variant">
              <span>Limit ≤ {Number(u.thresholds.entropy).toFixed(3)}</span>
              <span className={entOk ? "text-primary" : "text-error"}>{entOk ? "LOW AMBIGUITY" : "HIGH DISPERSION"}</span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between font-mono text-xs">
            <div>
              <div className="text-on-surface font-semibold">Epistemic (MI)</div>
              <div className="text-[10px] text-on-surface-variant">MC-Dropout mutual info</div>
            </div>
            <span className="text-secondary font-bold text-sm">{u.mutual_information.toFixed(3)}</span>
          </div>

          <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between font-mono text-xs">
            <div>
              <div className="text-on-surface font-semibold">OOD Energy Score</div>
              <div className="text-[10px] text-on-surface-variant">Must be ≤ {u.thresholds.energy.toFixed(2)}</div>
            </div>
            <span className={`font-bold text-sm ${oodOk ? "text-primary" : "text-error"}`}>{u.energy.toFixed(2)}</span>
          </div>
        </div>

        <div className="pt-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-2">Top-3 Softmax Class Distribution</div>
          <div style={{ height: 145 }}>
            <ResponsiveContainer>
              <BarChart data={chart} layout="vertical" margin={{ left: 10, right: 25 }}>
                <XAxis type="number" domain={[0, 100]} tick={{ fill: "#bccbb9", fontSize: 11, fontFamily: "JetBrains Mono" }} unit="%" />
                <YAxis type="category" dataKey="name" width={175} tick={{ fill: "#dce5dc", fontSize: 11 }} />
                <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: "#08100b", border: "1px solid #3d4a3d", borderRadius: "8px", color: "#dce5dc" }} />
                <Bar dataKey="value" radius={4}>
                  {chart.map((_, i) => <Cell key={i} fill={i === 0 ? "#4be277" : "#2e3731"} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="rounded-xl bg-surface-container-low border border-outline-variant/30 p-5 shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">eco</span>
            <h2 className="font-display text-base font-semibold text-on-surface">{rec.display || rec.title || "Agronomic Guidance"}</h2>
          </div>
          <span className={`px-2.5 py-0.5 rounded font-mono text-[11px] font-bold uppercase ${rec.available !== false && !rec.message ? "bg-primary/20 text-primary" : rec.available !== false ? "bg-secondary/20 text-secondary" : "bg-error-container/40 text-error"}`}>
            {rec.available === false ? "Withheld" : rec.message ? "Cautious Guidance" : "Full Guidance"}
          </span>
        </div>
        <p className="text-sm text-on-surface-variant leading-relaxed">{rec.summary || rec.message}</p>
        {rec.treatment?.length > 0 && (
          <div className="space-y-2 pt-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-primary">Treatment Protocol</h3>
            <ul className="space-y-1.5 text-sm text-on-surface list-disc pl-5">{rec.treatment.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        )}
        {rec.prevention?.length > 0 && (
          <div className="space-y-2 pt-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-secondary">Prevention &amp; Canopy Hygiene</h3>
            <ul className="space-y-1.5 text-sm text-on-surface list-disc pl-5">{rec.prevention.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        )}
        <div className="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-xs text-on-surface-variant">
          {rec.note || "AI-assisted guidance only. Confirm with a local agricultural expert before applying any chemical treatment, and always follow product labels."}
        </div>
      </section>
    </div>
  );
}
