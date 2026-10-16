// ============================================================
//  P3 · LA COQUE — LES GROUPES DU MENU SE REPLIENT, ET S'EN SOUVIENNENT.
//  29.09.2026 — clause 228 du Wortlaut, section 4A règle 2 du concept :
//  « Les groupes se replient, l'état de repli est mémorisé par appareil
//  (`josan:anzeige`, même doctrine que la taille et la police). Un profil
//  qui voit 62 entrées en voit d'abord 15. »
//
//  CE QUI A ÉTÉ MESURÉ AVANT D'ÉCRIRE (sonde de cascade hors ligne sur la
//  feuille construite, 29.09) : le repli était DÉJÀ CÂBLÉ dans la coque —
//  `.side-grp-h` est un `<button>` qui appelle `setOpenGrp`, la classe
//  `gopen` bascule, le chevron `.grp-caret` est rendu — et la feuille
//  l'annulait, pour tout groupe qui n'est pas la Mitarbeiter-Ansicht :
//
//    .side-grp:not(.mvs-grp) .side-grp-items{max-height:none;overflow:visible}
//    .side-nav .side-grp:not(.mvs-grp) .grp-caret{display:none!important}
//    .side-grp:not(.mvs-grp) .side-grp-h{cursor:default}
//
//  La sonde lit `max-height: none` dans les DEUX états, ouvert et fermé.
//  Le clic sur l'en-tête d'un groupe changeait donc l'état de React et
//  RIEN à l'écran : un geste muet, exactement ce que la maison refuse
//  depuis le 11.08 (« plus de clic en silence »). Le Master voyait ses
//  62 entrées en une colonne, sans aucun moyen d'en replier une seule.
//
//  CE QUE CE FICHIER FAIT, ET CE QU'IL NE FAIT PAS. Il tient l'ÉTAT : quel
//  groupe est ouvert, ce que l'appareil s'en rappelle. Le rendu du repli
//  est dans le bloc `ANKER-P3-COQUE` de `src/styles.js`. Le câblage dans
//  `src/legacy/App.jsx` n'appartient pas à P3 : les structures à changer
//  sont nommées à l'intégrateur dans le rapport, et ce fichier expose
//  l'API qu'il appellera.
//
//  DEUX MODÈLES POSSIBLES, ET POURQUOI CELUI-CI. L'accordéon (`openGrp`,
//  une seule chaîne) n'a qu'un groupe ouvert à la fois : ouvrir PLANUNG
//  referme VERWALTUNG, et rien ne se mémorise. La règle 4A.2 demande que
//  l'appareil se SOUVIENNE de ce qui est replié — donc un choix par
//  groupe, pas un seul groupe élu. Ce fichier tient les deux : une carte
//  de choix EXPLICITES, et un défaut pour tout groupe dont personne n'a
//  rien dit.
//
//  LE DÉFAUT N'EST PAS « TOUT FERMÉ ». Un menu entièrement replié à la
//  première ouverture cacherait l'écran où l'on se trouve. Le défaut est
//  donc : ouvert si le groupe CONTIENT la vue courante, replié sinon.
//  C'est ce qui réalise « 62 entrées, puis 15 » sans jamais masquer le
//  chemin que l'on est en train de parcourir.
// ============================================================
import { UI_LOKAL_KEY } from "../../lib/geraete-schluessel.js";

/** Le champ de `josan:anzeige` où vit le repli. Il n'est PAS dans
 *  `UI_LOKALE_FELDER` : ce n'est pas un réglage de police, et `lokaleAnzeige()`
 *  ne doit pas le remonter dans l'objet `ui` que l'app promène. */
export const GRUPPEN_FELD = "gruppen";

/** Ce que l'appareil garde du repli : `{ [groupe]: true|false }`.
 *  `true` = ouvert, `false` = replié, ABSENT = personne n'a rien dit, donc
 *  le défaut s'applique. Les trois cas sont distincts, et c'est voulu :
 *  « replié par choix » et « replié par défaut » ne se confondent pas, sinon
 *  un jour où le défaut changerait, le choix de quelqu'un changerait avec.
 *  Rend {} si le navigateur refuse le stockage — jamais une exception. */
export function gruppenLesen() {
  try {
    const roh = globalThis.localStorage && globalThis.localStorage.getItem(UI_LOKAL_KEY);
    const o = roh ? JSON.parse(roh) : null;
    const g = o && typeof o === "object" ? o[GRUPPEN_FELD] : null;
    if (!g || typeof g !== "object" || Array.isArray(g)) return {};
    const aus = {};
    for (const k of Object.keys(g)) if (typeof g[k] === "boolean") aus[k] = g[k];
    return aus;
  } catch { return {}; }
}

/** Range le repli sur CET appareil, SANS toucher au reste de la clé.
 *  La lecture-modification-réécriture se fait sur une lecture FRAÎCHE :
 *  écrire l'objet que l'on tenait en mémoire écraserait la police que
 *  l'autre écran vient de changer (leçon « archive hors miroir »).
 *  Rend false si le navigateur refuse — jamais une exception. */
export function gruppenSchreiben(karte) {
  try {
    const roh = globalThis.localStorage.getItem(UI_LOKAL_KEY);
    // BUGS-947 · S187-2 — UNE CLÉ ABÎMÉE EMPÊCHAIT TOUT RANGEMENT, POUR
    // TOUJOURS. Le `JSON.parse` vivait sous le même `try` que l'écriture :
    // un contenu illisible (une écriture coupée, un autre outil passé par
    // là) le faisait lever, la fonction rendait `false`, et le repli des
    // groupes n'était PLUS JAMAIS rangé sur cet appareil — chaque ouverture
    // repartait des 62 entrées dépliées, sans qu'aucun message ne le dise.
    // La lecture est donc isolée : illisible, on repart d'un objet propre.
    //
    // CE QUE ÇA COÛTE, ET C'EST ASSUMÉ : les autres réglages que portait la
    // clé abîmée (la police, par exemple) ne sont pas récupérés — ils ne
    // l'étaient pas davantage avant, puisque personne ne pouvait les lire.
    // Le soin du commentaire ci-dessus — ne jamais écraser ce qu'un autre
    // écran vient d'écrire — tient toujours pour une clé LISIBLE, qui est le
    // cas de tous les jours.
    let frisch = {};
    try { frisch = roh ? JSON.parse(roh) : {}; }
    catch { /* clé abîmée : rien à préserver, on repart propre */ }
    const basis = frisch && typeof frisch === "object" && !Array.isArray(frisch) ? frisch : {};
    const propre = {};
    for (const k of Object.keys(karte || {})) if (typeof karte[k] === "boolean") propre[k] = karte[k];
    globalThis.localStorage.setItem(UI_LOKAL_KEY, JSON.stringify({ ...basis, [GRUPPEN_FELD]: propre }));
    return true;
  } catch { return false; }
}

/** Le groupe qui contient cette vue, dans le menu donné. `null` si aucun.
 *  `nav` est la forme de `NAVG` : [[nom, [[id, libellé, icône], …]], …]. */
export function gruppeVonAnsicht(nav, view) {
  for (const [nom, eintraege] of Array.isArray(nav) ? nav : []) {
    if ((eintraege || []).some((e) => Array.isArray(e) && e[0] === view)) return nom;
  }
  return null;
}

/** Ce groupe est-il déplié ?
 *  ① un choix explicite de l'appareil l'emporte toujours ;
 *  ② sinon, il est ouvert s'il porte la vue courante ;
 *  ③ sinon il est replié — c'est le « 62 entrées, puis 15 ».
 *  Aucun quatrième cas : un groupe sans nom n'est pas ouvert « au cas où ». */
export function istOffen(grp, { gespeichert, nav, view } = {}) {
  const g = gespeichert && typeof gespeichert === "object" ? gespeichert : {};
  if (typeof g[grp] === "boolean") return g[grp];
  return grp != null && grp === gruppeVonAnsicht(nav, view);
}

/** Le geste : replier ou déplier CE groupe. Rend la carte suivante — elle
 *  porte désormais un choix EXPLICITE pour ce groupe, et ne touche à aucun
 *  autre. Le repli d'un groupe n'en referme donc aucun autre : ce n'est plus
 *  un accordéon, et c'est ce que la règle 4A.2 demande.
 *  Fonction PURE : l'écriture est le geste séparé `gruppenSchreiben`, pour
 *  qu'un banc puisse jouer la bascule sans stockage. */
export function umschalten(grp, { gespeichert, nav, view } = {}) {
  const g = gespeichert && typeof gespeichert === "object" ? gespeichert : {};
  return { ...g, [grp]: !istOffen(grp, { gespeichert: g, nav, view }) };
}

/** Combien de groupes sont dépliés, et combien d'entrées cela montre.
 *  Sert à la preuve du « 62 entrées, puis 15 » : le banc le MESURE sur le
 *  menu réel d'un profil au lieu de le recopier d'un document. */
export function sichtbareEintraege(nav, { gespeichert, view } = {}) {
  let gruppen = 0, eintraege = 0, offeneGruppen = 0;
  for (const [nom, liste] of Array.isArray(nav) ? nav : []) {
    gruppen++;
    const auf = istOffen(nom, { gespeichert, nav, view });
    if (auf) { offeneGruppen++; eintraege += (liste || []).length; }
  }
  return { gruppen, offeneGruppen, eintraege, zeilen: gruppen + eintraege };
}
