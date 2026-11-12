// ============================================================
//  cs4n (09.11.2026, le propriétaire) — « bis wann gilt diese Anfrage ? »
//  Une Schicht de plusieurs jours : le MA choisit, parmi SES jours planifiés
//  de la même Schicht, jusqu'à quel jour la demande vaut, et le nombre de
//  trajets par jour. Une seule Anfrage couvre alors N trajets ; le montant
//  proposé = montant d'un trajet × N (logic.js#betragFuerFahrten).
//  Rien n'est montré pour une Schicht d'un seul jour avec 1 trajet : l'écran
//  d'avant reste tel quel.
// ============================================================
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { DAYS, dateLabel } from "../../../lib/dates.js";
import { WEGE_JE_TAG_MAX, wegeSumme } from "../logic.js";

export default function FahrtenWahl({ tage = [], bisSchichtId, wegeJe = {}, betragJeFahrt = null, onChange }) {
  if (!tage.length) return null;
  const ende = Math.max(0, tage.findIndex((s) => s.schichtId === bisSchichtId));
  const gewaehlt = tage.slice(0, ende + 1);
  const n = wegeSumme(gewaehlt.map((s) => ({ wege: wegeJe[s.schichtId] })));
  const setWege = (id, w) => onChange({ wegeJe: { ...wegeJe, [id]: w } });
  return (
    <div className="kfs-list" style={{ marginTop: 6 }} data-testid="kf-fahrten-wahl">
      <label className="lbl">{tage.length > 1 ? tt("Gilt bis (gleiche Schicht):") : tt("Fahrten an diesem Tag:")}</label>
      {tage.map((s, i) => {
        const on = i <= ende;
        const w = wegeJe[s.schichtId] || 1;
        return (
          <div key={s.schichtId} className={"kfs-schicht" + (on ? " on" : "")}>
            <button type="button" className="kfs-sm" style={{ flex: 1, textAlign: "left", background: "none", border: 0, padding: 0 }}
              aria-pressed={on} onClick={() => onChange({ bisSchichtId: s.schichtId })}>
              <b>{DAYS[s.tag] ? tt(DAYS[s.tag]) : ""}</b><span>{dateLabel(s.datum)}{s.uhrzeit ? ` · ${s.uhrzeit}` : ""}</span>
            </button>
            {on && (
              <span role="group" aria-label={tt("Fahrten an diesem Tag")} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                {Array.from({ length: WEGE_JE_TAG_MAX }, (_, k) => k + 1).map((k) => (
                  <button type="button" key={k} className={"kfs-opt" + (k === w ? " on" : "")} aria-pressed={k === w}
                    style={{ minWidth: "calc(var(--tap) - 4px)", minHeight: "var(--tap)", padding: "0 6px", fontSize: "var(--fs-md)", fontWeight: 800 }}
                    onClick={() => setWege(s.schichtId, k)}>{k}</button>
                ))}
              </span>
            )}
            {on && <span className="kfs-check">✓</span>}
          </div>
        );
      })}
      <div className="hint" data-testid="kf-fahrten-summe">
        {gewaehlt.length} {gewaehlt.length === 1 ? tt("Tag") : tt("Tage")} · {n} {n === 1 ? tt("Fahrt") : tt("Fahrten")}
        {betragJeFahrt != null && n > 1 ? ` · ${n} × ${euro(betragJeFahrt)}` : ""}
      </div>
    </div>
  );
}
