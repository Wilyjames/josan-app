// FIX-TEAM (ordre de A, 08.11 17:26Z) · L'INSTRUMENT DES PORTES MA : chaque image a son moment et son protocole.
//  ① UHR : l'horloge (Berlin) de chaque écran, celle où son image a été mesurée par le lot qui l'a convertie — LUE dans les
//     TABLEAU / outils des lots, pas inventée. Les données du monde ne changent pas ; seule l'heure de la capture change.
//  ② bureauGeometrie : le bureau se capture au protocole des images dk-*.png — largeur CSS 1285, DPR = largeur du PNG / 1285,
//     hauteur de fenêtre = hauteur du PNG / DPR (la coque Team au bureau tient dans 100vh). Lu dans l'en-tête PNG, image par image.
//  Ancienne géométrie (avant ce module) : 1440 × DPR 1, horloge unique 10:00 → l'app ~7 % plus petite que dk-*.png.
import fs from "node:fs";

export const BUREAU_CSS = 1285;

/** écran (texte de la barre) → horloge ISO (UTC ; Berlin = UTC+1 en novembre) et la source qui la nomme. */
export const UHR = Object.freeze({
  Heute: { iso: "2026-11-09T10:30:00Z", berlin: "lun. 09.11 11:30", quelle: "TABLEAU/MA-DESIGN.md L192 : heute-waehrend = « läuft (11:30) »" },
  Plan: { iso: "2026-11-09T06:30:00Z", berlin: "lun. 09.11 07:30", quelle: "TABLEAU/MA-DESIGN-2.md L122 : « lun. 09.11 07:30 : plan 390 … dk-plan 1285 (×1374/1285) »" },
  Stunden: { iso: "2026-11-09T06:30:00Z", berlin: "lun. 09.11 07:30", quelle: "TABLEAU/MA-DESIGN-2.md L122 : « stunden 390 … dk-stunden » à la même heure" },
  Team: { iso: "2026-11-09T05:30:00Z", berlin: "lun. 09.11 06:30", quelle: "TABLEAU/MA-DESIGN-B1.md L68/L83 et RAPPORTS/MA-DESIGN-B1/RENDU-B1-r6.md : « 05:30:00Z … = 06:30 », avant le pointage (team.png : « Ich bin da »)" },
  Tank: { iso: "2026-11-09T09:00:00Z", berlin: "lun. 09.11 10:00", quelle: "scripts/maquette/captures/b3-app-schirm.cjs (lot B3, Tank) : setFixedTime 09:00Z" },
  Material: { iso: "2026-11-09T09:00:00Z", berlin: "lun. 09.11 10:00", quelle: "scripts/maquette/captures/b3-app-schirm.cjs (lot B3, Material) : setFixedTime 09:00Z" },
});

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
