// ============================================================
//  LAUF 4 · K9 · LA PREUVE D'ÉCRAN, AU FORMAT DU LAUF 2 (Wortlaut 540, Wortlaut 541).
//
//  Une ligne JSON par geste joué, dans
//    docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-<jour>.jsonl
//  Les clés du LAUF 2 d'abord, telles que scripts/v10/kampagne/spielen.mjs
//  les écrit (l.1022-1033) : id, tag, profil_geste, spieler, rezept, familie,
//  text, ref, params, be, statut, grund, lu, assertions, exit, dauer_s, zeit.
//  Puis ce que le LAUF 4 ajoute pour le comparateur (concept §4.3) : lauf,
//  seite, modus, maschine, uhr, quelle, tor, erwartet, kontrollen, deckt,
//  kette, glied, liens, ursache, klasse, gelesen, verbot, schreibungen, trace.
//
//  `be` garde son sens du 14.09 (_vt2609-kampagne.mjs, gesteErgebnis) : les
//  ancres du registre des fonctions (seiten-abdeckung.json) que ce geste a
//  exercées ET relues. Une ancre ne se pose que sur un geste PASS : c'est le
//  même verdict qui porte le statut et l'ancre. Les ancres de l'écran
//  effectivement lues, avec leur valeur, sont dans `gelesen`.
//
//  Le jeu à blanc (`--trocken`) n'écrit JAMAIS ici : il écrit
//  TROCKEN-<jour>.jsonl, avec ses propres statuts. Une preuve à blanc
//  n'est pas une preuve.
//
//  AUCUN SECRET. Une ligne qui porterait un jeton (forme JWT), un en-tête
//  d'autorisation ou une clé « apikey » est refusée avant l'écriture.
// ============================================================
import { appendFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { RACINE } from "../geste-schema.mjs";

export const BEWEIS_DIR = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
export const STATUTS = Object.freeze(["PASS", "FAIL", "BLOCKED", "SKIP"]);
export const TROCKEN_STATUTS = Object.freeze(["ANKER_OK", "ANKER_FEHLT", "BLOCKED", "SKIP"]);
export const LAUF2_SCHLUESSEL = Object.freeze([
  "id", "tag", "profil_geste", "spieler", "rezept", "familie", "text", "ref", "params", "be",
  "statut", "grund", "lu", "assertions", "exit", "dauer_s", "zeit",
]);

let FUNKTION_ANKER = null;
/** szenario (« BE|mitarbeiter|mitarbeiter-schicht-bestaetigen ») → ancre du registre des fonctions. */
export function funktionAnker(datei = join(RACINE, "src", "diagnose", "seiten-abdeckung.json")) {
  if (FUNKTION_ANKER) return FUNKTION_ANKER;
  FUNKTION_ANKER = new Map();
  try {
    if (existsSync(datei)) for (const z of JSON.parse(readFileSync(datei, "utf8")).zeilen || []) if (z && z.szenario && z.anker) FUNKTION_ANKER.set(z.szenario, z.anker);
  } catch { /* registre illisible : be restera vide, et le dira par sa vacuité */ }
  return FUNKTION_ANKER;
}

/** Les ancres du registre que couvre un geste (`deckt` « funktion:… »). */
export function beVonDeckt(deckt, tabelle = funktionAnker()) {
  const out = [];
  for (const d of deckt || []) {
    const s = String(d);
    if (!s.startsWith("funktion:")) continue;
    const sz = s.slice("funktion:".length);
    out.push(tabelle.get(sz) || sz.split("|").pop());
  }
  return [...new Set(out.filter(Boolean))];
}

const JWT = /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\./;
/** Rend la première trace de secret trouvée dans un objet, ou null. */
export function geheimnisSpur(obj) {
  const s = JSON.stringify(obj);
  if (JWT.test(s)) return "forme de jeton JWT";
  if (/"(authorization|apikey|access_token|refresh_token|passwort|password)"\s*:/i.test(s)) return "clé d'en-tête ou de secret";
  if (/Bearer\s+[A-Za-z0-9._-]{12,}/.test(s)) return "en-tête Bearer";
  return null;
}

/**
 * Une ligne de BEWEIS. `r` = ce que le joueur a mesuré pour le geste :
 * { statut, grund, ursache, klasse, lu, assertions, gelesen, verbot,
 *   schreibungen, dauer_s, trace, modus, maschine, spieler }.
 */
export function beweisZeile(g, r) {
  const statut = r.statut;
  const pass = statut === "PASS" || statut === "ANKER_OK";
  return {
    id: g.id, tag: g.tag, profil_geste: (g.akteur && g.akteur.profil) || null, spieler: r.spieler || (g.akteur && g.akteur.konto) || null,
    rezept: (g.rezept && g.rezept.familie) || "lauf4-generisch", familie: (g.rezept && g.rezept.familie) || null,
    text: g.text, ref: g.herkunft || null, params: g.eingabe === undefined ? null : g.eingabe,
    be: statut === "PASS" ? beVonDeckt(g.deckt) : [],
    statut, grund: pass ? (r.grund || "") : (r.grund || "sans motif écrit : c'est une faute du joueur"),
    lu: r.lu === undefined ? null : r.lu,
    assertions: (r.assertions || []).map((a) => ({ ok: !!a.ok, phrase: String(a.phrase || "") })),
    exit: pass || statut === "SKIP" ? 0 : 1, dauer_s: r.dauer_s == null ? null : r.dauer_s, zeit: r.zeit || new Date().toISOString(),
    lauf: 4, seite: "ecran", modus: r.modus || "spiel", maschine: r.maschine || null,
    uhr: g.uhr, quelle: g.quelle, tor: g.tor === undefined ? null : g.tor, erwartet: g.erwartet || null,
    kontrollen: g.kontrollen || [], deckt: g.deckt || [], kette: g.kette || null, glied: g.glied || null, liens: g.liens || [],
    ursache: pass ? null : (r.ursache || null), klasse: pass ? null : (r.klasse || null),
    gelesen: r.gelesen || [], verbot: r.verbot || null, schreibungen: r.schreibungen || null, trace: r.trace || null,
  };
}

/** Les fautes d'une ligne (vide = conforme). Le banc la garde ; l'écrivain la refuse si elle n'est pas vide. */
export function pruefeBeweisZeile(z, { trocken = false } = {}) {
  const f = [];
  for (const k of LAUF2_SCHLUESSEL) if (!(k in z)) f.push(`clé du LAUF 2 absente : ${k}`);
  const erlaubt = trocken ? TROCKEN_STATUTS : STATUTS;
  if (!erlaubt.includes(z.statut)) f.push(`statut inconnu : ${z.statut} (${erlaubt.join(", ")})`);
  if (z.statut !== "PASS" && z.statut !== "ANKER_OK" && !String(z.grund || "").trim()) f.push("un statut qui n'est pas vert porte son motif");
  if (z.statut !== "PASS" && Array.isArray(z.be) && z.be.length) f.push("be ne se pose que sur un geste PASS");
  if (!Array.isArray(z.be)) f.push("be est une liste");
  if (!Array.isArray(z.assertions)) f.push("assertions est une liste");
  if (z.modus === "trocken" && !trocken) f.push("une ligne à blanc n'entre pas dans BEWEIS");
  const s = geheimnisSpur(z);
  if (s) f.push(`la ligne porte un secret (${s}) : refusée`);
  return f;
}

/** Le fichier du jour : BEWEIS-<jour>.jsonl, ou TROCKEN-<jour>.jsonl à blanc. */
export const beweisDatei = (tag, { trocken = false, dir = BEWEIS_DIR } = {}) => join(dir, `${trocken ? "TROCKEN" : "BEWEIS"}-${tag}.jsonl`);

/** Ajoute une ligne, après contrôle. Lève si la ligne est fautive : on n'écrit pas une preuve fausse. */
export function beweisSchreiben(datei, zeile, { trocken = false, anhaengen = appendFileSync, mkdir = mkdirSync } = {}) {
  const f = pruefeBeweisZeile(zeile, { trocken });
  if (f.length) throw new Error(`BEWEIS refusé pour ${zeile.id} : ${f.join(" ; ")}`);
  mkdir(dirname(datei), { recursive: true });
  anhaengen(datei, JSON.stringify(zeile) + "\n");
  return datei;
}

/** Le dernier statut de chaque geste d'un fichier (pour reprendre un jour, et pour `nach`). */
export function statusLesen(datei, lesen = (p) => readFileSync(p, "utf8"), existiert = existsSync) {
  const m = new Map();
  if (!existiert(datei)) return m;
  for (const l of lesen(datei).split("\n")) {
    if (!l.trim()) continue;
    try { const z = JSON.parse(l); if (z && z.id) m.set(z.id, z.statut); } catch { /* ligne coupée : ignorée */ }
  }
  return m;
}
