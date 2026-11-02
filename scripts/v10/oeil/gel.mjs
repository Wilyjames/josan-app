// ============================================================
//  V10 · L'ŒIL — CE QU'UNE CAPTURE A LE DROIT D'ACCUSER.
//
//  03.09.2026 (soir) — K-1755 · LE GEL SE PROUVE AU DECLIC, PAS 700 ms
//  AVANT.
//
//  Le lauf de 16:45:25Z a rendu ROUGE sur anmeldung.tablette.hell
//  (pixels ECART, empreinte 18fa78ca32d0927f) avec L1..L6 TOUTES vertes,
//  et le gel inscrit au rapport disait readyState 4, currentTime 0,
//  paused true, peint « frame », gele true. La piece tranche : cette
//  capture n'est pas l'image zero de rail-bg.mp4 (481 720 pixels
//  differents sur 768x1024 = 61,25 %, boite plein cadre, un homme de
//  voie en orange absent de la reference) — c'est une AUTRE IMAGE DU
//  FILM. Entre le gel et le declic, l'Œil attend `document.fonts.ready`,
//  700 ms, puis mesure les six lois : rien ne reverifiait que la video
//  etait encore a l'arret, et c'est le gel D'AVANT qui etait inscrit.
//
//  LE DOMMAGE EST CHEZ LE VOISIN : ronde.mjs l.349 transforme
//  `pixels === "ECART"` en rouge et l.357 depose `lege("B", {schluessel:
//  "oeil|<cle>|pixels"})` — la ronde ouvrait un konstat de REGRESSION
//  contre l'app pour un desordre de l'instrument. La garde de n426 /
//  K-0085 ne l'arretait pas : elle ne couvre que la cellule NON GELEE
//  (GEL_IMPOSSIBLE -> TROU), et ici le gel se declarait REUSSI.
//
//  LA LOI : un instrument qui n'est pas sur de son image N'ACCUSE PAS.
//  Le gel se lit aux DEUX instants — avant la mesure des lois, et a la
//  seconde du declic ; s'il a derive, la cellule est un TROU.
// ============================================================

/** LE GEL, JUGE AUX DEUX INSTANTS.
 *  @param gelVorher  les etats releves juste apres le gel (avant les lois)
 *  @param gelAmKlick les etats releves a la seconde du declic
 *  @returns {{gelOk:boolean, derive:boolean, grund:string}}
 */
export function gelUrteil(gelVorher = [], gelAmKlick = []) {
  const vorherOk = gelVorher.every((g) => g && g.gele);
  // Une video qui a bouge depuis le gel, ou qui n'est plus gelee au
  // declic : dans les deux cas, l'image photographiee n'est pas celle
  // que le rapport declare.
  const derive = gelAmKlick.some((g) => !g || g.derive_seit_dem_gel || !g.gele);
  const gelOk = vorherOk && !derive;
  return {
    gelOk, derive,
    grund: !vorherOk ? "le gel n'a pas pris (poster photographie, n426/K-0085)"
      : derive ? "la video a BOUGE entre le gel et le declic : l'image photographiee n'est pas celle que le gel declare (K-1755)"
        : "la video etait gelee au gel ET au declic",
  };
}

/** LE MOT DES PIXELS. Il n'y a que la ou le gel a tenu qu'on a le droit
 *  de dire « ECART » — ce mot-la appelle un konstat de REGRESSION chez
 *  la ronde (ronde.mjs l.349/357). Partout ailleurs, c'est un TROU. */
export function pixelWort({ approuver = false, gelOk = false, pixelsIdentiques = null } = {}) {
  if (approuver) return "REFERENCE_POSEE";
  if (!gelOk) return "GEL_IMPOSSIBLE";
  if (pixelsIdentiques === null) return "SANS_REFERENCE";
  return pixelsIdentiques ? "IDENTIQUES" : "ECART";
}

// ============================================================
//  04.09.2026 (correcteur d'instrument, 03h) — K-1857 · UNE APPROBATION
//  NE SE JUGE PAS CONTRE LA REFERENCE QU'ELLE REMPLACE.
//
//  MESURE A LA COMMANDE, ET C'EST ELLE QUI FONDE CETTE FONCTION :
//  `node scripts/v10/oeil/oeil.mjs --serveur --referenz` du 04.09
//  00:56:11Z a POSE ses trois references (manifeste ecrit, approuve_le
//  2026-09-04T00:56:11.654Z, empreintes 1b0c8ff1d77abbef / 88c92bc75e6e1efa
//  / f461ccc631556c4c) — et a rendu ROUGE, exit 1, sur les trois cellules,
//  avec `L1:ok L2:ok L3:ok L4:ok L5:ok L6:ok pixels:REFERENCE_POSEE`.
//
//  LA CAUSE, LUE DANS L'EXPRESSION ELLE-MEME : le terme des pixels valait
//  `gelOk && pixelsIdentiques === false`, et `pixelsIdentiques` se calcule
//  toujours contre le manifeste ANCIEN. Or approuver, c'est precisement
//  declarer que l'image a change et que ce changement est voulu : le seul
//  lauf qui remplace la reference etait donc le seul a ne PAS pouvoir
//  passer au vert. `pixelWort` avait deja tire la lecon de son cote (il
//  rend « REFERENCE_POSEE » et jamais « ECART » sous `approuver`) ; le
//  VERDICT, lui, comparait encore. Deux moities de la meme regle, dont
//  une seule avait ete reparee.
//
//  CE QUE CE ROUGE COUTAIT, ET POURQUOI CE N'ETAIT PAS COSMETIQUE : le
//  geste de cloture que K-1857 prescrit — approuver, puis prouver le vert
//  — rendait exit 1. Un couloir qui lit l'exit code de son approbation
//  conclut a un echec, et la seule sortie « verte » consistait a ne pas
//  approuver du tout : le defaut se defendait lui-meme.
//
//  CE QUI RESTE ROUGE SOUS `approuver`, ET DOIT LE RESTER : une loi
//  cassee (une regression n'entre pas dans un referentiel par la porte de
//  l'approbation), et un gel manque — n426 : approuver une capture non
//  gelee graverait le POSTER dans le referentiel, et c'est le seul geste
//  ou l'erreur serait definitive.
// ============================================================

const LOIS = ["L1", "L2", "L3", "L4", "L5", "L6"];

/** LE VERDICT D'UNE CELLULE. Pur, et joue par un banc — la lecon de
 *  K-1778 : une regle recopiee dans oeil.mjs est une regle sans garde.
 *  @returns {boolean} vrai si la cellule est ROUGE. */
export function zelleRot({ approuver = false, gelOk = false, pixelsIdentiques = null, verdicts = {} } = {}) {
  // Les six lois valent dans TOUS les cas, approbation comprise.
  if (LOIS.some((k) => !verdicts[k])) return true;
  // Approuver : on ne compare pas, on remplace. Seul le gel peut refuser.
  if (approuver) return !gelOk;
  // Mesurer : le mot « ECART » ne se prononce que si le gel a tenu (n426).
  return gelOk && pixelsIdentiques === false;
}
