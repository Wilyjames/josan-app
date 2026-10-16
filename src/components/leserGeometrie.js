// ============================================================
//  08.10.2026 · Wortlaut 475 — LA GÉOMÉTRIE DU LECTEUR, SANS DOM.
//
//  Le lecteur plein écran (`DokumentLeser.jsx`) montre la feuille à une
//  ÉCHELLE `s`, en pixels d'écran par point PDF, posée en (x, y) dans sa
//  fenêtre. Tout ce qui se calcule sur ces trois nombres vit ici, pur : les
//  deux zooms des boutons, la borne du pinçage, le point qui reste sous les
//  doigts, et la feuille qui ne s'échappe pas de la fenêtre. Un fichier de
//  composant qui exporterait aussi ces fonctions perdrait le rechargement à
//  chaud (voir `vorlageFeld.js`) ; et un banc les mesure sans navigateur.
// ============================================================

/** Les deux zooms des boutons.
 *    BREITE  la feuille prend toute la largeur de l'écran : c'est l'échelle
 *            qui se lit ligne à ligne ;
 *    SEITE   la feuille entière tient dans l'écran, largeur et hauteur.
 *  HOEHE est l'ouverture d'une feuille COUCHÉE sur un téléphone DEBOUT : la
 *  feuille prend la hauteur de l'écran et se lit en glissant de gauche à
 *  droite (mesuré le 08.10 à 375 px : à la largeur de l'écran, une ligne du
 *  Leistungsnachweis ne fait que 7,5 pixels). AUTO choisit entre HOEHE et
 *  BREITE selon l'appareil. FREI est l'échelle qu'un pinçage a laissée. */
export const LESER_ZOOM = Object.freeze({ AUTO: "auto", BREITE: "breite", SEITE: "seite", HOEHE: "hoehe", FREI: "frei" });

/** L'agrandissement le plus fort : 6 pixels par point, une ligne de 8 points
 *  y fait 48 pixels. Au delà, on ne lit pas mieux, on se perd. */
export const LESER_MAX_SKALA = 6;

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/** L'échelle d'un zoom de bouton pour une fenêtre `{ w, h }` et une feuille de
 *  `pdfBreite` sur `pdfHoehe` points, ou 0 si l'une des tailles manque. */
export function leserSkala(modus, fenster, pdfBreite, pdfHoehe) {
  const w = num(fenster && fenster.w), h = num(fenster && fenster.h);
  const B = num(pdfBreite), H = num(pdfHoehe);
  if (!(w > 0) || !(h > 0) || !(B > 0) || !(H > 0)) return 0;
  const m = leserModus(modus, fenster, B, H);
  if (m === LESER_ZOOM.SEITE) return Math.min(w / B, h / H);
  if (m === LESER_ZOOM.HOEHE) return Math.max(w / B, h / H);
  return w / B;
}

/** Le zoom que AUTO désigne : la hauteur de l'écran pour une feuille couchée
 *  sur un appareil debout, la largeur de l'écran sinon. */
export function leserModus(modus, fenster, pdfBreite, pdfHoehe) {
  if (modus !== LESER_ZOOM.AUTO) return modus;
  const hochkant = num(fenster && fenster.h) > num(fenster && fenster.w);
  return hochkant && leserQuer(pdfBreite, pdfHoehe) ? LESER_ZOOM.HOEHE : LESER_ZOOM.BREITE;
}

/** Les bornes du pinçage : jamais plus petit que la feuille entière (on ne
 *  perd pas la feuille dans un coin), jamais plus que `LESER_MAX_SKALA` — SAUF
 *  si l'un des zooms d'ouverture va déjà plus loin, car le pinçage ne doit
 *  jamais rabattre ce que le lecteur vient de montrer tout seul.
 *
 *  BUGS-947 · S032-1 — LE PLAFOND OUBLIAIT LE ZOOM `HOEHE`. Il comptait
 *  `LESER_MAX_SKALA` et l'échelle `BREITE`, pas celle de `HOEHE` — qui est
 *  pourtant l'ouverture que `AUTO` choisit pour une feuille COUCHÉE sur un
 *  appareil DEBOUT (`leserModus`). Quand `h / H` dépassait le plafond, le
 *  lecteur s'ouvrait donc au-dessus de `max`, et le PREMIER pinçage de
 *  l'utilisateur rabattait la feuille d'un coup — mesuré sur une feuille de
 *  200 × 100 points à 375 × 812 px : ouverture 8,12, plafond 6, saut de 2,12
 *  au premier doigt posé. Il faut un rapport fenêtre/page extrême pour le
 *  voir, mais le geste est alors franchement cassé : on pince pour agrandir
 *  et la feuille RÉTRÉCIT.
 *
 *  CE N'EST PAS UNE DIGUE QUI MONTE. `LESER_MAX_SKALA` vaut toujours 6, et
 *  rien ne permet de pincer plus loin qu'avant. La ligne d'origine accordait
 *  déjà ce même égard à `BREITE` : l'oubli portait sur `HOEHE` seule, et le
 *  plafond redevient simplement cohérent avec les échelles que le lecteur
 *  emploie lui-même pour ouvrir. */
export function leserGrenzen(fenster, pdfBreite, pdfHoehe) {
  const min = leserSkala(LESER_ZOOM.SEITE, fenster, pdfBreite, pdfHoehe);
  const breite = leserSkala(LESER_ZOOM.BREITE, fenster, pdfBreite, pdfHoehe);
  const hoehe = leserSkala(LESER_ZOOM.HOEHE, fenster, pdfBreite, pdfHoehe);
  return { min, max: Math.max(LESER_MAX_SKALA, breite, hoehe) };
}

export function leserBegrenzen(s, grenzen) {
  const g = grenzen || { min: 0, max: LESER_MAX_SKALA };
  return Math.min(g.max, Math.max(g.min, num(s)));
}

/** La position de la feuille, retenue dans la fenêtre : plus petite que la
 *  fenêtre sur un axe, elle s'y centre ; plus grande, aucun bord vide ne
 *  s'ouvre entre elle et le cadre. */
export function leserKlemmen({ x, y, s }, fenster, pdfBreite, pdfHoehe) {
  const w = num(fenster && fenster.w), h = num(fenster && fenster.h);
  const W = num(pdfBreite) * num(s), H = num(pdfHoehe) * num(s);
  const achse = (p, innen, aussen) => (innen <= aussen ? (aussen - innen) / 2 : Math.min(0, Math.max(aussen - innen, num(p))));
  return { x: achse(x, W, w), y: achse(y, H, h), s: num(s) };
}

/** Le zoom autour d'un point de la fenêtre (le milieu des deux doigts, ou la
 *  souris) : le point de la feuille qui était sous lui y reste. */
export function leserZoomUm({ x, y, s }, s1, punkt) {
  const s0 = num(s) || 1;
  const px = num(punkt && punkt.x), py = num(punkt && punkt.y);
  const cx = (px - num(x)) / s0, cy = (py - num(y)) / s0;
  return { x: px - cx * s1, y: py - cy * s1, s: s1 };
}

/** La vue d'un zoom de bouton : l'échelle, la feuille calée en haut (on lit
 *  depuis l'en-tête), centrée sur l'axe où elle est plus petite. */
export function leserAnsicht(modus, fenster, pdfBreite, pdfHoehe) {
  const s = leserSkala(modus, fenster, pdfBreite, pdfHoehe);
  return leserKlemmen({ x: 0, y: 0, s }, fenster, pdfBreite, pdfHoehe);
}

/** La feuille est-elle plus large que haute ? Un Leistungsnachweis l'est :
 *  sur un téléphone en portrait, il se lit mieux l'appareil couché. */
export function leserQuer(pdfBreite, pdfHoehe) {
  return num(pdfBreite) > num(pdfHoehe);
}

/** BUGS-947 · JOSAN-V2-F23 — L'INDEX DE PAGE, RAMENÉ DANS LA LISTE.
 *
 *  `DokumentLeser` garde la page courante dans un `useState`, borné À
 *  L'INITIALISATION seulement. Quand l'hôte repasse une liste de pages PLUS
 *  COURTE — une version relue du document, un aperçu qui se vide, le passage
 *  d'un Leistungsnachweis de trois feuilles à un d'une seule — l'index reste
 *  celui d'avant. `liste[idx]` rend alors `undefined`, la feuille devient
 *  `null`, et `seite.bild` lève au rendu : le lecteur plein écran disparaît
 *  sur un écran blanc, au moment précis où quelqu'un allait signer.
 *
 *  La borne se pose donc À L'USAGE, pas seulement à la naissance. Une liste
 *  vide rend 0 — le lecteur a sa propre porte pour ce cas (il DIT que
 *  l'original manque, clause 449), et un index négatif ne doit jamais
 *  voyager. Un index absurde (NaN, négatif, non entier) retombe sur la
 *  première page : on montre la première feuille, jamais rien.
 */
export function leserSeiteSicher(idx, laenge) {
  const n = Math.max(0, Math.floor(num(laenge)));
  const letzte = Math.max(0, n - 1);
  const i = Math.floor(num(idx));
  if (!(i > 0)) return 0;
  return Math.min(i, letzte);
}
