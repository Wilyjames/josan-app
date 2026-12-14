// ============================================================
//  N4 · 13.12.2026 — ligne 208 : « Warum? » vivant d'un Vorschlag du radar Material (clé zwilling:material_warum_1213).
//  Replié par défaut ; la chaîne n'est bâtie qu'à l'ouverture (vorschlagWarum.js), avec l'heure de cette ouverture.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { materialWarum } from "../vorschlagWarum.js";

const zeitDe = (iso) => {
  const s = String(iso || "");
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}`;
  try { return new Date(s).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return ""; }
};

const STIL = {
  box: { marginTop: "var(--sp-2, 8px)", borderTop: "1px solid var(--linie-weich)", paddingTop: "var(--sp-2, 8px)" },
  sum: { cursor: "pointer", fontSize: "var(--fs-md)", fontWeight: 650, color: "var(--tx-body)", minHeight: "var(--tap, 44px)", display: "flex", alignItems: "center" },
  ol: { listStyle: "none", margin: "var(--sp-2, 8px) 0 0", padding: 0, display: "flex", flexDirection: "column", gap: "var(--sp-2, 8px)" },
  li: { display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "2px 16px", fontSize: "var(--fs-md)", color: "var(--tinte)", minWidth: 0 },
  meta: { fontSize: "var(--fs-sm)", color: "var(--tx-muted)", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  erst: { marginLeft: 6, fontSize: "var(--fs-xs)", fontWeight: 650, color: "var(--akzent-tx)" },
  leise: { fontSize: "var(--fs-sm)", color: "var(--tx-muted)" },
};

export default function MaterialWarumKette({ v, bewegungen = [] }) {
  const [kette, setKette] = useState(null);
  const umschalten = (e) => { if (e.currentTarget.open && !kette) setKette(materialWarum(v, { bewegungen, jetzt: new Date() })); };
  return (
    <details className="mv-warum" data-anker="material-radar-warum" style={STIL.box} onToggle={umschalten}>
      <summary style={STIL.sum}>{tt("Warum? — die Kette bis zum ersten Ereignis")}</summary>
      {kette ? (
        <ol style={STIL.ol}>
          {kette.map((k, i) => (
            <li key={`${k.art}|${i}`} style={STIL.li} data-art={k.art}>
              <span style={k.art === "fakt" ? { fontWeight: 650 } : k.art === "detail" || k.art === "mehr" || k.art === "unbekannt" ? STIL.leise : null}>
                {tt(k.text)}{k.menge != null ? ` · ${String(k.menge).replace(".", ",")}` : ""}{k.wer ? ` · ${k.wer}` : ""}{k.baustelle ? ` · ${k.baustelle}` : ""}
                {k.erstes ? <b style={STIL.erst}>{tt("erstes Ereignis")}</b> : null}
              </span>
              <span style={STIL.meta}>{k.zeit ? `${zeitDe(k.zeit)}${k.alter ? ` · ${tt(k.alter)}` : ""}` : ""}</span>
            </li>
          ))}
        </ol>
      ) : null}
    </details>
  );
}
