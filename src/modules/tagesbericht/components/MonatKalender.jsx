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
import { statusLabel } from "../konstanten.js";
import { kwLabel, kwVon, monatsGitter, stundenText } from "../logic.js";
// Design lot 8 : l'état d'un jour et les chiffres d'une semaine vivent dans kalenderZustand.js (partagés avec MiniWoche)
import { tagZustand, wochenZahlen, wocheAnsicht } from "../kalenderZustand.js";
// train11 (demande de la propriétaire, 27.11.2026) : sous tagesbericht:design, la progression d'une semaine compte ce que
//  la semaine montre (wocheAnsicht, comme « Diese Woche ») — un jour posé Feiertag sort des Arbeitstage, un week-end
//  saisi se dit « + 1 am Wochenende ». Clé AUS : wochenZahlen d'hier, mêmes octets.
import { tagesberichtDesignAn } from "../schalter.js";
const designAnSicher = () => { try { return tagesberichtDesignAn() === true; } catch { return false; } };
// M3 · légende (hotfix de la propriétaire, 27.11.2026 ; clé design seule) : le marqueur unique de l'état du jour à la place
//  de ● / ○ / ▶ (Heute garde son filet), le libellé au survol (title), la même légende partout. Clé AUS : mêmes octets.
import { markeVon } from "../legende.js";
import { TagMarke, MarkenLegende } from "./TagMarke.jsx";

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

// M3 · hotfix Monat au téléphone (27.11.2026 ; clé design seule) : l'unité dans son propre <span data-einheit>, pour que la
//  feuille la taise à l'œil quand la grille est étroite (« 8,5 » dans la case, « 42,5 h » et « 5/5 » dans la colonne KW).
//  Le texte reste le même mot pour mot (textContent identique) ; l'étiquette lue et le title gardent « 8,5 Std. ».
//  Clé AUS : ces fonctions ne sont pas appelées, mêmes octets.
function stundenGeteilt(n) {
  const text = stundenText(n);
  const i = text.lastIndexOf(" Std.");
  return i > 0 ? <>{text.slice(0, i)}<span data-einheit="">{text.slice(i)}</span></> : text;
}
function fortschrittGeteilt(erfasst, arbeitstage) {
  return <>{erfasst}<span data-luft=""> </span>/<span data-luft=""> </span>{arbeitstage}<span data-einheit="">{" " + tt("Tage")}</span></>;
}

/** Un jour cliquable, partagé par le calendrier (variante « monat ») et la bande de semaine (« kw »).
 *  Classes : `basis` + tb-monat-tag--<état> (+ --heute) + tb-status-<statut>. */
export function TagKnopf({ variante = "monat", bericht, info, heute, aktiv, onOeffnen, onFokus, onTaste }) {
  const z = tagZustand(bericht, variante === "kw" ? { ...info, imMonat: true } : info, heute);
  const [, m, t] = info.datum.split("-").map(Number);
  const wt = (new Date(Date.UTC(Number(info.datum.slice(0, 4)), m - 1, t)).getUTCDay() + 6) % 7;
  const design = designAnSicher();
  const art = design && !(z.klasse === "leer" && !z.erfasst)
    ? markeVon({ status: z.tag?.status || "", erfasst: z.erfasst, offen: z.offen, feiertag: z.klasse === "feiertag" || !!info.feiertag })
    : null;
  const marke = design ? <span aria-hidden="true" data-marken="ja"><TagMarke art={art} /></span> : <span aria-hidden="true">{marken(z, info.datum, heute)}</span>;
  return (
    <button type="button" className={tagKlassen(variante === "kw" ? "tb-kw-tag" : "tb-monat-tag", z, info.datum, heute)}
      data-datum={info.datum} tabIndex={aktiv ? 0 : -1}
      aria-label={tagAriaLabel(info.datum, z, heute)}
      title={design ? tagAriaLabel(info.datum, z, heute) : undefined}
      data-marke={art || undefined}
      aria-current={info.datum === heute ? "date" : undefined}
      onClick={() => onOeffnen?.(info.datum)}
      onFocus={() => onFokus?.(info.datum)}
      onKeyDown={(e) => onTaste?.(e, info.datum)}>
      {variante === "kw" ? <>
        <strong aria-hidden="true" title={tt(DAYS[wt])}>{tt(DAYS_S[wt])}</strong>
        <span aria-hidden="true">{`${String(t).padStart(2, "0")}.${String(m).padStart(2, "0")}.`}</span>
        {marke}
        {z.tag?.status ? <span aria-hidden="true">{tt(statusLabel(z.tag.status))}</span> : null}
        {z.stunden != null ? <span className="tb-kw-stunden" aria-hidden="true">{stundenText(z.stunden)}</span> : null}
      </> : <>
        <span>{t}</span>
        {marke}
        {z.stunden != null ? <small aria-hidden="true">{design ? stundenGeteilt(z.stunden) : stundenText(z.stunden)}</small> : null}
      </>}
    </button>
  );
}

/** La progression d'une semaine (x / n Tage) et ses heures. Avec `onOeffnen` : un bouton
 *  (colonne KW du calendrier) ; sans : une ligne d'état (en-tête de la bande de semaine). */
export function KwFortschritt({ bericht, woche, heute, onOeffnen }) {
  let w = wochenZahlen(bericht, woche, heute);
  const design = designAnSicher();
  if (design) { const s = wocheAnsicht(bericht, woche[0].datum, heute).summe; w = { ...w, erfasst: s.erfasst, arbeitstage: s.arbeitstage, stunden: s.stunden, zusaetzlich: s.zusaetzlich }; }
  const kw = kwKurz(w.montag);
  const fortschritt = `${w.erfasst} / ${w.arbeitstage} ${tt("Tage")}`;
  const plus = design && w.zusaetzlich > 0 ? `+ ${w.zusaetzlich} ${tt("am Wochenende oder Feiertag")}` : "";
  const satz = `${w.erfasst} ${tt("von")} ${w.arbeitstage} ${tt("Arbeitstagen erfasst")}${plus ? " · " + plus : ""} · ${stundenText(w.stunden)}`;
  if (onOeffnen) return (
    <button type="button" className="tb-knopf" aria-label={`${kw}: ${satz} — ${tt("Woche öffnen")}`} onClick={() => onOeffnen(w.montag)}>
      <span aria-hidden="true">{kw}</span>
      <span className="tb-kw-fortschritt" aria-hidden="true">{design ? fortschrittGeteilt(w.erfasst, w.arbeitstage) : fortschritt}</span>
      <span className="tb-kw-stunden" aria-hidden="true">{design ? stundenGeteilt(w.stunden) : stundenText(w.stunden)}</span>
    </button>
  );
  return (
    <p role="status" aria-label={`${kw}: ${satz}`}>
      <span className="tb-kw-fortschritt" aria-hidden="true">{fortschritt}</span>
      {plus ? <span aria-hidden="true">{plus}</span> : null}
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
      {designAnSicher() ? <MarkenLegende /> : <ul className="tb-legende" aria-label={tt("Legende")}>
        <li><span className="tb-legende-punkt tb-monat-tag--erfasst" aria-hidden="true">●</span> {tt("erfasst")}</li>
        <li><span className="tb-legende-punkt tb-monat-tag--offen" aria-hidden="true">○</span> {tt("offen")}</li>
        <li><span className="tb-legende-punkt tb-monat-tag--heute" aria-hidden="true">▶</span> {tt("heute")}</li>
        <li><span className="tb-legende-punkt tb-monat-tag--we" aria-hidden="true" /> {tt("Wochenende")}</li>
        <li><span className="tb-legende-punkt tb-monat-tag--feiertag" aria-hidden="true" /> {tt("Feiertag")}</li>
        <li><span className="tb-legende-punkt tb-monat-tag--urlaub" aria-hidden="true" /> {tt("Urlaub")}</li>
        <li><span className="tb-legende-punkt tb-monat-tag--krank" aria-hidden="true" /> {tt("Krank")}</li>
        <li><span className="tb-legende-punkt tb-monat-tag--frei" aria-hidden="true" /> {tt("Frei")}</li>
      </ul>}
    </div>
  );
}
