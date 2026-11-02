// ============================================================
//  04.09.2026 — RONDE 8, K-1928 · LE JUGEMENT DE LA LOI DU POUCE,
//  SORTI DE LA PHRASE ET MIS EN FONCTION PURE.
//
//  LE DEFAUT REPARE ICI (constat schirm|l2-rend-vert-sur-zero-cible-
//  mesuree, mesure par COMPARAISON DE LAUFS, pas par lecture de code) :
//  la loi du pouce rendait une assertion VERTE quand elle n'avait mesure
//  AUCUNE cible. Au lauf de la ronde 8, a9-r10-durchfuehrung @ handy390
//  rendait « 0 fautif(s) juge(s) sur 0 brut(s) » = OUI, et
//  a9-r19-rentabilitaet @ handy390 « 0 fautif(s) sur 1 brut(s) » = OUI.
//  Les MEMES assertions portaient 21 puis 17 bruts (r10) et 23 puis 16
//  (r19) aux rondes 3 et 5. Ce n'est pas l'app qui a change de forme :
//  c'est la sonde qui n'avait plus rien devant elle.
//
//  POURQUOI LE COMPTE « BRUT » NE SUFFISAIT PAS. `fautifs_roh_nb` ne
//  compte QUE les elements dont la boite brute passe SOUS 44 px. Zero
//  brut peut donc vouloir dire deux choses opposees : « trente cibles,
//  toutes assez grandes » (un vrai vert) ou « aucune cible du tout »
//  (une absence de mesure). Les deux rendaient OUI. On compte desormais
//  les CIBLES EXAMINEES (`ziele_nb`), et c'est ce compte-la qui decide
//  s'il y avait matiere a juger.
//
//  TROIS ETATS, JAMAIS DEUX (meme doctrine que K-1713 pour le lauf
//  entier, « un vert sans sonde jouee n'est pas un vert ») :
//    OUI         — des cibles ont ete mesurees, aucune n'est trop petite
//    NON         — des cibles ont ete mesurees, au moins une est fautive
//    SANS MESURE — il n'y avait pas de quoi juger ; ce n'est PAS un vert,
//                  et la phrase dit combien de cibles on ATTENDAIT.
//
//  Une fonction pure, pour qu'un banc au depot puisse la mettre en
//  defaut sans navigateur — l'instrument se prouve comme l'app.
// ============================================================

/** Le nombre de cibles qu'un ecran de travail doit au moins offrir pour
 *  que la loi du pouce ait un objet. Un ecran de l'application rendu au
 *  telephone porte toujours, au minimum, la bascule du menu. */
export const ZIELE_MINDESTENS = 1;

/**
 * Le verdict de L2 sur une mesure d'ecran.
 *
 * @param {object} L2 la mesure rendue par MESURE_ECRAN : `fautifs`,
 *        `hors_cible`, `fautifs_roh_nb`, `ziele_nb`, `regel`.
 * @param {object} [opts] `erwartetMindestens` (combien de cibles la sonde
 *        attendait sur CET ecran), `wo` (le nom de l'ecran et de la taille).
 * @returns {{ok:boolean, zustand:"OUI"|"NON"|"SANS MESURE", grund:string|null,
 *            ziele:number|null, phrase:string}}
 */
export function l2Urteil(L2 = {}, opts = {}) {
  const attendu = Number.isFinite(opts.erwartetMindestens) && opts.erwartetMindestens > 0
    ? Math.round(opts.erwartetMindestens) : ZIELE_MINDESTENS;
  const fautifs = Array.isArray(L2.fautifs) ? L2.fautifs : [];
  const horsCible = Array.isArray(L2.hors_cible) ? L2.hors_cible : [];
  const roh = Number.isFinite(L2.fautifs_roh_nb) ? L2.fautifs_roh_nb : 0;
  const ziele = Number.isFinite(L2.ziele_nb) ? L2.ziele_nb : null;
  const regel = L2.regel || "cible effective : le <label> qui active, sinon l'element (Q22, 02.09.2026)";

  // Le compte se dit TOUJOURS en entier : cibles examinees, bruts sous
  // 44 px, fautifs juges, hors cible. Un chiffre qui baisse parce que
  // l'instrument a change d'avis ne prouve rien — les quatre se relisent.
  const compte = `${ziele === null ? "?" : ziele} cible(s) interactive(s) MESUREE(S)`
    + ` (attendu : au moins ${attendu}), ${roh} brut(s) sous 44 px,`
    + ` ${fautifs.length} fautif(s) juge(s), ${horsCible.length} hors cible (doigt traversant)`;
  const echantillon = JSON.stringify(fautifs.slice(0, 6).map((f) => ({
    t: f.texte, px: f.px, el: f.element_wh, c: f.classe,
  })));

  if (ziele === null) {
    return {
      ok: false, zustand: "SANS MESURE", ziele: null,
      grund: "l'instrument n'a pas compte ses cibles : cette mesure vient d'un lauf d'avant K-1928",
      phrase: `SANS MESURE — L2 (loi du pouce, ${regel}) : l'instrument n'a pas compte ses cibles ;`
        + ` un verdict rendu sans ce compte ne se distingue pas d'une absence de mesure. ${compte}`,
    };
  }
  if (ziele < attendu) {
    return {
      ok: false, zustand: "SANS MESURE", ziele,
      grund: `aucune cible a juger : ${ziele} mesuree(s) pour ${attendu} attendue(s)`,
      phrase: `SANS MESURE — L2 (loi du pouce, ${regel}) : la sonde n'a mesure AUCUNE cible en nombre suffisant,`
        + ` un vert obtenu sur zero objet n'est pas une preuve (K-1928). ${compte}`,
    };
  }
  const ok = fautifs.length === 0;
  return {
    ok, zustand: ok ? "OUI" : "NON", ziele, grund: ok ? null : `${fautifs.length} cible(s) sous 44 px`,
    phrase: `L2 : toute cible interactive fait >=44px (loi du pouce, ${regel}) — ${compte} ;`
      + ` fautifs : ${echantillon}`,
  };
}
