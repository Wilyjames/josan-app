// ============================================================
//  LAUF 3 · 08.10.2026 — LES DEUX REFUS D'UN AIGUILLAGE PAR SOUS-FAIT.
//
//  Un recours aiguillé sur le sous-fait du geste (`g.params.was`,
//  _vt2609-l3-recours.mjs) a deux façons de ne pas jouer, et elles ne disent
//  PAS la même chose :
//
//    ① LE SOUS-FAIT N'A PAS DE NOM — aucun motif de la table ne reconnaît la
//      phrase, ou deux la reconnaissent. Le refus nomme la phrase et les
//      sous-faits connus : c'est la TABLE qui manque, pas la recette.
//
//    ② LE SOUS-FAIT A UN NOM ET PAS DE CORPS — une phrase née avec le
//      Drehbuch v3 que personne n'a encore écrite. Le refus nomme le
//      sous-fait : c'est un fait qui attend sa main, et le pupitre peut le
//      compter.
//
//  L'ancien refus (« jour 2026-11-26 non couvert par cette sonde manuelle »)
//  les confondait tous les deux avec un troisième qui n'existe plus : la
//  recette ne savait pas dans quelle fenêtre elle tournait. Un refus exige son
//  motif, et le motif doit nommer la bonne chose ([[refus-motif-obligatoire]],
//  [[cause-de-l-inconnu-se-distingue]]).
//
//  Ce module n'ouvre aucune page : il ne fait que rendre un verdict.
// ============================================================
import { gesteErgebnis } from "./_vt2609-kampagne.mjs";

/** ① Le sous-fait n'a pas de nom (aucun motif, ou deux). Le motif vient du
 *  câblage (`g.params.grund`), qui l'a écrit en nommant les candidats. */
export function sousFaitInconnu(o, g, rezept) {
  const p = g.params || {};
  return gesteErgebnis(o, g, "BLOCKED", { was: null, code: p.code || "sous_fait_inconnu", kandidaten: p.kandidaten || [] },
    p.grund || `${rezept} n'a pas de sous-fait pour cette phrase, et le câblage n'a pas écrit son motif — à reprendre dans SOUS_FAITS (_vt2609-l3-recours.mjs)`);
}

/** ② Le sous-fait a un nom et pas de corps dans cette recette. */
export function sansCorps(o, g, rezept, quoi) {
  const p = g.params || {};
  const was = quoi || p.was;
  return gesteErgebnis(o, g, "BLOCKED", { was, corps: false, phase: p.phase || null, abschnitt: p.abschnitt || null },
    `le sous-fait « ${was} » de ${rezept} est NOMMÉ et son corps n'est pas écrit : cette phrase est née avec le Drehbuch v3 et aucune main ne l'a encore jouée à l'écran. Ce n'est pas un jour non couvert — la recette sait exactement quel fait lui manque (concept §9 phase 0 point 5).`);
}

// ============================================================
//  08.10.2026 (LAUF 3, soir) — ③ LE TROISIÈME REFUS : LE GESTE MANQUE.
//
//  Les deux refus ci-dessus parlent d'un geste QU'ON A. Il manquait le cas où
//  la recette n'en a aucun, et c'est celui qui se taisait : les trois recettes
//  NOMMÉES du Statistiker cherchaient leur geste par un identifiant écrit
//  (`x.id === "2026-10-05|statistiker|1"`), et deux d'entre elles enchaînaient
//  sur `if (!g) return;`. Sur le Drehbuch v3 cet identifiant ne se produit
//  plus : la recette rendait la main AVANT d'ouvrir un écran, et le geste
//  sortait du lauf SANS AUCUN VERDICT — ni BLOCKED, ni FAIL, rien.
//
//  Un silence est pire qu'un refus : un refus se compte et se lit, un silence
//  passe pour un geste qui n'existait pas. `sousFaktGeste` est la seule porte
//  par laquelle une recette à un seul sous-fait va chercher son geste, et elle
//  rend toujours quelque chose — le geste, ou un verdict nommé pour chacun de
//  ceux qu'elle a reçus ([[refus-motif-obligatoire]],
//  [[une-porte-rend-son-acte]], [[cause-de-l-inconnu-se-distingue]]).
//
//  QUATRE MANQUES, QUATRE MOTIFS DIFFÉRENTS, et ils ne disent pas la même
//  chose :
//    ① aucun geste reçu            → le câblage ne lui en conduit aucun ;
//    ② un geste sans sous-fait     → la table ne reconnaît pas sa phrase ;
//    ③ un geste à un AUTRE sous-fait → il est nommé et son corps manque ici ;
//    ④ deux gestes au même sous-fait → choix_ambigu, on n'en prend pas un
//      dans l'ombre.
//  Et les gestes EXCÉDENTAIRES ne se perdent pas parce que le bon a été
//  trouvé : chacun reçoit son verdict avant que la recette ne joue.
// ============================================================

/** Le geste d'un sous-fait, dans une recette qui n'en porte qu'un.
 *
 *  @param {object} o        le pupitre de la sonde
 *  @param {object[]} gesten tout ce que `gestenLesen()` a rendu
 *  @param {string} rezept   le nom de la recette, pour les motifs
 *  @param {string} was      le sous-fait que son corps sait jouer
 *  @param {(kandidaten:object[], quoi:string, nommer:Function)=>object} eindeutigFn
 *         la règle « deux objets ne se tranchent pas » (_vt2609-l3-recours.mjs
 *         #eindeutig), passée par l'appelant pour que ce module reste sans
 *         dépendance vers le sol et puisse se jouer à sec.
 *  @returns {object|null}   le geste, ou `null` après avoir posé les verdicts */
export function sousFaktGeste(o, gesten, rezept, was, eindeutigFn) {
  const liste = [].concat(gesten || []).filter(Boolean);
  if (!liste.length) {
    // Il n'y a pas de geste à qui rendre un verdict : le refus s'écrit donc
    // sur la sonde. Une ligne rouge que le pupitre lit vaut mieux qu'un
    // `return` que personne ne voit.
    if (o && typeof o.ok === "function") {
      o.ok(false, `${rezept} : le câblage ne lui a conduit AUCUN geste — son motif de FAMILIEN `
        + `(spielen.mjs) ne reconnaît plus la phrase du cahier, ou le cahier ne la porte plus. `
        + `Rien n'a été ouvert : ce n'est pas un défaut de l'application, c'est un aiguillage à reprendre.`);
    }
    return null;
  }
  const porteurs = liste.filter((x) => (x.params || {}).was === was);
  const autres = liste.filter((x) => !porteurs.includes(x));
  if (!porteurs.length) {
    for (const g of liste) {
      const p = g.params || {};
      if (!p.was) sousFaitInconnu(o, g, rezept); else sansCorps(o, g, rezept, p.was);
    }
    return null;
  }
  const e = eindeutigFn(porteurs, `geste « ${was} » de ${rezept}`, (x) => x.id);
  if (!e.ok) {
    for (const g of porteurs) gesteErgebnis(o, g, "BLOCKED", { was, code: e.code }, e.grund);
    for (const g of autres) {
      const p = g.params || {};
      if (!p.was) sousFaitInconnu(o, g, rezept); else sansCorps(o, g, rezept, p.was);
    }
    return null;
  }
  for (const g of autres) {
    const p = g.params || {};
    if (!p.was) sousFaitInconnu(o, g, rezept); else sansCorps(o, g, rezept, p.was);
  }
  return e.wahl;
}
