import { useEffect, useState } from "react";
import { deleteHistory, fileUrl, getHistory } from "../api";

export default function HistoryPanel() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => getHistory().then(setRows).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    await deleteHistory(id);
    setRows((r) => r.filter((x) => x.id !== id));
  };

  const accepted = rows.filter((r) => r.status === "accepted").length;
  const rejected = rows.length - accepted;
  const avgConf = rows.length > 0 ? ((rows.reduce((s, r) => s + r.confidence, 0) / rows.length) * 100).toFixed(1) : "0.0";

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30">
          <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Total Leaf Inferences</span>
          <div className="font-display text-3xl font-bold text-on-surface mt-1">{rows.length}</div>
          <span className="font-mono text-[11px] text-primary">Field Archive Ledger</span>
        </div>
        <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30">
          <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Accepted Diagnoses</span>
          <div className="font-display text-3xl font-bold text-primary mt-1">{accepted}</div>
          <span className="font-mono text-[11px] text-on-surface-variant">Passed Uncertainty Gate</span>
        </div>
        <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30">
          <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Rejected / Flagged</span>
          <div className="font-display text-3xl font-bold text-tertiary mt-1">{rejected}</div>
          <span className="font-mono text-[11px] text-on-surface-variant">Low Confidence / OOD</span>
        </div>
        <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30">
          <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Mean Confidence</span>
          <div className="font-display text-3xl font-bold text-secondary mt-1">{avgConf}%</div>
          <span className="font-mono text-[11px] text-on-surface-variant">Temperature-Scaled</span>
        </div>
      </div>

      <section className="rounded-xl bg-surface-container-lowest border border-outline-variant/30 overflow-hidden shadow-lg">
        <div className="px-5 py-3.5 border-b border-outline-variant/20 flex items-center justify-between">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-primary">Telemetry Ledger</span>
          <span className="font-mono text-xs text-on-surface-variant">{rows.length} records</span>
        </div>
        {loading ? (
          <p className="p-6 text-sm text-on-surface-variant font-mono">Loading archive records…</p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-sm text-on-surface-variant">No leaf scans logged yet. Run an analysis in Analyze Leaf to populate the ledger.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/20 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant bg-surface-container-low">
                  <th className="py-3 px-4">Specimen</th>
                  <th className="py-3 px-4">Diagnosis</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Gate Status</th>
                  <th className="py-3 px-4">Reliability</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/15 text-sm">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-surface-container/60 transition-colors">
                    <td className="py-2.5 px-4"><img className="w-12 h-12 rounded-lg object-cover border border-outline-variant/40" src={fileUrl(r.image_url)} alt="" /></td>
                    <td className="py-2.5 px-4 font-semibold text-on-surface">{r.display_name}</td>
                    <td className="py-2.5 px-4 font-mono text-primary font-bold">{(r.confidence * 100).toFixed(1)}%</td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold ${r.status === "accepted" ? "bg-primary/20 text-primary" : "bg-error-container/40 text-error"}`}>
                        {r.status.replace("rejected_", "rejected: ").replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-on-surface-variant">{r.reliability}</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-on-surface-variant">{new Date(r.created_at).toLocaleString()}</td>
                    <td className="py-2.5 px-4 text-right">
                      <button onClick={() => remove(r.id)} className="px-2.5 py-1 rounded bg-surface-container-high hover:bg-error-container hover:text-on-error-container text-xs font-mono text-on-surface-variant transition-colors">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
