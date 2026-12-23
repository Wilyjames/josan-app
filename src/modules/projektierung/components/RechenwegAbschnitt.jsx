// ============================================================
//  PROJEKTIERUNG · LA SECTION « RECHENWEG »
//
//  Le Prüfer choisit une feuille, une voie ou un côté et lit le calcul
//  complet du chiffre affiché, avec ses entrées, ses arrondis et ses sources,
//  pour le refaire à la main. Rien n'est saisi ici, rien n'est gardé : la
//  section ne fait que montrer rechenweg.js.
// ============================================================
import { Fragment, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { RECHENWEG_TEXT, rechenweg, zahlText } from "../rechenweg.js";
import { Rechenweg } from "./Rechenweg.jsx";
import { nurDrucken } from "../../../lib/export/nurDrucken.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const GRUPPEN = [["seite", "Blatt und Seite"], ["annaeherung", "Annäherungsstrecke je Gleis"], ["warngeber", "Warngeber"], ["feste_absperrung", "Feste Absperrung"]];
const hinweisText = (h) => { const t = RECHENWEG_TEXT[h.code]; return typeof t === "function" ? t(h) : t || h.code; };

export function RechenwegAbschnitt({ plan, modell, optionen, haus, dossier }) {
  const [gewaehlt, setGewaehlt] = useState(null);
  const o = optionen || {};
  const r = useMemo(() => rechenweg(modell, plan, o.rechenweg, { haus, planKmAbsteigend: o.planKmAbsteigend }), [modell, plan, o.rechenweg, o.planKmAbsteigend, haus]);
  if (!plan || !modell) return null;
  const weg = r.wege.find((w) => w.id === gewaehlt) || r.wege[0] || null;
  // sur le papier, un calcul seul doit dire de quel plan il vient
  const kopf = [modell.kopf && modell.kopf.nummer ? `${tt("Sicherungsplan")} ${modell.kopf.nummer}` : "", dossier && dossier.version != null ? `${tt("Projektierung Version")} ${dossier.version}` : ""].filter(Boolean).join(" · ");
  return (
    <section className="sec" data-anker="projektierung-rechenweg">
      <div className="sec-h"><span className="sec-n">🧮</span><span className="sec-t">{tt("RECHENWEG")}</span>
        <div className="sec-act no-print">{weg && <button className="btn-ghost" data-anker="projektierung-rechenweg-drucken" onClick={(e) => nurDrucken(e.currentTarget.closest("section"))}>{tt("Rechenweg drucken")}</button>}</div></div>
      <div className="sec-b">
        {kopf && <p className="print-title" data-anker="projektierung-rechenweg-kopf">{kopf}</p>}
        <div className="hint no-print">{tt("Jede Zahl des Plans mit gegebenen Werten, Formel, Berechnung, Rundung und Quelle – zum Nachrechnen von Hand.")}</div>
        {r.hinweise.map((h, i) => <div key={i} className="hint" data-anker={`projektierung-rechenweg-hinweis-${h.code}`}>{tt(hinweisText(h))}</div>)}
        {r.wege.length > 0 && <div className="no-print fgrid"><label className="f2">{tt("Welche Zahl?")}
          <JosanWahl data-anker="projektierung-rechenweg-wahl" value={weg ? weg.id : ""} onChange={(e) => setGewaehlt(e.target.value)}>
            {GRUPPEN.map(([art, wort]) => { const liste = r.wege.filter((w) => w.art === art); return liste.length ? (
              <Fragment key={art}><option disabled value={`gruppe-${art}`}>{`— ${tt(wort)} —`}</option>{liste.map((w) => <option key={w.id} value={w.id}>{w.titel}</option>)}</Fragment>) : null; })}
          </JosanWahl></label></div>}
        {weg && <div data-anker="projektierung-rechenweg-weg">
          <p><strong>{weg.titel}</strong></p>
          {weg.vorFormel && <p className="fns">{weg.vorFormel}</p>}
          <Rechenweg schritte={weg.schritte} formel={weg.formelTitel} gegeben={weg.eingaben} roh={weg.roh} ergebnis={weg.ergebnis} einheit={weg.einheit} anmerkung={weg.anmerkung} />
          <div><span className={weg.stimmt ? "kf-chip gruen" : "kf-chip orange"} data-anker="projektierung-rechenweg-abgleich">{tt("Wert im Plan")}: {zahlText(weg.planWert, weg.einheit === "km" ? 3 : 2)} {weg.einheit}{" – "}{weg.stimmt ? tt("Rechenweg und Plan stimmen überein") : tt("Rechenweg und Plan weichen ab")}</span></div>
        </div>}
        {r.wege.length === 0 && <div className="hint">{tt("Dieser Plan enthält keine berechnete Zahl: keine Warnung, keine Feste Absperrung.")}</div>}
      </div>
    </section>
  );
}

export default RechenwegAbschnitt;
