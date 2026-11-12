// FIX-TEAM (ordre de A, 08.11 17:26Z) · L'INSTRUMENT DES PORTES MA : chaque image a son moment et son protocole.
//  ① UHR : l'horloge (Berlin) de chaque écran ET de chaque vue (téléphone / bureau), celle où son image a été mesurée par le lot qui l'a convertie — LUE dans les
//     TABLEAU / outils des lots, pas inventée. Les données du monde ne changent pas ; seule l'heure de la capture change.
//  ② bureauGeometrie : le bureau se capture au protocole des images dk-*.png — largeur CSS 1285, DPR = largeur du PNG / 1285,
//     hauteur de fenêtre = hauteur du PNG / DPR (la coque Team au bureau tient dans 100vh). Lu dans l'en-tête PNG, image par image.
//  Ancienne géométrie (avant ce module) : 1440 × DPR 1, horloge unique 10:00 → l'app ~7 % plus petite que dk-*.png.
import fs from "node:fs";

export const BUREAU_CSS = 1285;

/** écran (texte de la barre) → vue ("390" : l'image du téléphone, aussi pour le sombre ; "bureau" : dk-*.png) → horloge ISO
 *  (UTC ; Berlin = UTC+1 en novembre) et la source qui la nomme. Correction d'A (17:41Z) : l'horloge dépend de l'écran ET de
 *  la vue — dk-heute n'est pas au moment de heute-waehrend. */
const u = (iso, berlin, quelle) => Object.freeze({ iso, berlin, quelle });
export const UHR = Object.freeze({
  Heute: Object.freeze({
    "390": u("2026-11-09T10:30:00Z", "lun. 09.11 11:30", "TABLEAU/MA-DESIGN.md L192 : heute-waehrend = « läuft (11:30) »"),
    bureau: u("2026-11-09T05:40:00Z", "lun. 09.11 06:40", "dk-heute = état « vor » : TABLEAU/MA-DESIGN.md L192 « vor (lun. 09.11 06:40) » ; FIX-HEUTE scripts/fix-heute/sonde-woche-glocke.cjs L21 (06:40+01:00, bureau 1285 × 1,069 : 4,72 %, relayé par A 17:41Z)"),
  }),
  Plan: Object.freeze({
    "390": u("2026-11-09T06:30:00Z", "lun. 09.11 07:30", "TABLEAU/MA-DESIGN-2.md L122 : « lun. 09.11 07:30 : plan 390 »"),
    bureau: u("2026-11-09T06:30:00Z", "lun. 09.11 07:30", "TABLEAU/MA-DESIGN-2.md L122 : « dk-plan 1285 (×1374/1285) », même heure"),
  }),
  Stunden: Object.freeze({
    "390": u("2026-11-09T06:30:00Z", "lun. 09.11 07:30", "TABLEAU/MA-DESIGN-2.md L122 : « stunden 390 »"),
    bureau: u("2026-11-09T06:30:00Z", "lun. 09.11 07:30", "TABLEAU/MA-DESIGN-2.md L122 : « dk-stunden », même heure"),
  }),
  Team: Object.freeze({
    "390": u("2026-11-09T05:30:00Z", "lun. 09.11 06:30", "TABLEAU/MA-DESIGN-B1.md L68 et RAPPORTS/MA-DESIGN-B1/RENDU-B1-r6.md : « 05:30:00Z … = 06:30 », avant le pointage (team.png : « Ich bin da »)"),
    bureau: u("2026-11-09T05:30:00Z", "lun. 09.11 06:30", "TABLEAU/MA-DESIGN-B1.md L83 : « remesurer Team 390 + bureau (coque-team.cjs … 2026-11-09T05:30:00Z) »"),
  }),
  Tank: Object.freeze({
    "390": u("2026-11-09T09:00:00Z", "lun. 09.11 10:00", "scripts/maquette/captures/b3-app-schirm.cjs (lot B3, Tank) : setFixedTime 09:00Z"),
    bureau: u("2026-11-09T09:00:00Z", "lun. 09.11 10:00", "scripts/maquette/captures/b3-app-schirm.cjs (lot B3) : une seule horloge pour le téléphone et le bureau"),
  }),
  Material: Object.freeze({
    "390": u("2026-11-09T09:00:00Z", "lun. 09.11 10:00", "scripts/maquette/captures/b3-app-schirm.cjs (lot B3, Material) : setFixedTime 09:00Z"),
    bureau: u("2026-11-09T09:00:00Z", "lun. 09.11 10:00", "scripts/maquette/captures/b3-app-schirm.cjs (lot B3) : une seule horloge pour le téléphone et le bureau"),
  }),
});

/** L'horloge d'une case de la porte : vue "bureau" → celle de dk-*.png ; "390" et "sombre 390" → celle de l'image du téléphone. */
export function uhrFuer(ecran, vue) { return UHR[ecran][vue === "bureau" ? "bureau" : "390"]; }

/** Largeur et hauteur d'un PNG, lues dans son en-tête IHDR (octets 16–23). */
export function pngGroesse(datei) {
  const fd = fs.openSync(datei, "r");
  try {
    const b = Buffer.alloc(24); fs.readSync(fd, b, 0, 24, 0);
    if (b.toString("ascii", 12, 16) !== "IHDR") throw new Error("pas un PNG : " + datei);
    return { breite: b.readUInt32BE(16), hoehe: b.readUInt32BE(20) };
  } finally { fs.closeSync(fd); }
}

/** Le protocole de capture du bureau pour une image dk-*.png : { w: 1285, dpr, h }. */
export function bureauGeometrie(datei) {
  const { breite, hoehe } = pngGroesse(datei);
  const dpr = breite / BUREAU_CSS;
  return { w: BUREAU_CSS, dpr, h: Math.round(hoehe / dpr) };
}

// ── T-LOGO (décision de le propriétaire 18:07Z, relayée par A : « je garde josan cockpit ») ─────────────────────────────────────
// Au bureau, le logo de la barre latérale diffère de l'image, et c'est voulu. Masque de CETTE SEULE ZONE : un rectangle,
// identique dans l'image et dans la capture (pixels de dk-*.png, même échelle que la capture), rempli de la même couleur des
// deux côtés. Le 390 n'a pas de barre : jamais masqué. Le rapport donne le chiffre BRUT et le chiffre MASQUÉ.
// Rectangle : l'emplacement du logo, sous le bord haut de la barre et au-dessus de la première entrée (« Heute », y ≈ 95 dans
// dk-*.png) — logo de l'image « J JOSAN » x 27–140, y 23–57.
export const LOGO_MASKE = Object.freeze({ x: 16, y: 10, w: 220, h: 78, farbe: [12, 24, 40] });
// GARDE de surface : la zone du logo et rien d'autre. Un masque plus grand, hors de la barre (x > 250) ou qui mord sur la
// navigation (y > 92) est REFUSÉ — un masque ne sert jamais à faire passer autre chose que le logo.
export const LOGO_MASKE_MAX = Object.freeze({ flaeche: 18000, rechts: 250, unten: 92 });

/** Lève une erreur si le masque dépasse la zone du logo. */
export function pruefeMaske(m) {
  const ok = m && m.w > 0 && m.h > 0 && m.x >= 0 && m.y >= 0 && m.w * m.h <= LOGO_MASKE_MAX.flaeche
    && m.x + m.w <= LOGO_MASKE_MAX.rechts && m.y + m.h <= LOGO_MASKE_MAX.unten;
  if (!ok) throw new Error(`masque refusé (T-LOGO) : ${JSON.stringify(m)} dépasse la zone du logo ${JSON.stringify(LOGO_MASKE_MAX)}`);
  return m;
}

/** Copie `ein` vers `aus` (PNG) avec le rectangle du masque rempli de sa couleur ; vérifie le masque d'abord. */
export function maskeAnwenden(PNG, ein, aus, m = LOGO_MASKE) {
  pruefeMaske(m);
  const png = PNG.sync.read(fs.readFileSync(ein));
  for (let y = m.y; y < Math.min(png.height, m.y + m.h); y++) for (let x = m.x; x < Math.min(png.width, m.x + m.w); x++) {
    const i = (y * png.width + x) * 4; png.data[i] = m.farbe[0]; png.data[i + 1] = m.farbe[1]; png.data[i + 2] = m.farbe[2]; png.data[i + 3] = 255;
  }
  fs.writeFileSync(aus, PNG.sync.write(png));
  return aus;
}
