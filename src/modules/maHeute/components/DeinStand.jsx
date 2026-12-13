// ============================================================
//  Z1 · HOTFIX 5 (13.12.2026) — « DEIN STAND » : le Zwilling du Mitarbeiter, en mots de chantier.
//  Clé `ma:zwilling_einfach_1213`, AUS par défaut. Fiche : docs/schalter/ma-zwilling-einfach-1213.md.
//
//  La propriétaire, sur la capture de Heute (390 px) : « chez les Mitarbeiter on parle de Funktionen, Abläufe,
//  Vertretung ? Tu vas le perdre… il ne faut pas le faire fuir avec des choses ultra compliquées. »
//  Décision de Z1 : pour le Mitarbeiter, le Zwilling est simplement SON point du jour. Aucun mot de bureau
//  (ni Funktion, ni Ablauf, ni Vertretung, ni Profil, ni Regelkreis, ni Kette).
//
//  AN :
//   · la carte « Mein digitaler Zwilling · keine Funktion » (MeinZwillingPlatz) et la bande/le tiroir « Zwilling »
//     (raccord7/MaZwilling) ne sont plus montés pour le Mitarbeiter ;
//   · « Dein Stand » se pose sous l'en-tête de Heute, avec au plus trois lignes, dans cet ordre :
//       1. sa prochaine Schicht — SEULEMENT si l'en-tête ne la montre pas déjà ;
//       2. la seule chose à faire maintenant, avec son bouton (la première ligne, la plus pressante, de la liste de
//          Heute : la même source que « Noch offen / Für dich », aucune lecture de plus) ;
//       3. « Alles erledigt » — SEULEMENT si la liste de Heute ne le dit pas déjà.
//     Sur Heute, l'en-tête montre toujours la Schicht et la liste dit toujours « Nichts offen » : la carte ne montre donc
//     que la ligne 2, et disparaît quand il n'y a rien à faire (aucun doublon).
//   · Aucun montant, aucune Krankmeldung détaillée : la ligne vient de la liste de Heute, qui n'en porte pas.
//  AUS : rien (Heute d'aujourd'hui au caractère près).
// ============================================================
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { IC } from "../../ma-design/icons.jsx";

export const MA_EINFACH_SCHALTER = "ma:zwilling_einfach_1213";
export function maEinfachAn() {
  try { return schalterAn(MA_EINFACH_SCHALTER) === true; } catch { return false; }
}

/** Les mots de bureau qu'un Mitarbeiter ne lit jamais sur cette carte (le banc les cherche). */
export const BUERO_WOERTER = Object.freeze(["Funktion", "Ablauf", "Abläufe", "Vertretung", "Profil", "Regelkreis", "Kette", "Zwilling", "Büro"]);

/** Aucun montant sur cette carte : les morceaux du sous-texte qui portent un montant tombent (« KA-118 · 68,40 € … »). */
const BETRAG = /€|\bEUR\b/;
export function ohneBetrag(sub) {
  return String(sub || "").split(" · ").map((x) => x.trim()).filter((x) => x && !BETRAG.test(x)).join(" · ");
}
const Ic = ({ n }) => <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: IC[n] || "" }} />;
const TON = {
  jetzt: { "--c": "var(--st-warn)", "--c-s": "var(--mx-warn-fl, var(--st-warn-fl))" },
  ok: { "--c": "var(--st-ok)", "--c-s": "var(--mx-ok-fl, var(--st-ok-fl))" },
  plan: { "--c": "var(--st-info)", "--c-s": "var(--mx-info-fl)" },
};

/**
 * @param {{ jetzt?: { verb:string, sub?:string, due?:string, dueKlasse?:string, zahl?:number, tuer?:Function } | null,
 *           schicht?: { text:string, onPlan?:Function } | null, erledigt?: boolean, nurLesen?: boolean }} props
 *   `schicht` : null quand l'en-tête la montre déjà ; `erledigt` : true seulement si rien d'autre ne le dit à l'écran.
 */
export function DeinStandKarte({ jetzt = null, schicht = null, erledigt = false, nurLesen = false }) {
  if (nurLesen) return null;
  const zeilen = [];
  if (schicht && schicht.text) zeilen.push(
    <div key="schicht" className="mx-task" data-anker="dein-stand.schicht">
      <span className="mx-tic" style={TON.plan}><Ic n="plan" /></span>
      <span className="mx-tx"><b>{tt("Nächste Schicht")}</b><small>{schicht.text}</small></span>
    </div>);
  if (jetzt && jetzt.verb) {
    const inhalt = (<>
      <span className="mx-tic" style={jetzt.icStil || TON.jetzt}><Ic n={jetzt.ic && IC[jetzt.ic] ? jetzt.ic : "flag"} /></span>
      <span className="mx-tx"><b>{jetzt.zahl ? `${jetzt.zahl} ` : ""}{tt(jetzt.verb)}</b>{ohneBetrag(jetzt.sub) ? <small>{ohneBetrag(jetzt.sub)}</small> : null}</span>
      {jetzt.due ? <span className={jetzt.dueKlasse || "mx-due"}>{tt(jetzt.due)}</span> : null}</>);
    zeilen.push(typeof jetzt.tuer === "function"
      ? <button key="jetzt" type="button" className="mx-task" data-anker="dein-stand.jetzt" onClick={jetzt.tuer}>{inhalt}</button>
      : <div key="jetzt" className="mx-task" data-anker="dein-stand.jetzt">{inhalt}</div>);
  } else if (erledigt) zeilen.push(
    <div key="ok" className="mx-task" data-anker="dein-stand.erledigt">
      <span className="mx-tic" style={TON.ok}><Ic n="check" /></span>
      <span className="mx-tx"><b>{tt("Alles erledigt")}</b></span>
    </div>);
  if (!zeilen.length) return null;   // rien d'utile : la carte ne parle pas
  return (
    <section className="mx-card" data-anker="dein-stand" aria-label={tt("Dein Stand")}>
      <div className="mx-sec-h"><h3>{tt(jetzt && jetzt.verb ? "Jetzt dran" : "Dein Stand")}</h3></div>
      {zeilen.slice(0, 3)}
    </section>
  );
}

export default DeinStandKarte;   // audit-schirm-rendu : chaque écran a un composant par défaut, peint sans poison
