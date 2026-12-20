// ============================================================
//  V2 · KRISE COMPLÈTE · KriseBelastung.jsx (plan 1217, V2-TERRAIN LOT 4 / D1-3, concept 9.4) — la « Belastungsprobe » :
//  six perturbations rejouées sur la copie par les moteurs (stresstest, expositionPruefen, ablehnen). Les plans devenus
//  inapplicables sont dits « veraltet » ; aucune décision n'est prise, rien n'est envoyé.
// ============================================================
import { useMemo, useState } from "react";
import { tt as ttRoh } from "../../../../i18n.js"; import { euroAn, euroText, euroImText } from "../euro1219.js"; const tt = (s, ...r) => euroImText(ttRoh(s, ...r));   /* fix:n91_euro_1219 : AUS = ttRoh à l'octet */
import { NeuMarke } from "../Teile.jsx";
import { STOERUNGEN, belastung } from "./uebung.js"; import { belastungFinition } from "../zwilling/kriseFinition.js";   /* fenêtre P lot P-B (AUS : à l'octet) */

const eur = (n) => (euroAn() ? euroText(n) : `${Number(n).toLocaleString("de-DE")} €`);   /* fix:n91_euro_1219 */

export function KriseBelastung({ start = "ea-weg" } = {}) {
  const [id, setId] = useState(start);
  const b = useMemo(() => belastungFinition(belastung(id)), [id]);
  return (
    <div className="v2e-karte v2e-neu" data-anker="v2.krise.belastung">
      <NeuMarke />
      <h3>{tt("Belastungsprobe")}</h3>
      <p className="v2e-leise">{tt("Was, wenn …? Jede Störung rechnet die Pläne auf der Kopie neu.")}</p>
      <div className="v2e-wahl" role="group" aria-label={tt("Störung")}>
        {STOERUNGEN.map((s) => <button key={s.id} type="button" aria-pressed={id === s.id} data-stoerung={s.id} onClick={() => setId(s.id)}>{tt(s.titel)}</button>)}
      </div>
      {b ? (
        <div className="v2e-stapel" data-ergebnis={b.id}>
          <p><b>{tt(b.satz || b.text)}</b></p>
          {b.art === "plaene" ? b.plaene.map((p) => (
            <div key={p.id} className="v2e-vgl-zeile" data-plan={p.id} data-veraltet={b.veraltet.includes(p.id) ? "ja" : "nein"}>
              <span>{p.id}{b.veraltet.includes(p.id) ? <> · {tt("veraltet")}</> : null}</span>
              <span>{p.anwendbar && p.kosten == null ? <span className="v2e-ng">{tt("Betrag nicht freigegeben")}</span> : p.anwendbar ? <><b>{eur(p.kosten)}</b>{p.id !== "P0" ? ` (${p.gegenReferenz >= 0 ? "+" : "−"}${eur(Math.abs(p.gegenReferenz))})` : ` (${tt("Referenz")})`}</> : <span className="v2e-ng">{tt("nicht anwendbar")}</span>}</span>
            </div>
          )) : <p className="v2e-leise">{tt(b.text)}</p>}
        </div>
      ) : null}
    </div>
  );
}
