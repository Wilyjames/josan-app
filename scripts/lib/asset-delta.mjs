// ============================================================
//  START-DIFFERENZ 24.12.2026 — UN TÉLÉPHONE NE RECHARGE QUE LA DIFFÉRENCE.
//  Fiche : docs/schalter/start-differenz-1224.md
//
//  LE DÉFAUT (mesuré en production le 24.12.) : après chaque mise en ligne, le premier démarrage recharge ~4 Mo
//  compressés, alors que presque rien n'a changé. Un seul fichier source touché change le nom des gros paquets, et
//  rolldown redistribue les noms courts dans tout le paquet : 98 % des octets « neufs » sont les anciens, renommés.
//
//  LE REMÈDE : à la publication, pour chaque gros fichier et chaque version précédente encore servie, un petit fichier
//  « ce qu'il faut prendre de l'ancien, ce qu'il faut ajouter ». Le Service Worker refait le fichier neuf à partir de
//  celui qu'il a déjà, contrôle son empreinte SHA-256, et le range sous son nom. Au moindre doute : le fichier entier.
//
//  FORMAT (compressé ensuite en gzip 9, que le Service Worker ouvre lui-même : le fichier part tel quel, sans Worker) : « JD1\n », puis en nombres variables : longueur du neuf, longueurs des
//  quatre bandes ; l'empreinte SHA-256 du neuf (32 octets) ; les bandes : texte neuf · combien de texte neuf ·
//  combien recopier · de combien l'endroit de recopie se décale. Le lecteur est `deltaBauen` dans public/sw.js.
// ============================================================
import crypto from "node:crypto";

export const DELTA_AB_BYTES = 40 * 1024;      // au-dessous, le fichier entier coûte moins qu'une question de plus
export const DELTA_KOPF = "JD1\n";
const NAME = /^(?:\/assets\/)?(.+)-([A-Za-z0-9_-]{8})\.(js|css)$/;

/** Pur : « geteilt-BHY4txUl.js » → { stamm: "geteilt.js", marke: "BHY4txUl" } ; null sinon. */
export function deltaName(datei) {
  const m = NAME.exec(String(datei || ""));
  return m && !m[1].includes("/") ? { stamm: m[1] + "." + m[3], marke: m[2] } : null;
}
/** Pur : les noms sans empreinte des gros fichiers d'un build. `dateien` : [{ name, bytes }]. Un nom porté par plusieurs gros
 *  fichiers du même build (motor-teile, stadt …) reste dehors : on ne saurait pas lequel est l'ancien de l'autre. */
export function deltaStaemme(dateien) {
  const zahl = new Map();
  for (const d of dateien || []) { const n = d.bytes >= DELTA_AB_BYTES ? deltaName(d.name) : null; if (n) zahl.set(n.stamm, (zahl.get(n.stamm) || 0) + 1); }
  return [...zahl].filter(([, n]) => n === 1).map(([s]) => s).sort();
}
/** Pur : l'adresse du petit fichier qui mène de l'empreinte `von` à `datei`. */
export const deltaDatei = (datei, von) => `/delta/${String(datei).replace(/^\/assets\//, "")}.von-${von}.gz`;
/** La liste de ce qui existe : { "/assets/<neuf>": ["<empreinte ancienne>", …] } ; « {} » dans le dépôt, écrite à la publication. */
export const DELTA_LISTE = "delta/liste.json";

const GRAM = 16, KETTE = 8, KURZ = 4, FEST = 32;   // réglages mesurés sur zug15 → zug18 (0,31 Mo pour geteilt, 1 s)

/** Pur : la différence qui mène de `alt` à `neu` (Buffer), non compressée. */
export function deltaSchreiben(alt, neu) {
  const N = 1 << 22, kopf = new Int32Array(N).fill(-1), davor = new Int32Array(alt.length).fill(-1);
  const h = (b, i) => { let x = 0; for (let k = 0; k < GRAM; k++) x = Math.imul(x, 0x01000193) ^ b[i + k]; x ^= x >>> 15; return x & (N - 1); };
  for (let i = 0; i + GRAM <= alt.length; i++) { const q = h(alt, i); davor[i] = kopf[q]; kopf[q] = i; }
  const text = [], a = [], b = [], c = [], O = alt.length, L = neu.length;
  const zahl = (x, t) => { while (x > 127) { t.push((x & 127) | 128); x >>>= 7; } t.push(x); };
  const gleich = (p, q) => { const s = q; while (p < O && q < L && alt[p] === neu[q]) { p++; q++; } return q - s; };
  let i = 0, seit = 0, weiter = 0;   // weiter : l'endroit de l'ancien où la dernière recopie s'est arrêtée
  while (i < L) {
    let lang = 0, wo = 0;
    const e = weiter + i - seit;
    for (const s of [0, 1, -1, 2, -2]) {   // un nom court remplacé par un autre : on reprend juste après
      const p = e + s; if (p < 0 || p >= O || alt[p] !== neu[i]) continue;
      const l = gleich(p, i); if (l >= KURZ && l > lang + (s ? 2 : 0)) { lang = l; wo = p; }
    }
    if (lang < FEST && i + GRAM <= L) {
      let best = lang ? lang + 8 : 0;
      for (let p = kopf[h(neu, i)], t = 0; p >= 0 && t < KETTE; p = davor[p], t++) {
        if (best && !(p + best < O && alt[p + best] === neu[i + best])) continue;
        const l = gleich(p, i); if (l >= GRAM && l > best) { best = l; lang = l; wo = p; if (l > 400) break; }
      }
    }
    if (!lang) { i++; continue; }
    zahl(i - seit, a); zahl(lang, b);
    const d = wo - e; zahl(d < 0 ? -d * 2 - 1 : d * 2, c);
    for (let q = seit; q < i; q++) text.push(neu[q]);
    i += lang; seit = i; weiter = wo + lang;
  }
  if (L > seit) zahl(L - seit, a);
  for (let q = seit; q < L; q++) text.push(neu[q]);
  const kopfZahlen = []; for (const x of [L, text.length, a.length, b.length, c.length]) zahl(x, kopfZahlen);
  return Buffer.concat([Buffer.from(DELTA_KOPF), Buffer.from(kopfZahlen), crypto.createHash("sha256").update(neu).digest(), Buffer.from(text), Buffer.from(a), Buffer.from(b), Buffer.from(c)]);
}
