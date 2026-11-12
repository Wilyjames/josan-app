// ============================================================
//  L'ARCHIVE D'UN POSTFACH — un vrai fichier .zip, sans dépendance obligée.
//  Wortlaut n°189 : « Le Baustellen-Postfach doit pouvoir être téléchargeable
//  ainsi que le Fahrzeug-Postfach. »
//
//  CE QUI A ÉTÉ TROUVÉ DANS node_modules (relevé du 11.09.2026) : deux
//  bibliothèques zip sont présentes, et AUCUNE des deux n'est déclarée dans
//  `package.json` —
//    · `jszip@3.10.1`  : dépendance d'`exceljs` ;
//    · `fflate@0.8.3`  : dépendance de `jspdf`, que le moteur PDF de la maison
//                        charge déjà en import dynamique (`lib/export/pdf.js`).
//  `fflate` est la bonne : minuscule, ESM, `zipSync` synchrone, et elle vit
//  derrière le MÊME paquet que le PDF — tant que la maison produit des PDF,
//  elle est là. On la prend, en import DYNAMIQUE comme jsPDF (aucun poids
//  dans le bundle principal — la contrainte « 200 Mitarbeiter » de pdf.js).
//
//  ET POURQUOI IL Y A QUAND MÊME UN ÉCRIVAIN ICI. Une dépendance transitive
//  peut disparaître à la première montée de version de `jspdf`, sans une
//  ligne de diff chez nous. Un bouton de téléchargement qui ne télécharge
//  rien est le pire des défauts : il a l'air de marcher. `zipStore` est donc
//  un écrivain ZIP complet, en clair (méthode 0, « stored »), qui ne dépend
//  de rien — c'est lui qui sert si l'import échoue, et c'est lui que le banc
//  mesure. Le contenu d'un Postfach est fait de JPEG et de PDF, déjà
//  compressés : ce que la compression y gagnerait est de l'ordre du pour cent.
//
//  Les deux chemins rendent un `Uint8Array` qui commence par « PK\x03\x04 ».
// ============================================================

// ------------------------------------------------------------
//  CRC-32 (IEEE 802.3) — la table est construite une fois, à la demande.
// ------------------------------------------------------------
let TABELLE = null;
function crcTabelle() {
  if (TABELLE) return TABELLE;
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  TABELLE = t;
  return t;
}

export function crc32(daten) {
  const t = crcTabelle();
  let c = 0xFFFFFFFF;
  for (let i = 0; i < daten.length; i += 1) c = t[(c ^ daten[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

/** L'heure au format MS-DOS que le ZIP attend (deux mots de 16 bits). */
export function dosZeit(d = new Date()) {
  const x = d instanceof Date && !isNaN(d) ? d : new Date();
  const jahr = Math.max(1980, x.getFullYear());
  return {
    zeit: ((x.getHours() & 31) << 11) | ((x.getMinutes() & 63) << 5) | ((x.getSeconds() / 2) & 31),
    datum: (((jahr - 1980) & 127) << 9) | (((x.getMonth() + 1) & 15) << 5) | (x.getDate() & 31),
  };
}

const enc = (s) => new TextEncoder().encode(String(s == null ? "" : s));

/**
 *  L'écrivain ZIP « stored » — aucune compression, aucune dépendance.
 *  `dateien` = { "nom.ext": Uint8Array, … }. Rend un `Uint8Array`.
 *
 *  Un nom est toujours écrit en UTF-8, avec le drapeau de langue (bit 11)
 *  posé : sans lui, un « Übergabeprotokoll.pdf » s'ouvre en mojibake sous
 *  Windows. Aucun Zip64 : un Postfach ne fait pas 4 Go, et prétendre le
 *  contraire serait une promesse qu'on ne tient pas.
 */
export function zipStore(dateien, jetzt = new Date()) {
  const eintraege = Object.entries(dateien || {})
    .filter(([n, d]) => n && d && d.length !== undefined);
  const { zeit, datum } = dosZeit(jetzt);
  const lokal = [];
  const zentral = [];
  let offset = 0;

  for (const [name, roh] of eintraege) {
    const daten = roh instanceof Uint8Array ? roh : new Uint8Array(roh);
    const nb = enc(name);
    const crc = crc32(daten);

    const lh = new Uint8Array(30 + nb.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034B50, true);       // PK\x03\x04
    lv.setUint16(4, 20, true);               // version needed
    lv.setUint16(6, 0x0800, true);           // bit 11 : nom en UTF-8
    lv.setUint16(8, 0, true);                // méthode 0 = stored
    lv.setUint16(10, zeit, true);
    lv.setUint16(12, datum, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, daten.length, true);    // compressed = uncompressed
    lv.setUint32(22, daten.length, true);
    lv.setUint16(26, nb.length, true);
    lv.setUint16(28, 0, true);               // pas de champ « extra »
    lh.set(nb, 30);

    const ch = new Uint8Array(46 + nb.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014B50, true);       // PK\x01\x02
    cv.setUint16(4, 20, true);               // version made by
    cv.setUint16(6, 20, true);               // version needed
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, zeit, true);
    cv.setUint16(14, datum, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, daten.length, true);
    cv.setUint32(24, daten.length, true);
    cv.setUint16(28, nb.length, true);
    cv.setUint32(42, offset, true);          // où commence l'en-tête local
    ch.set(nb, 46);

    lokal.push(lh, daten);
    zentral.push(ch);
    offset += lh.length + daten.length;
  }

  const zentralLaenge = zentral.reduce((s, b) => s + b.length, 0);
  const ende = new Uint8Array(22);
  const ev = new DataView(ende.buffer);
  ev.setUint32(0, 0x06054B50, true);         // PK\x05\x06
  ev.setUint16(8, eintraege.length, true);
  ev.setUint16(10, eintraege.length, true);
  ev.setUint32(12, zentralLaenge, true);
  ev.setUint32(16, offset, true);

  const stuecke = [...lokal, ...zentral, ende];
  const gesamt = stuecke.reduce((s, b) => s + b.length, 0);
  const out = new Uint8Array(gesamt);
  let p = 0;
  for (const b of stuecke) { out.set(b, p); p += b.length; }
  return out;
}

/**
 *  L'archive d'un Postfach. Prend `fflate` si elle répond (compression réelle),
 *  retombe sur l'écrivain de la maison sinon. Ne jette jamais pour une raison
 *  de bibliothèque : une archive « stored » est une archive valable.
 */
export async function zipBauen(dateien, jetzt = new Date()) {
  try {
    const m = await import("fflate");
    if (m && typeof m.zipSync === "function") {
      const roh = {};
      for (const [n, d] of Object.entries(dateien || {}))
        roh[n] = d instanceof Uint8Array ? d : new Uint8Array(d);
      return { daten: m.zipSync(roh, { mtime: jetzt }), motor: "fflate" };
    }
  } catch (e) {
    console.warn("[dokumentation] fflate nicht verfügbar — gespeichertes ZIP", e);
  }
  return { daten: zipStore(dateien, jetzt), motor: "store" };
}

// ------------------------------------------------------------
//  SIM5 · X05 (22.10.2026) — LA NOTE QUI REMPLACE UN INVENTAIRE ABSENT.
//  Décision CONSIGNES §0 bis « 22.10 — BLANC-O4-X05-04 » (coordinateur
//  cloud, délégation de le propriétaire, hors des trois réserves).
//
//  Les deux portes d'archive fabriquent leur inventaire en PDF dans un
//  `try` ; quand il échoue, le dossier partait SANS lui et personne ne
//  l'apprenait (forme reprochée par la décision n°158). Deux choses se
//  disent désormais, et elles ne parlent pas à la même personne : un
//  AVERTISSEMENT à l'écran pour celle qui exporte, et CETTE NOTE pour
//  celle qui ouvrira le dossier — un toast meurt dans la minute, la note
//  voyage avec l'archive.
//
//  Elle est en ALLEMAND : c'est la langue du dossier lui-même (ses pièces,
//  son inventaire, ses notes de Beleg absent le sont déjà), et elle sera
//  relue hors de l'écran qui l'a produite — là où aucun `tt()` ne joue.
//  Même esprit que « Datei nicht mehr im Speicher — nur als Eintrag
//  geführt », que les deux portes écrivent déjà dans leur inventaire.
// ------------------------------------------------------------
export const VERZEICHNIS_FEHLT_DATEI = "Inhaltsverzeichnis-fehlt.txt";

/** La note, en octets, prête à entrer dans l'archive. `grund` est le motif
 *  tel que la porte l'a reçu — jamais masqué, jamais réécrit. */
export function verzeichnisFehltBytes(grund, jetzt = new Date()) {
  const quand = (() => { try { return new Date(jetzt).toISOString(); } catch { return "—"; } })();
  return enc([
    "Inhaltsverzeichnis fehlt.",
    "",
    "Dieses Archiv ist unvollständig: das Inhaltsverzeichnis konnte beim",
    "Erstellen nicht gebaut werden. Alle übrigen Dateien dieses Archivs",
    "sind vollständig und unverändert enthalten — es fehlt NUR die",
    "Übersicht, nicht der Inhalt.",
    "",
    "Grund: " + (String(grund == null ? "" : grund).trim() || "unbekannt"),
    "Erstellt: " + quand,
    "",
  ].join("\n"));
}

// ------------------------------------------------------------
//  LES BINAIRES DE LA MAISON SONT DES data:-URL (`lib/files.js#prepFile`).
//  Elles entrent dans l'archive telles qu'elles sont sorties du téléphone :
//  on décode le base64, on ne ré-encode rien.
// ------------------------------------------------------------
/** `data:...;base64,XXXX` → Uint8Array. Rend null pour tout le reste (un
 *  fichier qu'on ne sait pas décoder ne devient pas un fichier vide dans
 *  l'archive : il est NOMMÉ absent par l'appelant). */
export function dataUrlBytes(url) {
  const s = String(url == null ? "" : url);
  const k = s.indexOf(",");
  if (k < 0 || !/^data:/i.test(s)) return null;
  const kopf = s.slice(5, k);
  const rumpf = s.slice(k + 1);
  try {
    if (/;base64/i.test(kopf)) {
      // `atob` dans le navigateur ; au banc (Node sans jsdom) il n'existe pas
      // toujours — on passe alors par le décodeur de la plateforme, cherché
      // sans nommer un global que le navigateur n'a pas (`no-undef`).
      const knoten = globalThis.Buffer;
      const bin = typeof globalThis.atob === "function"
        ? globalThis.atob(rumpf)
        : (knoten ? knoten.from(rumpf, "base64").toString("binary") : "");
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i) & 0xFF;
      return out;
    }
    return enc(decodeURIComponent(rumpf));
  } catch (e) {
    console.warn("[dokumentation] Datei nicht lesbar", e);
    return null;
  }
}
