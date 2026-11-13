// ============================================================
//  CODE NON MONTÉ (FAUTE-A2-modules-05, 13.11.2026) : aucun écran n'importe ce
//  fichier. Ses bancs le jouent seul ; ses promesses ne sont PAS tenues à
//  l'écran par lui. Où vit le vrai code : le vrai repli des groupes est `istGruppeZu` / `menueZuSchalten` de lib/menue.js, appelé par App.jsx (side-grp).
//  ----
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
import { anzeigeStand, anzeigeSchreiben } from "../../lib/geraete-konto.js";import { UI_LOKAL_KEY } from "../../lib/geraete-schluessel.js";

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
    const g = anzeigeStand(globalThis.localStorage)[GRUPPEN_FELD];
    // 22.10.2026 — LA CLÉ NE SE LIT PLUS EN DIRECT. `anzeigeStand` remet
    // `josan:anzeige` en face du compte connecté avant de la rendre.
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
    const propre = {};
    // 22.10.2026 · DÉCISION DE WILFRID, lecture (c) — PAR COMPTE, SUR
    // L'APPAREIL. Ces deux accès lisaient et écrivaient `josan:anzeige` EN
    // DIRECT, sans le compte : au premier rendu qui suit une connexion, le
    // repli du compte PRÉCÉDENT pouvait être lu, et une écriture atterrir
    // dans SA case. Ni droit ni argent — mais le menu de quelqu'un n'est pas
    // le nôtre, et l'autorité est unique : `geraete-konto.js`, elle seule.
    // La relecture FRAÎCHE d'avant (leçon « archive hors miroir ») et la
    // lecture isolée du parse (BUGS-947 · S187-2 : une clé abîmée ne doit
    // plus bloquer le rangement POUR TOUJOURS) vivent désormais chez elle,
    // mot pour mot, une case plus bas.
    //
    // ⚠ LA SONDE, qui n'est pas une coquetterie (S187-2, clause ③). Chez
    // l'autorité, `rohLesen` avale TOUT ce que la lecture lève — le refus du
    // navigateur compris. C'est juste pour l'affichage, mais ici cela dirait
    // `true` sur un poste qui REFUSE de se laisser lire, et un rangement qui
    // se dit réussi sur un magasin muré est le pire des deux mondes. On
    // touche donc la clef une fois, sans rien en faire : abîmée, on continue ;
    // REFUSÉE, cela lève et le `catch` rend `false`, comme avant ce lot.
    globalThis.localStorage.getItem(UI_LOKAL_KEY);
    for (const k of Object.keys(karte || {})) if (typeof karte[k] === "boolean") propre[k] = karte[k];
    return anzeigeSchreiben(globalThis.localStorage, (o) => { o[GRUPPEN_FELD] = propre; return o; });
    /* Elle rend déjà true (rangé) / false (refus) : le `return true` d'avant. */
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
