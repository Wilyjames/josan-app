// ============================================================
//  HOTFIX 4 (#43) — « Die Signatur von Sakra und Bauüberwacher passt nicht
//  auf den Bildschirm ».
//
//  LE FAIT. Après « Hier unterschreiben », l'écran du document amenait le
//  pad à l'œil par `scrollIntoView({ block: "center" })` sur le bloc ENTIER
//  du pad : le bouton « Vor dem Unterschreiben ganz lesen », la feuille de
//  l'original (en paysage, à la largeur du téléphone couché, plus haute que
//  l'écran), la légende, puis le champ du trait et « Unterschrift speichern ».
//  Centrer ce bloc posait la FEUILLE au milieu de l'écran : le champ et le
//  bouton restaient sous la barre d'onglets, ou plus bas encore.
//
//  LA RÈGLE. Ce qu'on amène à l'œil, c'est le champ du trait ET le bouton
//  qui le garde, ensemble, dans la bande que les barres collées laissent
//  libre (l'en-tête en haut, la barre d'onglets en bas). S'ils n'y tiennent
//  pas ensemble, le bouton passe d'abord : on cale le bas du bouton au bas
//  de la bande.
//
//  Le calcul est pur (`padVerschiebung`), le geste (`padInSicht`) mesure le
//  DOM et laisse le navigateur faire défiler, cadre élargi par ses marges.
// ============================================================

/** Le décalage vertical (px CSS) à appliquer au défileur pour poser
 *  `[oben, unten]` dans la bande `[bandOben, bandUnten]`. Positif : on
 *  descend dans le document. Zéro quand tout est déjà dans la bande.
 *  @param ziel  { oben, unten } — le champ et le bouton, en coordonnées d'écran
 *  @param band  { bandOben, bandUnten } — la partie libre de l'écran
 *  @param rand  l'air laissé au bord de la bande
 */
export function padVerschiebung(ziel, band, rand = 8) {
  const oben = Number(ziel && ziel.oben), unten = Number(ziel && ziel.unten);
  const bo = Number(band && band.bandOben), bu = Number(band && band.bandUnten);
  if (![oben, unten, bo, bu].every(Number.isFinite) || unten < oben || bu <= bo) return 0;
  // Déjà entièrement dans la bande : on ne bouge rien.
  if (oben >= bo && unten <= bu) return 0;
  const hoehe = unten - oben;
  // Ils tiennent ensemble : au milieu de la bande.
  if (hoehe + 2 * rand <= bu - bo) return Math.round((oben + unten) / 2 - (bo + bu) / 2);
  // Ils ne tiennent pas : le bouton d'abord, son bas au bas de la bande.
  return Math.round(unten - (bu - rand));
}

const SICHTBAR = (e) => !!e && typeof e.getClientRects === "function" && e.getClientRects().length > 0;

/** La bande libre de l'écran : sous les en-têtes collés, au-dessus de la
 *  barre d'onglets. */
export function sichtBand(doc, win, { kopf = ".mahead,.mainbar", fuss = ".tabbar" } = {}) {
  const hoehe = (win && win.innerHeight) || 0;
  let bandOben = 0, bandUnten = hoehe;
  for (const e of doc.querySelectorAll(kopf)) {
    if (!SICHTBAR(e)) continue;
    const r = e.getBoundingClientRect();
    if (r.top <= 1 && r.bottom > bandOben && r.bottom < hoehe / 2) bandOben = r.bottom;
  }
  for (const e of doc.querySelectorAll(fuss)) {
    if (!SICHTBAR(e)) continue;
    const r = e.getBoundingClientRect();
    if (r.bottom >= hoehe - 1 && r.top < bandUnten && r.top > hoehe / 2) bandUnten = r.top;
  }
  return { bandOben, bandUnten };
}

/** Amène le champ du trait et le bouton « Unterschrift speichern » du bloc
 *  `pad` dans la bande libre. Rend le décalage appliqué (0 : rien bougé). */
export function padInSicht(pad, win = typeof window !== "undefined" ? window : null) {
  if (!pad || !win || typeof pad.querySelector !== "function" || (typeof win.getComputedStyle === "function" && win.getComputedStyle(pad).position === "fixed")) return 0; // B-04 v2 : quer ist das Pad eine fixierte Vollbild-Ansicht, da gibt es nichts zu scrollen
  const teile = [pad.querySelector(".signatur-wrap"), pad.querySelector(".dka-pad-akt")].filter(SICHTBAR);
  if (!teile.length) {
    if (typeof pad.scrollIntoView === "function") pad.scrollIntoView({ block: "center" });
    return 0;
  }
  const rs = teile.map((e) => e.getBoundingClientRect());
  const ziel = { oben: Math.min(...rs.map((r) => r.top)), unten: Math.max(...rs.map((r) => r.bottom)) };
  const band = sichtBand(pad.ownerDocument || win.document, win);
  const d = padVerschiebung(ziel, band);
  if (!d) return 0;
  // Le défilement lui-même reste au navigateur (`scrollIntoView` sait passer
  // par chaque défileur imbriqué ; un défileur deviné ici se trompait, une
  // racine en `overflow-x:hidden` calcule `overflow-y:auto`). Les marges de
  // défilement élargissent le cadre du trait jusqu'au bas du bouton et aux
  // barres collées : centrer ce cadre, c'est centrer le champ et son bouton
  // dans la bande libre ; « end » cale le bas du bouton au bas de la bande.
  const passt = ziel.unten - ziel.oben + 16 <= band.bandUnten - band.bandOben;
  const anker = teile[0], r0 = rs[0];
  anker.style.scrollMarginTop = `${Math.round(band.bandOben + 8)}px`;
  anker.style.scrollMarginBottom = `${Math.round(Math.max(0, ziel.unten - r0.bottom) + ((win.innerHeight || 0) - band.bandUnten) + 8)}px`;
  if (typeof anker.scrollIntoView === "function") anker.scrollIntoView({ block: passt ? "center" : "end" });
  return d;
}

/** NACHTRAG HOTFIX 4 — GARDER le champ et son bouton à l'œil un court moment.
 *
 *  LE FAIT (sonde du 30.10, app réelle, 360 × 740 et 844 × 390) : `padInSicht`
 *  posait le pad et « Unterschrift speichern » dans la bande (100 ms : OK),
 *  puis le contenu AU-DESSUS du pad grandissait encore (la feuille du
 *  lecteur, les blocs du document : +841 px et +945 px), et le bouton
 *  sortait de la bande entre 400 et 1000 ms, sans qu'aucun code ne défile.
 *  Après un trait, le même glissement (50 px).
 *
 *  LA RÈGLE. Pendant `ms` après l'ouverture, et `nachStrich` ms après chaque
 *  trait, chaque changement de mise en page (ResizeObserver) et quelques
 *  contrôles à heure fixe ramènent le champ et le bouton dans la bande.
 *  Jamais pendant un trait. Dès que la personne fait défiler elle-même
 *  (molette, clavier, doigt hors du champ), la garde se tait pour de bon.
 *  Rend la fonction qui arrête la garde.
 */
export function padImBlick(pad, { win = typeof window !== "undefined" ? window : null, ms = 2500, nachStrich = 1200 } = {}) {
  if (!pad || !win) return () => {};
  const doc = pad.ownerDocument || win.document;
  let bis = Date.now() + ms, aus = false, zeichnet = false, raf = 0;
  const uhren = new Set();
  const imFeld = (e) => !!(e && e.target && typeof e.target.closest === "function" && e.target.closest(".signatur-wrap"));
  const pruefen = () => {
    if (aus || zeichnet || Date.now() > bis || raf) return;
    raf = win.requestAnimationFrame(() => { raf = 0; if (!aus && !zeichnet) padInSicht(pad, win); });
  };
  const takt = (liste) => { for (const t of liste) { const id = win.setTimeout(() => { uhren.delete(id); pruefen(); }, t); uhren.add(id); } };
  const ro = typeof win.ResizeObserver === "function" ? new win.ResizeObserver(pruefen) : null;
  if (ro) { ro.observe(doc.documentElement); if (doc.body) ro.observe(doc.body); ro.observe(pad); }
  const stopp = () => {
    if (aus) return;
    aus = true;
    if (ro) ro.disconnect();
    for (const id of uhren) win.clearTimeout(id);
    if (raf) win.cancelAnimationFrame(raf);
    win.removeEventListener("wheel", stopp, true);
    win.removeEventListener("keydown", stopp, true);
    win.removeEventListener("touchstart", beruehrt, true);
    pad.removeEventListener("pointerdown", runter, true);
    win.removeEventListener("pointerup", hoch, true);
    win.removeEventListener("pointercancel", hoch, true);
  };
  function beruehrt(e) { if (!imFeld(e)) stopp(); }
  function runter(e) { if (imFeld(e)) zeichnet = true; }
  function hoch() {
    if (!zeichnet) return;
    zeichnet = false;
    bis = Date.now() + nachStrich;
    takt([60, 300, 700, nachStrich]);
  }
  win.addEventListener("wheel", stopp, { capture: true, passive: true });
  win.addEventListener("keydown", stopp, true);
  win.addEventListener("touchstart", beruehrt, { capture: true, passive: true });
  pad.addEventListener("pointerdown", runter, true);
  win.addEventListener("pointerup", hoch, true);
  win.addEventListener("pointercancel", hoch, true);
  padInSicht(pad, win);
  takt([300, 800, 1500, ms]);
  return stopp;
}
