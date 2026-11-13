// ============================================================
//  30.10.2026 · QCM B5 — ce que la Paie doit VOIR dans le Lohn-Monat :
//  la 7e semaine de maladie (alerte, aucune réduction automatique) et la part
//  du droit à l'Urlaub qui tombe pour l'absence non payée de l'année.
//  Lecture seule : aucun bouton, aucune écriture. Logique : ../abwesenheitHinweise.js
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import { urlaubsAnspruchStandard } from "../../../lib/vertrag.js"; import { urlaubSaisieFestAn, urlaubAnspruchStandardFest, URLAUB_NICHT_ERFASST } from "../../verwaltung/urlaubSaisieFest.js";   // « nicht erfasst » (12.11)
import { krankAbSiebterWoche, urlaubKuerzungUnbezahlt, urlaubKuerzungAusgeblendet } from "../abwesenheitHinweise.js";   // hotfix B5 (13.11) : lohn:urlaub_kuerzung_ausblenden
import { urlaubUnbezahlt } from "../../abwesenheit/regeln.js";
import { gleicherName } from "../../../lib/format.js"; import { urlaubAnspruchAnzeige } from "../../verwaltung/logic.js";   // 12.11 · B5 lit le droit comme la Verwaltung (compte, puis fiche)

const datum = (iso) => String(iso || "").slice(0, 10).split("-").reverse().join(".");
const zahl = (x) => (x == null ? "—" : String(x).replace(".", ","));

export const KRANK_7_WOCHE_TEXT = "Ab der 7. Krankheitswoche: Entgeltfortzahlung prüfen (§ 3 EFZG) — keine automatische Kürzung.";
export const UNBEZAHLT_KUERZUNG_TEXT = "Urlaubsanspruch anteilig gekürzt wegen unbezahlter Abwesenheit";

export default function AbwesenheitHinweise({ antraege = null, sd = null, monat, heute = null, urlaubKonto = null }) {   // urlaubKonto : `uebersicht().urlaubKonto` (maId → compte), le MÊME objet que lit l'onglet Urlaub de la Verwaltung
  const h = heute || heuteIso();
  const krank = useMemo(() => krankAbSiebterWoche({ antraege: antraege || [], monat, heute: h }), [antraege, monat, h]);
  const kuerzung = useMemo(() => {
    if (urlaubKuerzungAusgeblendet()) return [];   // hotfix B5 (13.11) : AN = aucune réduction affichée (« l'app ne réduit rien ») ; AUS = comme avant
    const jahr = Number(String(monat || "").slice(0, 4));
    const out = [];
    for (const ma of (sd && sd.mitarbeiter) || []) {
      if (!(antraege || []).some((a) => urlaubUnbezahlt(a) && gleicherName(a.name, ma.name))) continue;
      const roh = ma.urlaubTage;
      const anspruch = urlaubSaisieFestAn() ? urlaubAnspruchAnzeige((urlaubKonto || {})[ma.id] || null, urlaubAnspruchStandardFest(ma)).wert : (roh == null || String(roh).trim() === "" ? urlaubsAnspruchStandard(ma) : +roh);   // EIN : le droit de la Verwaltung — compte saisi, puis « Urlaub/J. » de la fiche, jamais le contrat (rien = null → « nicht erfasst ») ; AUS : prod (fiche, puis contrat)
      const k = urlaubKuerzungUnbezahlt({ antraege, name: ma.name, jahr, anspruch });
      if (k.kuerzung > 0 || (k.anspruch == null && k.tage > 0 && urlaubSaisieFestAn())) out.push({ name: ma.name, ...k });   // EIN : droit non saisi → la ligne dit « nicht erfasst », rien n'est compté
    }
    return out;
  }, [antraege, sd, monat, urlaubKonto]);
  if (!krank.length && !kuerzung.length) return null;
  return (
    <div className="warn-gross" role="status" data-testid="lohn-abwesenheit-hinweise">
      {krank.map((k) => (
        <div key={"k" + k.name + k.seit} data-anker="lohn-krank-7-woche" data-id={k.name}>
          ⚠ <b>{k.name}</b> · {tt("krank seit")} {datum(k.seit)} · {tt(KRANK_7_WOCHE_TEXT)} ({tt("ab")} {datum(k.siebteWocheAb)})
        </div>))}
      {kuerzung.map((k) => (
        <div key={"u" + k.name} data-anker="lohn-urlaub-kuerzung-unbezahlt" data-id={k.name}>
          ℹ <b>{k.name}</b> · {tt(UNBEZAHLT_KUERZUNG_TEXT)}: {k.tage} {tt("Werktage")} → {k.anspruch == null ? <span data-anker="lohn-urlaub-anspruch-nicht-erfasst">{tt("Urlaubsanspruch")} {tt(URLAUB_NICHT_ERFASST)}</span> : <>−{zahl(k.kuerzung)} {tt("Tage")} ({zahl(k.anspruchNachher)} {tt("statt")} {zahl(k.anspruch)})</>}
        </div>))}
    </div>
  );
}
