// ============================================================
//  30.10.2026 · QCM B5 — ce que la Paie doit VOIR dans le Lohn-Monat :
//  la 7e semaine de maladie (alerte, aucune réduction automatique) et la part
//  du droit à l'Urlaub qui tombe pour l'absence non payée de l'année.
//  Lecture seule : aucun bouton, aucune écriture. Logique : ../abwesenheitHinweise.js
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import { urlaubsAnspruchStandard } from "../../../lib/vertrag.js";
import { krankAbSiebterWoche, urlaubKuerzungUnbezahlt } from "../abwesenheitHinweise.js";
import { urlaubUnbezahlt } from "../../abwesenheit/regeln.js";
import { gleicherName } from "../../../lib/format.js";

const datum = (iso) => String(iso || "").slice(0, 10).split("-").reverse().join(".");
const zahl = (x) => (x == null ? "—" : String(x).replace(".", ","));

export const KRANK_7_WOCHE_TEXT = "Ab der 7. Krankheitswoche: Entgeltfortzahlung prüfen (§ 3 EFZG) — keine automatische Kürzung.";
export const UNBEZAHLT_KUERZUNG_TEXT = "Urlaubsanspruch anteilig gekürzt wegen unbezahlter Abwesenheit";

export default function AbwesenheitHinweise({ antraege = null, sd = null, monat, heute = null }) {
  const h = heute || heuteIso();
  const krank = useMemo(() => krankAbSiebterWoche({ antraege: antraege || [], monat, heute: h }), [antraege, monat, h]);
  const kuerzung = useMemo(() => {
    const jahr = Number(String(monat || "").slice(0, 4));
    const out = [];
    for (const ma of (sd && sd.mitarbeiter) || []) {
      if (!(antraege || []).some((a) => urlaubUnbezahlt(a) && gleicherName(a.name, ma.name))) continue;
      const roh = ma.urlaubTage;
      const anspruch = roh == null || String(roh).trim() === "" ? urlaubsAnspruchStandard(ma, jahr) : +roh;   // AUDIT m1 : le droit de l'année du mois (Ein-/Austritt anteilig)
      const k = urlaubKuerzungUnbezahlt({ antraege, name: ma.name, jahr, anspruch });
      if (k.kuerzung > 0) out.push({ name: ma.name, ...k });
    }
    return out;
  }, [antraege, sd, monat]);
  if (!krank.length && !kuerzung.length) return null;
  return (
    <div className="warn-gross" role="status" data-testid="lohn-abwesenheit-hinweise">
      {krank.map((k) => (
        <div key={"k" + k.name + k.seit} data-anker="lohn-krank-7-woche" data-id={k.name}>
          ⚠ <b>{k.name}</b> · {tt("krank seit")} {datum(k.seit)} · {tt(KRANK_7_WOCHE_TEXT)} ({tt("ab")} {datum(k.siebteWocheAb)})
        </div>))}
      {kuerzung.map((k) => (
        <div key={"u" + k.name} data-anker="lohn-urlaub-kuerzung-unbezahlt" data-id={k.name}>
          ℹ <b>{k.name}</b> · {tt(UNBEZAHLT_KUERZUNG_TEXT)}: {k.tage} {tt("Werktage")} → −{zahl(k.kuerzung)} {tt("Tage")} ({zahl(k.anspruchNachher)} {tt("statt")} {zahl(k.anspruch)})
        </div>))}
    </div>
  );
}
