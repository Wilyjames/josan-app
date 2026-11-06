// ============================================================
//  LAUF 4 · K9 · UN ÉCHEC NOMME SA CAUSE (Wortlaut 540, concept §4.2).
//
//  Le LAUF 3 écrivait « la colonne du 2026-11-26 n'est plus affichée » pour
//  quatre causes différentes : la session perdue, l'écran quitté, une feuille
//  JosanWahl restée ouverte, le monde. Ici, un rouge relit la page DANS CET
//  ORDRE et rend la PREMIÈRE cause qui manque :
//    1. sitzung  la session est-elle vivante (jeton présent, pas d'écran de connexion) ;
//    2. schirm   l'écran attendu est-il présent (son ancre, ou l'adresse) ;
//    3. schicht  une couche est-elle ouverte par-dessus (feuille JosanWahl,
//                fenêtre de question, voile de chargement) ;
//    4. objekt   l'objet du monde est-il là (l'ancre de l'objet, son libellé).
//  Si les quatre tiennent, la cause est « wert » : tout est là, la valeur lue
//  diffère de l'attendue. C'est alors un vrai écart (classe A ou B, au
//  comparateur), pas un défaut de l'outil.
//
//  La classe proposée au comparateur (concept §4.3) : sitzung, schirm,
//  schicht → I (l'outil) ; objekt → M (le monde) ; wert → « ecart » (le
//  comparateur choisit A ou B en regardant le banc) ; rezept → I.
// ============================================================

export const URSACHEN = Object.freeze(["sitzung", "schirm", "schicht", "objekt", "wert"]);

// 15.10.2026 · `welt` N'EST PAS DANS `URSACHEN`, ET C'EST VOULU : cette liste
// est l'ORDRE DE LA CASCADE que `ursacheBenennen` descend à partir du relevé de
// la page, et le monde ne se lit pas dans un relevé de page. `welt` est une
// cause que le joueur POSE lui-même ; elle n'a besoin que de sa classe. Mon
// premier jet l'avait mise dans la liste et le banc de `ursache` l'a refusée en
// nommant l'ordre — il avait raison, et la cascade reste ce qu'elle décrit.
//
// `welt` — LE MONDE A PARLÉ PENDANT LE GESTE, ET IL A DIT QUELQUE
// CHOSE QUI RETIRE SA VALEUR AU VERDICT. Né du relevé de la fenêtre M4 : le
// journal du module des avis crie `[notif] ohne Empfänger:` par MILLIERS selon
// le jour (0 le 26.11, puis 4 527 à 7 187), avec un `typ` vide. Le code le dit
// lui-même à `notifications/repository.js:1339` : « ne lève aucune erreur :
// elle est simplement livrée à personne. C'est le PIRE CAS, parce que tout
// paraît fonctionner. » Un geste dont le contrôle est NOTIFICATION ne peut pas
// être vert dans un monde qui perd ses avis en silence — et sa classe est M,
// comme `objekt` : ce n'est pas l'instrument qui faute, c'est le monde.
// `umgebung` (journal du 26.11) : la page Chrome a planté sous la pression
// mémoire de la machine. Ni l'app ni la recette : classe I, BLOCKED, et le
// contexte est rouvert au geste suivant (konten.mjs). 06.11.2026 : l'horloge
// du geste qui ne se pose pas dans la page (uhrSetzen) est aussi `umgebung` —
// l'outillage de la page manque, la session n'est pas morte, et seule une
// session morte (le formulaire de connexion à l'écran) se reconnecte.
const KLASSE = { sitzung: "I", schirm: "I", schicht: "I", rezept: "I", nach: "I", umgebung: "I", "verlauf-archiv": "I", objekt: "M", welt: "M", wert: "ecart" };

/**
 * La cause d'un échec, à partir du relevé de la page (voir `befundQuelle`).
 * @param {object} b  { sitzung: { lebt, grund }, schirm: { da, grund }, schicht: { offen, art, anker }, objekt: { da, grund } }
 * @returns {{ ursache: string, klasse: string, grund: string }}
 */
export function ursacheBenennen(b) {
  const s = (b && b.sitzung) || {};
  if (s.lebt !== true) return { ursache: "sitzung", klasse: KLASSE.sitzung, grund: s.grund || "session non lue" };
  const sc = (b && b.schirm) || {};
  if (sc.da !== true) return { ursache: "schirm", klasse: KLASSE.schirm, grund: sc.grund || "écran attendu absent" };
  const c = (b && b.schicht) || {};
  if (c.offen === true) return { ursache: "schicht", klasse: KLASSE.schicht, grund: `couche ouverte : ${c.art || "?"}${c.anker ? ` (${c.anker})` : ""}` };
  const o = (b && b.objekt) || {};
  if (o.da !== true) return { ursache: "objekt", klasse: KLASSE.objekt, grund: o.grund || "objet du monde absent" };
  return { ursache: "wert", klasse: KLASSE.wert, grund: (b && b.wert && b.wert.grund) || "tout est présent, la valeur lue diffère de l'attendue" };
}

export const klasseVon = (ursache) => KLASSE[ursache] || "I";
