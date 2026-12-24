// ============================================================
//  M13 (04.12) · FORMAT LN, tour 2 — la carte du Postfach (LnPostfach.jsx), sa présentation. Ici (hors de components/ : ce ne sont pas des composants) et non dans LnPostfach :
//  ce fichier-là est figé à 1 308 lignes (banc ln-postfach-breite-1117 : « aucune ligne ajoutée à LnPostfach.jsx »).
// ============================================================
import { Children } from "react";
import { tt } from "../../i18n.js";

/** Les situations rouges et ambre de la pastille (LageChip, LnPostfach.jsx) : une seule liste pour la couleur et le choix. */
export const LAGE_ROT = ["nicht_zugeordnet", "anr_abweichung", "neu_pruefen", "abgelehnt"];
export const LAGE_AMBER = ["zeitraum_unklar", "zeitraum_aus_plan", "modell_unbekannt", "pflicht_offen",
  "zone_offen", "kontrolle_offen", "korrektur_angefordert"];

// ------------------------------------------------------------
//  M13 (04.12) · FORMAT LN, tour 2 (relecture M3 14:12Z, ordre propriétaire : « tout en premium »). PRÉSENTATION SEULE.
//  Une carte du Postfach : UNE rangée de puces essentielles (le Leistungszeitraum, la Quelle, la situation la plus
//  pressante — rouge, puis ambre, sinon la première), le reste replié dans « Details » ; UNE action visible — le premier
//  bouton ACTIF, dans l'ordre d'hier (Öffnen, Zuordnen, Bereit zur Unterschrift, Annehmen, Korrektur, …, Archivieren) —
//  et les autres, dans leur ordre, derrière « … ». Mêmes boutons, mêmes conditions, mêmes titres, mêmes ancres.
// ------------------------------------------------------------
/** La situation montrée dans la rangée essentielle : la plus pressante (rouge, puis ambre), sinon la première. */
export function kernLage(teile) {
  const t = Array.isArray(teile) ? teile : [];
  return t.find((x) => LAGE_ROT.includes(x.code)) || t.find((x) => LAGE_AMBER.includes(x.code)) || t[0] || null;
}
/** La rangée d'actions : le premier bouton actif seul, les autres derrière « … » ; le reste (dialogue) après la rangée. */
export function aktZeile(fragment) {
  const kinder = Children.toArray(fragment.props.children);
  const knoepfe = kinder.filter((k) => k && k.type === "button");
  const sonst = kinder.filter((k) => !(k && k.type === "button"));
  const erst = knoepfe.find((k) => !k.props.disabled) || null;
  // HOTFIX Zuordnung (M3 16:48Z) : un geste de Zuordnung n'est jamais replié — il reste visible à côté de la première action.
  const zu = knoepfe.filter((k) => k !== erst && k.props["data-anker"] === "ln-postfach.zuordnen");
  // 24.12.2026 : « Nächste Handlung: Prüfen, dann annehmen » — le geste nommé se voit, dès qu'il est possible ; avant, il reste derrière « … » avec son motif.
  const an = knoepfe.filter((k) => k !== erst && k.props["data-anker"] === "ln-postfach.annehmen" && !k.props.disabled);
  const weitere = knoepfe.filter((k) => k !== erst && !zu.includes(k) && !an.includes(k));
  return (<>
    <div className="lnp-akt">
      {erst}
      {zu}
      {an}
      {weitere.length > 0 &&
        <details className="lnp-weitere">
          <summary className="btn-ghost lnp-weitere-s" aria-label={tt("Weitere Aktionen")} title={tt("Weitere Aktionen")}>…</summary>
          <div className="lnp-weitere-k">{weitere}</div>
        </details>}
    </div>
    {sonst}
  </>);
}

