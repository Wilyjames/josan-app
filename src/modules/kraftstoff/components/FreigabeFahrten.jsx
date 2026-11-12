// ============================================================
//  cs4n (09.11.2026, le propriétaire) — le Manager n'accorde qu'une partie.
//  Une Anfrage couvrant plusieurs jours (ou plusieurs trajets) : le Manager
//  coche les jours et règle le nombre de trajets accordés (jamais plus que
//  demandés). Le montant proposé SUIT : betragJeFahrt × Σ accordés, ou, pour
//  une Anfrage sans betragJeFahrt, la part du Vorschlag au prorata des trajets.
//  Le champ « Freigegeben » reste modifiable ensuite (Abweichung + Notiz, comme
//  avant). La porte `annehmen` refuse de toute façon un jour non demandé.
// ============================================================
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { fahrtenDerAnfrage, fahrtenText, wegeSumme, betragFuerWahl } from "../logic.js";

export default function FreigabeFahrten({ anfrage: a, wahl, onChange }) {
  const verlangt = fahrtenDerAnfrage(a);
  if (!fahrtenText(verlangt)) return null;
  const setze = (id, w) => { const neu = { ...wahl, [id]: w }; onChange(neu, betragFuerWahl(a, neu)); };
  const n = verlangt.reduce((s, f) => s + (+wahl[f.schichtId] || 0), 0);
  const vorschlag = betragFuerWahl(a, wahl);
  return (
    <div data-testid="kf-lt-freigabe-fahrten">
      <label className="lbl">{tt("Freigeben für (Tage und Fahrten):")}</label>
      {verlangt.map((f) => {
        const w = +wahl[f.schichtId] || 0;
        const tag = fahrtenText([{ ...f, wege: 1 }], { immer: true }).split(" · ")[0];
        return (
          <div key={f.schichtId} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", minHeight: "var(--tap)" }}>
            <label className="chk" style={{ display: "flex", gap: 6, alignItems: "center", minWidth: "11ch", margin: 0 }}>
              <input type="checkbox" checked={w > 0} onChange={() => setze(f.schichtId, w > 0 ? 0 : f.wege)} />
              {tag}
            </label>
            {f.wege > 1 && w > 0 && Array.from({ length: f.wege }, (_, k) => k + 1).map((k) => (
              <button type="button" key={k} className={"kfs-opt" + (k === w ? " on" : "")} aria-pressed={k === w}
                aria-label={`${k} ${tt(k === 1 ? "Fahrt" : "Fahrten")}`} onClick={() => setze(f.schichtId, k)}
                style={{ minWidth: "var(--tap)", minHeight: "var(--tap)", padding: "0 6px", fontWeight: 800 }}>{k}</button>
            ))}
            <small style={{ color: "var(--tx-muted)" }}>{tt("beantragt")}: {f.wege}</small>
          </div>
        );
      })}
      <div data-testid="kf-lt-freigabe-summe" style={{ color: "var(--tx-muted)", fontWeight: 700, margin: "4px 0 8px" }}>
        {n} / {wegeSumme(verlangt)} {tt("Fahrten")}{vorschlag != null ? ` · ${tt("Vorschlag")} ${euro(vorschlag)}` : ""}
      </div>
    </div>
  );
}
