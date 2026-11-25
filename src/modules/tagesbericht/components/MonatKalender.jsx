// ============================================================
//  TAGESBERICHT · LE CALENDRIER DU MOIS (lot A5, Stufe A).
//  La grille de `monatsGitter` (lundi d'abord), un bouton par jour avec sa
//  classe d'état (tb-monat-tag--*), ● erfasst · ○ offen · ▶ heute, et à
//  droite la colonne KW : progression (x / n Tage) et heures de la semaine.
//  Clavier : flèches (jour ± 1, semaine ± 1), Pos1/Ende (début/fin de
//  semaine), Entrée ou Espace ouvre le jour. Un seul jour est dans l'ordre
//  de tabulation (tabindex mobile), comme une grille ARIA.
//  Les règles de calcul sont celles de logic.js (A2) : tagStatusKlasse
//  (tag, datum, feiertage, heute, { zuordnungen }) et kwUebersicht(bericht,
//  datum, heute) ; si l'une manquait, ce fichier retombe sur les fonctions
//  du contrat (§5) avec la même règle.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { DAYS, DAYS_S, berlinTagPlus, formatFuer, heuteIso } from "../../../lib/dates.js";
import { STATUS_OHNE_BERICHT, statusLabel } from "../konstanten.js";
import * as L from "../logic.js";
import { kwLabel, kwVon, monatsGitter, periodenKennzahlen, stundenText, tagErfasst, tagStunden } from "../logic.js";

/** Les suffixes d'état que la feuille connaît (contrat §4). */
const ZUSTAENDE = ["erfasst", "offen", "heute", "we", "feiertag", "urlaub", "krank", "frei", "leer"];
const ZUSTAND_TEXT = {
  erfasst: "erfasst", offen: "offen", heute: "", we: "Wochenende", feiertag: "Feiertag",
  urlaub: "Urlaub", krank: "Krank", frei: "Frei", leer: "",
};

/** « KW 48 » : le numéro seul (kwVon rend { kw, jahr, von, bis, tage }). */
function kwKurz(datum) {
  const w = kwVon(datum);
  if (w && typeof w === "object" && w.kw != null) return `KW ${w.kw}`;
  return String(kwLabel(datum) || "").split(" · ")[0];
}

/** Le premier jour d'affectation de la personne (avant : hors Soll). */
function erstesAb(bericht) {
  const ab = (bericht?.zuordnungen || []).map((z) => z.gueltig_ab).filter(Boolean).sort();
  return ab[0] || null;
}

/** Le Tag rendu par le serveur pour une date, ou null. */
function tagVon(bericht, datum) {
  return (bericht?.tage || []).find((t) => t.datum === datum) || null;
}

/** L'état d'un jour de la grille : suffixe de classe, saisi, ouvert, heures.
 *  `tagStatusKlasse(tag, datum, null, heute, { zuordnungen })` de logic.js décide
 *  (null = fériés RP calculés par logic.js) ; sinon la même règle ici : statut
 *  d'absence > férié > saisi > aujourd'hui > week-end > ouvert (passé, dans le Soll) > vide. */
function tagZustand(bericht, info, heute) {
  const tag = tagVon(bericht, info.datum);
  const erfasst = !!(tag && tagErfasst(tag));
  const stunden = tag ? tagStunden(tag) : null;
  let klasse = null;
  if (typeof L.tagStatusKlasse === "function") {
    const k = String(L.tagStatusKlasse(tag, info.datum, null, heute, { zuordnungen: bericht?.zuordnungen || null }) || "")
      .replace(/^tb-monat-tag--/, "");
    if (ZUSTAENDE.includes(k)) klasse = k;
  }
  if (!klasse) {
    const ab = erstesAb(bericht);
    const status = tag?.status || null;
    if (status && (STATUS_OHNE_BERICHT.includes(status) || status === "feiertag")) klasse = status;
    else if (info.feiertag) klasse = "feiertag";
    else if (erfasst) klasse = "erfasst";
    else if (heute && info.datum === heute) klasse = "heute";
    else if (info.wochenende) klasse = "we";
    else if (heute && info.datum < heute && (!ab || info.datum >= ab)) klasse = "offen";
    else klasse = "leer";
  }
  if (info.imMonat === false && klasse !== "erfasst") klasse = "leer";
  return { klasse, erfasst, offen: klasse === "offen", tag, stunden };
}

/** Les chiffres d'une semaine : kwUebersicht(bericht, montag, heute).kennzahlen si logic.js l'a,
 *  sinon periodenKennzahlen sur les jours de la semaine. `arbeitstage` = lundi–vendredi
 *  sans les fériés de la grille : le dénominateur de « x / n Tage ». */
function wochenZahlen(bericht, woche, heute) {
  const montag = woche[0].datum, sonntag = woche[6].datum;
  let k = null;
  if (typeof L.kwUebersicht === "function") { const u = L.kwUebersicht(bericht, montag, heute); k = u ? (u.kennzahlen || u) : null; }
  if (!k) k = periodenKennzahlen(bericht?.tage || [], montag, sonntag, { heute, zuordnungen: bericht?.zuordnungen || [] });
  const arbeitstage = woche.filter((d) => !d.wochenende && !d.feiertag).length;
  return { erfasst: Number(k?.erfasst) || 0, stunden: Number(k?.stunden) || 0, arbeitstage, montag };
}

/** « Dienstag, 24. November 2026 ». */
function langesDatum(iso) {
  const [j, m, t] = String(iso).split("-").map(Number);
  const d = new Date(Date.UTC(j, m - 1, t));
  const monat = formatFuer("de-DE", { month: "long", timeZone: "UTC" }).format(d);
  return `${tt(DAYS[(d.getUTCDay() + 6) % 7])}, ${t}. ${tt(monat)} ${j}`;
}

/** L'étiquette lue par un lecteur d'écran pour un jour. */
function tagAriaLabel(datum, z, heute) {
  const teile = [langesDatum(datum)];
  if (z.tag?.status) teile.push(tt(statusLabel(z.tag.status)));
  if (ZUSTAND_TEXT[z.klasse] && !(z.tag?.status && statusLabel(z.tag.status) === ZUSTAND_TEXT[z.klasse])) teile.push(tt(ZUSTAND_TEXT[z.klasse]));
  if (z.stunden != null) teile.push(stundenText(z.stunden));
  if (datum === heute) teile.push(tt("heute"));
  return teile.join(" · ");
}

/** Les classes d'un jour (case de calendrier ou tuile de semaine). */
function tagKlassen(basis, z, datum, heute) {
  return [...new Set([basis, "tb-monat-tag--" + z.klasse, datum === heute ? "tb-monat-tag--heute" : "",
    z.tag?.status ? "tb-status-" + z.tag.status : ""].filter(Boolean))].join(" ");
}

/** Les marques visibles : ▶ heute, ● erfasst, ○ offen. */
function marken(z, datum, heute) {
  return (datum === heute ? "▶" : "") + (z.erfasst ? "●" : z.offen ? "○" : "");
}

/** Le mois montré : `jahr`/`monat` tels quels s'ils sont valides ; sinon (props absentes) le mois d'un
 *  `monat` « AAAA-MM », de `heute`, ou d'aujourd'hui à Berlin — jamais une date invalide. */
function monatBezug(jahr, monat, heute) {
  const j = Number(jahr), m = Number(monat);
  if (jahr != null && jahr !== "" && Number.isInteger(j) && Number.isInteger(m) && m >= 1 && m <= 12) return [jahr, monat];
  const ref = /^\d{4}-(0[1-9]|1[0-2])$/.test(String(monat || "")) ? String(monat)
    : /^\d{4}-\d{2}-\d{2}$/.test(String(heute || "")) ? String(heute) : heuteIso();
  return [Number(ref.slice(0, 4)), Number(ref.slice(5, 7))];
}

const SCHRITT = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

/** Un jour cliquable, partagé par le calendrier (variante « monat ») et la bande de semaine (« kw »).
 *  Classes : `basis` + tb-monat-tag--<état> (+ --heute) + tb-status-<statut>. */
export function TagKnopf({ variante = "monat", bericht, info, heute, aktiv, onOeffnen, onFokus, onTaste }) {
  const z = tagZustand(bericht, variante === "kw" ? { ...info, imMonat: true } : info, heute);
  const [, m, t] = info.datum.split("-").map(Number);
  const wt = (new Date(Date.UTC(Number(info.datum.slice(0, 4)), m - 1, t)).getUTCDay() + 6) % 7;
  return (
    <button type="button" className={tagKlassen(variante === "kw" ? "tb-kw-tag" : "tb-monat-tag", z, info.datum, heute)}
      data-datum={info.datum} tabIndex={aktiv ? 0 : -1}
      aria-label={tagAriaLabel(info.datum, z, heute)}
      aria-current={info.datum === heute ? "date" : undefined}
      onClick={() => onOeffnen?.(info.datum)}
      onFocus={() => onFokus?.(info.datum)}
      onKeyDown={(e) => onTaste?.(e, info.datum)}>
      {variante === "kw" ? <>
        <strong aria-hidden="true" title={tt(DAYS[wt])}>{tt(DAYS_S[wt])}</strong>
        <span aria-hidden="true">{`${String(t).padStart(2, "0")}.${String(m).padStart(2, "0")}.`}</span>
        <span aria-hidden="true">{marken(z, info.datum, heute)}</span>
        {z.tag?.status ? <span aria-hidden="true">{tt(statusLabel(z.tag.status))}</span> : null}
        {z.stunden != null ? <span className="tb-kw-stunden" aria-hidden="true">{stundenText(z.stunden)}</span> : null}
      </> : <>
        <span>{t}</span>
        <span aria-hidden="true">{marken(z, info.datum, heute)}</span>
        {z.stunden != null ? <small aria-hidden="true">{stundenText(z.stunden)}</small> : null}
      </>}
    </button>
  );
}

/** La progression d'une semaine (x / n Tage) et ses heures. Avec `onOeffnen` : un bouton
 *  (colonne KW du calendrier) ; sans : une ligne d'état (en-tête de la bande de semaine). */
export function KwFortschritt({ bericht, woche, heute, onOeffnen }) {
  const w = wochenZahlen(bericht, woche, heute);
  const kw = kwKurz(w.montag);
  const fortschritt = `${w.erfasst} / ${w.arbeitstage} ${tt("Tage")}`;
  const satz = `${w.erfasst} ${tt("von")} ${w.arbeitstage} ${tt("Arbeitstagen erfasst")} · ${stundenText(w.stunden)}`;
  if (onOeffnen) return (
    <button type="button" className="tb-knopf" aria-label={`${kw}: ${satz} — ${tt("Woche öffnen")}`} onClick={() => onOeffnen(w.montag)}>
      <span aria-hidden="true">{kw}</span>
      <span className="tb-kw-fortschritt" aria-hidden="true">{fortschritt}</span>
      <span className="tb-kw-stunden" aria-hidden="true">{stundenText(w.stunden)}</span>
    </button>
  );
  return (
    <p role="status" aria-label={`${kw}: ${satz}`}>
      <span className="tb-kw-fortschritt" aria-hidden="true">{fortschritt}</span>
      <span aria-hidden="true">{" · "}</span>
      <span className="tb-kw-stunden" aria-hidden="true">{stundenText(w.stunden)}</span>
    </p>
  );
}

/**
 * @param {{ bericht:object|null, jahr:number, monat:number, heute:string, fokusDatum?:string,
 *           onTagOeffnen:(datum:string)=>void, onKwOeffnen?:(montag:string)=>void }} props
 */
export default function MonatKalender({ bericht, jahr: jahrProp, monat: monatProp, heute, fokusDatum, onTagOeffnen, onKwOeffnen }) {
  const [jahr, monat] = monatBezug(jahrProp, monatProp, heute);
  const gitter = monatsGitter(jahr, monat) || [];
  const alle = gitter.flat().map((d) => d.datum);
  const imMonat = gitter.flat().filter((d) => d.imMonat).map((d) => d.datum);
  const start = [fokusDatum, heute].find((d) => d && imMonat.includes(d)) || imMonat[0] || alle[0];
  const [fokus, setFokus] = useState(start);
  const aktiv = alle.includes(fokus) ? fokus : start;
  const wurzel = useRef(null);
  const perTaste = useRef(false);

  useEffect(() => {
    // Seulement après une flèche : au montage, la page ne vole pas le focus.
    if (!perTaste.current) return;
    perTaste.current = false;
    const knopf = wurzel.current?.querySelector?.(`[data-datum="${aktiv}"]`);
    if (knopf && typeof knopf.focus === "function") knopf.focus();
  }, [aktiv]);

  function taste(e, datum) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTagOeffnen?.(datum); return; }
    let ziel = null;
    if (SCHRITT[e.key]) ziel = berlinTagPlus(datum, SCHRITT[e.key]);
    else if (e.key === "Home" || e.key === "End") {
      const woche = gitter.find((w) => w.some((d) => d.datum === datum));
      if (woche) ziel = e.key === "Home" ? woche[0].datum : woche[6].datum;
    }
    if (!ziel) return;
    e.preventDefault();
    if (!alle.includes(ziel)) return;   // hors de la grille : on reste (◀ ▶ changent de mois)
    perTaste.current = true;
    setFokus(ziel);
  }

  const monatsText = `${tt(formatFuer("de-DE", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(jahr, monat - 1, 1))))} ${jahr}`;

  return (
    <div className="tb-monat" ref={wurzel}>
      <table role="grid" aria-label={tt("Kalender") + " " + monatsText}>
        <thead>
          <tr className="tb-monat-kopf">
            {DAYS_S.map((d, i) => <th key={d} scope="col" abbr={tt(DAYS[i])}>{tt(d)}</th>)}
            <th scope="col" abbr={tt("Kalenderwoche")}>{tt("KW")}</th>
          </tr>
        </thead>
        <tbody>
          {gitter.map((woche) => (
            <tr key={woche[0].datum}>
              {woche.map((info) => (
                <td key={info.datum} role="gridcell" aria-selected={info.datum === aktiv}>
                  <TagKnopf bericht={bericht} info={info} heute={heute} aktiv={info.datum === aktiv}
                    onOeffnen={onTagOeffnen} onTaste={taste}
                    onFokus={(d) => { if (d !== aktiv) setFokus(d); }} />
                </td>
              ))}
              <td className="tb-kw-seite" role="gridcell">
                <KwFortschritt bericht={bericht} woche={woche} heute={heute} onOeffnen={(montag) => onKwOeffnen?.(montag)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="tb-legende" aria-label={tt("Legende")}>
        <li><span className="tb-legende-punkt tb-monat-tag--erfasst" aria-hidden="true">●</span> {tt("erfasst")}</li>
        <li><span className="tb-legende-punkt tb-monat-tag--offen" aria-hidden="true">○</span> {tt("offen")}</li>
        <li><span className="tb-legende-punkt tb-monat-tag--heute" aria-hidden="true">▶</span> {tt("heute")}</li>
        <li><span className="tb-legende-punkt tb-monat-tag--we" aria-hidden="true" /> {tt("Wochenende")}</li>
        <li><span className="tb-legende-punkt tb-monat-tag--feiertag" aria-hidden="true" /> {tt("Feiertag")}</li>
        <li><span className="tb-legende-punkt tb-monat-tag--urlaub" aria-hidden="true" /> {tt("Urlaub")}</li>
        <li><span className="tb-legende-punkt tb-monat-tag--krank" aria-hidden="true" /> {tt("Krank")}</li>
        <li><span className="tb-legende-punkt tb-monat-tag--frei" aria-hidden="true" /> {tt("Frei")}</li>
      </ul>
    </div>
  );
}
