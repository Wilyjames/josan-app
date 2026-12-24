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
import { krankAbSiebterWoche, mitKrankKetteSd, urlaubKuerzungUnbezahlt, urlaubKuerzungAusgeblendet } from "../abwesenheitHinweise.js"; import { urlaubKuerzungEntscheidungAn, darfKuerzungEntscheiden } from "../urlaubKuerzung.js"; import UrlaubKuerzungEntscheidung from "./UrlaubKuerzungEntscheidung.jsx";   // B5 (13.11) : lohn:urlaub_kuerzung_entscheidung
import { urlaubUnbezahlt, ausfallMotiv } from "../../abwesenheit/regeln.js";
import { antragGehoertZu } from "../../verwaltung/antragZuordnung.js"; import { urlaubAnspruchAnzeige } from "../../verwaltung/logic.js";   // 12.11 · B5 lit le droit comme la Verwaltung (compte, puis fiche)

const datum = (iso) => String(iso || "").slice(0, 10).split("-").reverse().join(".");
const zahl = (x) => (x == null ? "—" : String(x).replace(".", ","));

export const KRANK_7_WOCHE_TEXT = "Ab der 7. Krankheitswoche: Entgeltfortzahlung prüfen (§ 3 EFZG) — keine automatische Kürzung.";
export const UNBEZAHLT_KUERZUNG_TEXT = "Urlaubsanspruch anteilig gekürzt wegen unbezahlter Abwesenheit";

export default function AbwesenheitHinweise({ antraege = null, sd = null, monat, heute = null, urlaubKonto = null, drole = null, akteur = null, toast = null, kuerzungStore = null }) {   // B5 (13.11) : drole/akteur/toast pour la décision (clé AN) ;   // urlaubKonto : `uebersicht().urlaubKonto` (maId → compte), le MÊME objet que lit l'onglet Urlaub de la Verwaltung
  const h = heute || heuteIso();
  const krank = useMemo(() => mitKrankKetteSd(sd, () => krankAbSiebterWoche({ antraege: antraege || [], monat, heute: h })), [antraege, monat, h, sd]);
  const kuerzung = useMemo(() => {
    if (urlaubKuerzungAusgeblendet() && !urlaubKuerzungEntscheidungAn()) return [];   // hotfix B5 (13.11) : AN = aucune réduction automatique affichée (« l'app ne réduit rien ») ; AUS = comme avant. P1 P36 (14.11) : sous lohn:urlaub_kuerzung_entscheidung AN, la ligne devient une PROPOSITION que le Lohnmanager décide : elle reste visible.
    const jahr = Number(String(monat || "").slice(0, 4));
    const out = [];
    for (const ma of (sd && sd.mitarbeiter) || []) {
      if (!(antraege || []).some((a) => urlaubUnbezahlt(a) && !ausfallMotiv(a) && antragGehoertZu(a, ma))) continue;
      const roh = ma.urlaubTage;
      const anspruch = urlaubSaisieFestAn() ? urlaubAnspruchAnzeige((urlaubKonto || {})[ma.id] || null, urlaubAnspruchStandardFest(ma)).wert : (roh == null || String(roh).trim() === "" ? urlaubsAnspruchStandard(ma) : +roh);   // EIN : le droit de la Verwaltung — compte saisi, puis « Urlaub/J. » de la fiche, jamais le contrat (rien = null → « nicht erfasst ») ; AUS : prod (fiche, puis contrat)
      const k = urlaubKuerzungUnbezahlt({ antraege, name: ma.name, maId: ma.id, jahr, anspruch });
      if (k.kuerzung > 0 || (k.anspruch == null && k.tage > 0 && urlaubSaisieFestAn())) out.push({ name: ma.name, maId: ma.id, ...k });   // EIN : droit non saisi → la ligne dit « nicht erfasst », rien n'est compté
    }
    return out;
  }, [antraege, sd, monat, urlaubKonto]);
  const entscheidAn = urlaubKuerzungEntscheidungAn(), zeigeKuerzung = !entscheidAn || darfKuerzungEntscheiden(drole); if (!krank.length && !(zeigeKuerzung && kuerzung.length)) return null;   // B5 (13.11) : AN = la proposition au seul profil qui décide ; AUS = comme avant
  return (
    <div className="warn-gross" role="status" data-testid="lohn-abwesenheit-hinweise">
      {krank.map((k) => (
        <div key={"k" + (k.maId || k.name) + k.seit} data-anker="lohn-krank-7-woche" data-id={k.name}>
          ⚠ <b>{k.name}</b> · {tt("krank seit")} {datum(k.seit)} · {tt(KRANK_7_WOCHE_TEXT)} ({tt("ab")} {datum(k.siebteWocheAb)})
        </div>))}
      {zeigeKuerzung && kuerzung.map((k) => (entscheidAn ? <UrlaubKuerzungEntscheidung key={"e" + (k.maId || k.name)} k={k} maId={k.maId} monat={monat} drole={drole} akteur={akteur} toast={toast} store={kuerzungStore} /> : (
        <div key={"u" + (k.maId || k.name)} data-anker="lohn-urlaub-kuerzung-unbezahlt" data-id={k.name}>
          ℹ <b>{k.name}</b> · {tt(UNBEZAHLT_KUERZUNG_TEXT)}: {k.tage} {tt("Werktage")} → {k.anspruch == null ? <span data-anker="lohn-urlaub-anspruch-nicht-erfasst">{tt("Urlaubsanspruch")} {tt(URLAUB_NICHT_ERFASST)}</span> : <>−{zahl(k.kuerzung)} {tt("Tage")} ({zahl(k.anspruchNachher)} {tt("statt")} {zahl(k.anspruch)})</>}
        </div>)))}
    </div>
  );
}
