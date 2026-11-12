// ============================================================
//  04.09.2026 (17 h 45) · LE PROPRIÉTAIRE — « ça doit être un rapport soit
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
//  05.09.2026 (09 h 05) · ORDRE DE LE PROPRIÉTAIRE — LE CLASSEMENT SE VOIT SUR LA
//  LIGNE. « neu → gelesen → in Bearbeitung → erledigt » : un lecteur qui
//  reçoit onze rapports doit voir, SANS OUVRIR, lesquels il n'a pas ouverts.
//  Le chip d'état rejoint donc la paire période/temps — au même endroit, par
//  la même autorité (`berichtStatus` + `BERICHT_STATUS_META`, logic.js), pour
//  les cinq listes qui portent déjà ce composant.
//  `status={false}` pour le formulaire d'envoi : un rapport qu'on est en train
//  d'écrire n'a pas encore d'état, et « Neu » y serait un mensonge.
// ============================================================
import { tt } from "../../../i18n.js";
import { berichtPeriode, berichtStatus, berichtStatusMeta } from "../logic.js";

export default function BerichtChips({ b, dim = false, status = true }) {
  const p = berichtPeriode(b);
  const s = berichtStatus(b);
  const sm = berichtStatusMeta(s);
  return (<>
    {status && <span className={"kf-chip " + (dim ? "grau" : sm.farbe)} data-testid="bericht-status">
      {sm.ic} {tt(sm.label)}</span>}
    <span className={"kf-chip " + (dim ? "grau" : p.farbe)}>{p.ic} {tt(p.label)}</span>
    <span className={"kf-chip " + (dim ? "grau" : "blau")}>{p.zeitraum}</span>
  </>);
}
