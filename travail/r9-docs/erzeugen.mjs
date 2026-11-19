// Fabrique les documents INVENTÉS des parcours R9 de la Projektierung (Musterstadt, Beispielheim : aucun vrai plan).
//   node travail/r9-docs/erzeugen.mjs        (depuis la racine du dépôt) → écrit les PDF à côté de ce fichier
// Les Sicherungspläne sortent du plan d'école des bancs (src/modules/projektierung/__tests__/siplaFixture.js) :
// mêmes lignes, posées dans un vrai PDF avec de vraies cases (images), que l'app relit par pdf.js.
import fs from "node:fs";
import { deflateSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { schulfall } from "../../src/modules/projektierung/__tests__/siplaFixture.js";

const HIER = fileURLToPath(new URL(".", import.meta.url));
const SEITE = 64;
function kastenBild(an, rand = 3) {
  const data = new Uint8ClampedArray(SEITE * SEITE * 4).fill(255);
  const punkt = (x, y, r, g, b) => { const k = (y * SEITE + x) * 4; data[k] = r; data[k + 1] = g; data[k + 2] = b; };
  for (let y = 0; y < SEITE; y += 1) for (let x = 0; x < SEITE; x += 1) {
    if (x < rand || y < rand || x >= SEITE - rand || y >= SEITE - rand) punkt(x, y, 0, 0, 0);
    else if (an && (Math.abs(x - y) < 20 || Math.abs(x + y - SEITE) < 20)) punkt(x, y, 0, 0, 200);
  }
  return { width: SEITE, height: SEITE, data };
}
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (bytes) => { let c = 0xffffffff; for (const b of bytes) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function stueck(typ, daten) {
  const kopf = Buffer.from(typ, "ascii"); const laenge = Buffer.alloc(4); laenge.writeUInt32BE(daten.length);
  const summe = Buffer.alloc(4); summe.writeUInt32BE(crc32(Buffer.concat([kopf, daten])));
  return Buffer.concat([laenge, kopf, daten, summe]);
}
function png(bild) {
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(bild.width, 0); ihdr.writeUInt32BE(bild.height, 4); ihdr[8] = 8; ihdr[9] = 6;
  const roh = Buffer.alloc((bild.width * 4 + 1) * bild.height);
  for (let y = 0; y < bild.height; y += 1) Buffer.from(bild.data.buffer, y * bild.width * 4, bild.width * 4).copy(roh, y * (bild.width * 4 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), stueck("IHDR", ihdr), stueck("IDAT", deflateSync(roh)), stueck("IEND", Buffer.alloc(0))]);
}
const druckbar = (t) => String(t).replace(/–/g, "-").replace(/[„“]/g, '"').replace(/[^\x20-\x7EäöüÄÖÜß§°]/g, "");

/** Les pages du plan d'école → un PDF que siplaSeiten() relit. */
export async function siplaPdf(seiten) {
  const doc = await PDFDocument.create();
  const schrift = await doc.embedFont(StandardFonts.Helvetica);
  const an = await doc.embedPng(png(kastenBild(true))); const aus = await doc.embedPng(png(kastenBild(false)));
  const G = 7.5;
  for (const s of seiten) {
    const page = doc.addPage([s.breite, s.hoehe]);
    let y = s.hoehe - 36;
    for (const zeile of s.zeilen) {
      for (const teil of zeile.teile) {
        let x = teil.x0;
        for (const stk of String(teil.text).split(/(\[X\]|\[ \])/).filter((t) => t !== "")) {
          if (stk === "[X]" || stk === "[ ]") { page.drawImage(stk === "[X]" ? an : aus, { x, y: y - 1.5, width: 9, height: 9 }); x += 12; continue; }
          const t = druckbar(stk).replace(/^ +/, "");
          if (t) { page.drawText(t, { x, y, size: G, font: schrift }); x += schrift.widthOfTextAtSize(t, G) + 3; }
        }
      }
      y -= 12;
    }
    for (const b of s.bilder || []) page.drawImage(aus, { x: b.x, y: b.y, width: b.breite, height: b.hoehe });
  }
  return doc.save();
}

/** Une Betra inventée, au plan numéroté de DB InfraGO, avec sa 3.1.1 (Lf 1, Lf 2, Lf 3 et un Wiederholer). */
export async function betraPdf() {
  const zeilen = [
    "Musterregion", "", "Betra Nr. Q12 3456 27", "", "In Kraft ab 15.02.27, 20:00 Uhr", "Außer Kraft ab 07.03.27, 19:00 Uhr", "",
    "Betriebs- und Bauanweisung für Schwellenwechsel im Bahnhof Musterstadt", "",
    "1 Lage der Baustelle, Lageplanskizze", "1.1 Lage der Baustelle", "1.1.1 9999 Bf Musterstadt, Gleis 1 und Gleis 2", "",
    "2 Arbeitszeit, Gleissperrung", "2.1 Arbeitszeit", "vom 15.02.27 um 20:00 Uhr bis zum 07.03.27 um 19:00 Uhr", "",
    "2.2 Dauer der Gleissperrungen / gesperrte Gleise / Weichen", "2.2.1 Bf Musterstadt Gleis 1", "vom 22.02.27, 23:00 Uhr bis 01.03.27, 05:00 Uhr", "- durchgehend", "",
    "3 Geschwindigkeitseinschränkungen und andere Besonderheiten für Zugfahrten",
    "3.1 Standorte der Langsamfahr- und Fahrleitungssignale, Zugbeeinflussung", "3.1.1 Langsamfahrstellen",
    "Vom 22.02.27, 23:00 Uhr bis 01.03.27, 05:00 Uhr:",
    "Züge im durchgehenden Hauptgleis 2 des Bf Musterstadt",
    "von km 5,300 bis km 6,120 (Schutz-Lfst) 820 m - 120 km/h",
    "Standorte der Lf-Signale / PZB-Sicherung:",
    "Lf 1 mit Kennziffer 12 in Regelrichtung Altdorf - Musterstadt in km 4,300 rechts",
    "Lf 2 am Gleis 2 Bahnhof Musterstadt in km 5,300 rechts",
    "Lf 1w m. Kennziffer 12 am Gleis 2 Bahnhof Musterstadt in km 5,722 rechts",
    "Lf 3 am Gleis 2 Bahnhof Musterstadt in km 6,120 rechts",
    "Züge im durchgehenden Hauptgleis 1 der Gegenrichtung des Bf Musterstadt",
    "von km 6,120 bis km 5,300 (Schutz-Lfst) 820 m - 120 km/h",
    "Lf 1 mit Kennziffer 12 in Gegenrichtung Altdorf - Musterstadt in km 7,120 links",
    "Lf 2 Gegenri. Gleis 1 Bahnhof Musterstadt in km 6,120 links",
    "Lf 3 Gegenri. Gleis 1 Bahnhof Musterstadt in km 5,300 links",
    "3.1.2 Aufstellung und Entfernung der Langsamfahrsignale", "Die Aufstellung ist dem zuständigen Mitarbeiter zu bestätigen.", "",
    "Q12 3456 27_XMS_15.02.27-07.03.27_PR_123456 - Seite 1 von 1 -",
  ];
  const doc = await PDFDocument.create(); const schrift = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]); let y = 800;
  for (const z of zeilen) { if (z) page.drawText(druckbar(z), { x: 50, y, size: 10, font: schrift }); y -= 15; }
  return doc.save();
}

/** Les trois documents des parcours. */
export async function alle() {
  return {
    "betra-lf-erfunden.pdf": await betraPdf(),
    // C : le plan d'école tel quel — voie voisine en mesure 5 (Sicherungsposten mit Handschalter), une feuille.
    "sipla-gewoehnlich-erfunden.pdf": await siplaPdf(schulfall({ kopf: { nummer: "XX9-27-00001" } })),
    // B : la voie voisine reçoit une Feste Absperrung (mesure 2), aucune feuille → seul l'Abschnitt 1 FA.
    "sipla-feste-absperrung-erfunden.pdf": await siplaPdf(schulfall({ kopf: { nummer: "XX9-27-00002" }, ngl1: { massnahme: 2 }, tabellen: { v: { agl1: 0, ngl1: 60, ngl2: 0 } } })),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const [name, bytes] of Object.entries(await alle())) { fs.writeFileSync(HIER + name, bytes); console.log(name, bytes.length); }
}
