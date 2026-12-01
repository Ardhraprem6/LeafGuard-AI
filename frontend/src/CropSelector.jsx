import { useEffect, useState } from "react";
import { getClasses } from "./api";

export default function CropSelector({ value = "", onChange }) {
  const [crops, setCrops] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getClasses()
      .then((classes) => {
        if (!Array.isArray(classes)) throw new Error("Invalid class list");
        const names = [...new Set(classes.map((item) => item.class_name.split("___")[0]))].sort((a, b) =>
          a.localeCompare(b)
        );
        if (active) setCrops(names);
      })
      .catch(() => {
        if (active) setError("Could not load supported crops");
      });
    return () => { active = false; };
  }, []);

  const label = (crop) => crop.replaceAll("_", " ").replace(/,\s*/g, ", ");

  return (
    <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor="crop" className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
          Taxon Scope • Target Crop
        </label>
        <span className="font-mono text-[11px] text-secondary">
          {value ? label(value) : "All 38 Classes"}
        </span>
      </div>
      <select
        id="crop"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/50 font-mono text-xs text-primary focus:outline-none focus:border-primary"
      >
        <option value="">Automatic identification (all crops)</option>
        {crops.map((crop) => (
          <option key={crop} value={crop}>{label(crop)}</option>
        ))}
      </select>
      {error && <small role="status" className="text-xs text-error block">{error}</small>}
    </div>
  );
}
