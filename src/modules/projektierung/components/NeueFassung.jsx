// ============================================================
//  PROJEKTIERUNG · LA NOUVELLE ÉDITION DU PLAN, ET LES SCHICHTEN DÉJÀ PLANIFIÉES (écran)
//
//  Concept d'optimisation, Baustein 6 (17.11.2026). En tête du résultat d'un
//  Sicherungsplan relu : la phrase du verdict, ce que la nouvelle édition
//  change dans le plan, puis chaque Schicht planifiée qui ne lui correspond
//  plus — sa date, l'écart en toutes lettres, et le bouton qui mène au Kasten.
//
//  Le calcul : neueFassung.js (deux fois `planKontrolle`, puis la différence).
//  Monté seulement quand la clé `projektierung:neue_fassung` est allumée et
//  que l'ancienne lecture est chargée.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import { FASSUNG_STAND, fassungSatz, neueFassungPruefung } from "../neueFassung.js";
import { tagDe } from "../meldungen.js";

const URTEIL = (z) => (!z.geprueft ? "leer" : z.neuAbweichend ? "abweichung" : z.weiterAbweichend || z.offen ? "offen" : "entspricht");
const ZEIGEN = 3;

/**
 * @param {object} p
 * @param {object} p.alt            l'ancienne lecture (le dossier d'avant)
 * @param {object} p.neu            le dossier ouvert
 * @param {object} p.data           `data.weeks`, `data.stammdaten`
 * @param {Array|null} [p.qualis]
 * @param {object} [p.haus]
 * @param {string} [p.heute]
 * @param {Function} [p.oeffneZiel]  la porte de navigation de la coque (vers le Kasten)
 * @param {Function} [p.onVergleich] ouvre la comparaison des deux lectures
 */
export default function NeueFassung({ alt, neu, data, qualis = null, haus, heute = null, oeffneZiel, onVergleich }) {
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : null;
  const stammdaten = (data && data.stammdaten) || null;
  const tag = heute || berlinTag(new Date());
  const [alle, setAlle] = useState(false);
  const p = useMemo(() => (weeks ? neueFassungPruefung({ alt, neu, weeks, qualis: Array.isArray(qualis) ? qualis : null, stammdaten, haus, heute: tag }) : null), [alt, neu, weeks, qualis, stammdaten, haus, tag]);
  if (!p) return null;
  const betroffen = p.schichten.filter((s) => s.stand === FASSUNG_STAND.NEU_ABWEICHEND);
  const aenderungen = alle ? p.aenderungen : p.aenderungen.slice(0, ZEIGEN);

  return (
    <section className="sec pj-fassung" data-anker="projektierung-neue-fassung" data-urteil={URTEIL(p.zaehler)} data-betroffen={betroffen.length}>
      <div className="sec-h"><span className="sec-t">{tt("NEUE FASSUNG DES SICHERUNGSPLANS")}</span></div>
      <div className="sec-b">
        <div className="pj-urteil" data-urteil={URTEIL(p.zaehler)}>
          <div className="pj-urteil-text">
            <span className="pj-urteil-satz" data-anker="projektierung-neue-fassung-satz">{tt(fassungSatz(p.zaehler))}</span>
            <span className="pj-urteil-unter">{tt("Dieser Sicherungsplan war schon gelesen. Die geplanten Schichten wurden nach der früheren Lesung angelegt und sind jetzt gegen die neue geprüft: Gültigkeit, Arbeitszeit, Personal, Material und Ort.")}</span>
          </div>
        </div>
        {p.ungeprueft && p.zaehler.geprueft > 0 && <div className="pj-fassung-teil" data-anker="projektierung-neue-fassung-ungeprueft">
          <span className="pj-fassung-titel">{tt("Die neue Fassung ist noch nicht geprüft.")}</span>
          <span className="pj-urteil-unter">{tt("Vor der nächsten Schicht muss sie durch die Planprüfung. Bis dahin gilt für den Wochenplan keine geprüfte Projektierung dieses Plans.")}</span>
        </div>}
        <div className="pj-fassung-teil" data-anker="projektierung-neue-fassung-aenderungen" data-zahl={p.geaendert}>
          <span className="pj-fassung-titel">{p.geaendert === 0 ? tt("Im gelesenen Plan hat sich nichts geändert") : `${p.geaendert} ${tt(p.geaendert === 1 ? "Angabe des Plans hat sich geändert" : "Angaben des Plans haben sich geändert")}`}</span>
          {aenderungen.length > 0 && <ul className="pj-fassung-liste">{aenderungen.map((t, i) => <li key={i}>{t}</li>)}</ul>}
          <span className="pj-fassung-gesten no-print">
            {p.aenderungen.length > ZEIGEN && <button type="button" className="pj-knopf klein wahl" data-anker="projektierung-neue-fassung-alle" aria-expanded={alle} onClick={() => setAlle(!alle)}>{alle ? tt("Weniger zeigen") : `${tt("Alle")} ${p.aenderungen.length} ${tt("zeigen")}`}</button>}
            {onVergleich && <button type="button" className="pj-knopf klein" data-anker="projektierung-neue-fassung-vergleich" onClick={onVergleich}>{tt("Beide Lesungen vergleichen")}</button>}
          </span>
        </div>
        {betroffen.length > 0 && <ul className="pj-abgleich-liste" data-anker="projektierung-neue-fassung-schichten">
          {betroffen.map((s) => (
            <li key={s.schluessel} className="pj-abgleich-zeile" data-anker="projektierung-neue-fassung-schicht" data-stand="abweichung">
              <div className="pj-abgleich-wann">
                <span className="pj-abgleich-tag tnum">{tagDe(s.datum)}</span>
                {s.uhrzeit && <span className="pj-abgleich-zeit tnum">{s.uhrzeit}</span>}
              </div>
              <div className="pj-abgleich-was">
                <span className="pj-abgleich-ort">{s.baustelle || tt("Schicht ohne Bezeichnung")}</span>
                {s.neu.map((satz, i) => <span key={i} className="pj-abgleich-satz">{tt(satz)}</span>)}
                {s.bleibt.length > 0 && <span className="pj-abgleich-plan">{s.bleibt.length} {tt(s.bleibt.length === 1 ? "Abweichung bestand schon vorher." : "Abweichungen bestanden schon vorher.")}</span>}
              </div>
              <div className="pj-abgleich-stand">
                <span className="pj-abgleich-gesten no-print">
                  {oeffneZiel && s.ziel && <button type="button" className="pj-knopf stark" data-anker="projektierung-neue-fassung-wochenplan" onClick={() => oeffneZiel(s.ziel)}>{tt("Im Wochenplan klären")}</button>}
                </span>
              </div>
            </li>))}
        </ul>}
      </div>
    </section>
  );
}
