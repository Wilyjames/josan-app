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
