// ============================================================
//  04.09.2026 (17 h 45) · WILFRID — « ça doit être un rapport soit
//  JOURNALIER soit de la SEMAINE ».
//
//  TROIS écrans doivent le dire : le formulaire qui l'envoie (todo ▸
//  TodoEcke), la lecture de la GF (GfCockpit ▸ Berichte) et celle du
//  Teamleiter (TeamleiterBereich ▸ Koordination). Trois copies de la même
//  paire de chips auraient divergé au premier correctif — c'est exactement
//  ce que dit l'en-tête de `klickbar` (logic.js) pour la même liste vue par
//  deux écrans, et ce que `KOORD_ROLLEN` a vécu le 09.08 en divergeant de la
//  matrice des rôles.
//
//  La DONNÉE vient d'une seule autorité (`berichtPeriode`, logic.js) ; ceci
//  n'en est que la mise en page :
//    · le chip de PÉRIODE — « Tagesbericht » en bleu, « Wochenbericht » en
//      gris (la couleur suit `berichtPeriode`, elle n'est pas décidée ici) ;
//    · à côté, LE TEMPS COUVERT — « 04.09.2026 » pour un jour,
//      « KW 36 · 31.08–06.09.2026 » pour une semaine. Une date seule, sur un
//      rapport de semaine, se lisait comme un rapport du lundi.
//
//  `dim` : dans le bloc ARCHIV, tout est gris — ce qui est rangé ne réclame
//  plus l'œil. Le texte, lui, ne change pas d'un iota.
// ============================================================
import { tt } from "../../../i18n.js";
import { berichtPeriode } from "../logic.js";

export default function BerichtChips({ b, dim = false }) {
  const p = berichtPeriode(b);
  return (<>
    <span className={"kf-chip " + (dim ? "grau" : p.farbe)}>{p.ic} {tt(p.label)}</span>
    <span className={"kf-chip " + (dim ? "grau" : "blau")}>{p.zeitraum}</span>
  </>);
}
