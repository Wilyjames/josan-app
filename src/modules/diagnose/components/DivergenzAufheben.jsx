// M1.ba-08 · 11.11.2026 — Audit K4 30 #6 : le geste que la phrase « Ein Mensch hebt sie mit einem Grund auf » promettait.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { anzeigeTag } from "../../../lib/dates.js";
import { markeAufheben } from "../divergenzAufheben.js";

export default function DivergenzAufheben({ marken, supabase, frage, toast, wer, nurLesen = false, nachher }) {
  const [grund, setGrund] = useState({});
  const [laeuft, setLaeuft] = useState(null);
  const offen = (Array.isArray(marken) ? marken : []).filter((m) => m && m.id && !m.aufgehoben_am);
  if (!offen.length) return null;
  const los = async (m) => {
    if (laeuft) return;
    setLaeuft(m.id);
    try {
      const r = await markeAufheben({ supabase, marke: m, grund: grund[m.id], wer, frage });
      if (r.text) toast && toast(r.text, r.ok ? undefined : "err");
      if (r.ok) { setGrund((g) => ({ ...g, [m.id]: "" })); nachher && nachher(); }
    } catch { toast && toast(tt("Die Marke konnte nicht aufgehoben werden — bitte erneut versuchen."), "err"); }
    setLaeuft(null);
  };
  return (
    <div className="kf-liste" data-anker="dg.divergenz-aufheben">
      <div className="hint fns">{tt("Offene Divergenzmarken: solange eine offen ist, schaltet kein Bereich auf Tabellen. Nur aufheben, wenn Speicher und Tabellen nachweislich wieder übereinstimmen — mit Grund.")}</div>
      {offen.map((m) => (
        <div key={m.id} className="kf-item orange">
          <div className="kf-item-h"><b className="kf-item-t">{tt(m.geste || "manuell")}{m.gesetzt_am ? " · " + anzeigeTag(new Date(m.gesetzt_am)) : ""}{m.wer ? " · " + m.wer : ""}</b></div>
          {m.grund && <div className="kf-item-z fns">{m.grund}</div>}
          <div className="kf-item-z" style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <input className="inp" style={{ flex: "1 1 200px", minWidth: 0 }} aria-label={tt("Grund der Aufhebung")} placeholder={tt("Grund der Aufhebung (Pflicht)")}
              value={grund[m.id] || ""} disabled={nurLesen || !!laeuft} onChange={(e) => setGrund((g) => ({ ...g, [m.id]: e.target.value }))} />
            <button type="button" className="btn-ghost sm" data-testid={"dg-divergenz-aufheben-" + m.id}
              disabled={nurLesen || !!laeuft || !String(grund[m.id] || "").trim()}
              title={nurLesen ? tt("Nur lesen") : !String(grund[m.id] || "").trim() ? tt("Zuerst einen Grund eingeben.") : ""}
              onClick={() => los(m)}>{laeuft === m.id ? tt("läuft …") : tt("Aufheben")}</button>
          </div>
        </div>))}
    </div>);
}
