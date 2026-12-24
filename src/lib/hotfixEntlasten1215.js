// ============================================================
//  HOTFIX 15.12 (propriétaire) — clé client `hotfix:entlasten_1215`. Fiche : docs/schalter/hotfix-entlasten-1215.md.
//  Ses mots : « Avec l'allumage de toutes les clés, le Wochenplan est devenu surchargé, même la Lage est surchargée.
//  Il n'y a plus d'accueil (le Guten Tag). Il y a des écrans très longs, il faut pouvoir scroller. Il y a des écrans
//  qu'on doit pouvoir déplier et replier. L'app est bonne mais surchargée. »
//  AFFICHAGE SEUL : aucun calcul, aucune lecture neuve, aucune écriture au serveur. Rien n'est retiré : un bloc replié
//  garde une ligne (son titre, ses propres mots avec leurs chiffres, « Mehr anzeigen ») et reste à un clic.
//  Ici : la clé, le salut (Europe/Berlin), le choix de l'utilisateur gardé sur l'appareil (oui / non par bloc, rien
//  d'autre — aucune donnée de paie), la ligne résumé tirée des mots du bloc, et le registre qui ouvre un bloc replié
//  quand un geste de l'app va à une ancre qu'il contient.
//  AUS (absente, « aus », autre valeur, carte illisible) : rien n'est appelé — l'app d'aujourd'hui, à l'octet.
//  Pur : aucun React. Le DOM n'est touché que par les fonctions qui le reçoivent (zeilenAusKnoten, faltenOeffnenFuer).
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const HF_ENTLASTEN_SCHALTER = "hotfix:entlasten_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function entlastenAn() {
  try { return schalterAn(HF_ENTLASTEN_SCHALTER) === true; } catch { return false; }
}

// ------------------------------------------------------------------------------------------------
//  Le salut : « Guten Morgen / Guten Tag / Guten Abend, <Vorname> », à l'heure de Berlin (jamais celle de l'appareil).
// ------------------------------------------------------------------------------------------------
export const GRUSS_WORTE = Object.freeze({ nacht: "Schöne Nacht", morgen: "Guten Morgen", tag: "Guten Tag", abend: "Guten Abend" });

const gueltig = (d) => d instanceof Date && !Number.isNaN(d.getTime());
const alsDatum = (x) => (x instanceof Date ? x : x == null ? new Date() : new Date(x));

/** L'heure (0–23) à Berlin. Illisible : 12. */
export function berlinStunde(jetzt = new Date()) {
  const d = alsDatum(jetzt);
  if (!gueltig(d)) return 12;
  try {
    const teil = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", hourCycle: "h23" }).formatToParts(d).find((t) => t.type === "hour");   // « 6 Uhr » en de-DE : la partie « hour » seule
    const h = Number(teil ? teil.value : NaN);
    return Number.isFinite(h) ? h % 24 : 12;
  } catch { return 12; }
}

/** Avant 5 Uhr : Schöne Nacht (24.12, G3 : Heute et la Lage le disaient, l'entête disait « Guten Abend ») ; 5 à 10 : Guten Morgen ; 11 à 17 : Guten Tag ; ensuite : Guten Abend. */
export function grussWort(jetzt = new Date()) {
  const h = berlinStunde(jetzt);
  return h < 5 ? GRUSS_WORTE.nacht : h < 11 ? GRUSS_WORTE.morgen : h < 18 ? GRUSS_WORTE.tag : GRUSS_WORTE.abend;
}

/** Le prénom : le premier mot du nom ; un identifiant (adresse, uuid, « master ») n'est pas un prénom. */
export function vornameAus(name) {
  const t = String(name == null ? "" : name).trim();
  if (!t || /@/.test(t) || /^[0-9a-f-]{16,}$/i.test(t)) return "";
  const w = t.split(/\s+/)[0] || "";
  if (/^(master|admin|administrator|dispo|disposition|mitarbeiter)$/i.test(w)) return "";
  return w;
}

/** « Dienstag, 15. Dezember · KW 51 » (Berlin). Illisible : "". */
export function grussDatum(jetzt = new Date()) {
  const d = alsDatum(jetzt);
  if (!gueltig(d)) return "";
  try {
    const tag = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "long", day: "numeric", month: "long" }).format(d);
    const kw = kwBerlin(d);
    return kw ? `${tag} · KW ${kw}` : tag;
  } catch { return ""; }
}

/** La semaine ISO du jour de Berlin. */
export function kwBerlin(jetzt = new Date()) {
  const d = alsDatum(jetzt);
  if (!gueltig(d)) return null;
  let iso;
  try { iso = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d); } catch { return null; }
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const t = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12));
  t.setUTCDate(t.getUTCDate() + 3 - ((t.getUTCDay() + 6) % 7));
  const j1 = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((t - j1) / 86400000 - 3 + ((j1.getUTCDay() + 6) % 7)) / 7);
}

/** Le salut entier : { wort, vorname, datum }. */
export function gruss({ jetzt = new Date(), name = "" } = {}) {
  return { wort: grussWort(jetzt), vorname: vornameAus(name), datum: grussDatum(jetzt) };
}

// ------------------------------------------------------------------------------------------------
//  Le choix de l'utilisateur, par bloc, sur l'appareil : { "<id>": true|false }. Rien d'autre n'y entre.
// ------------------------------------------------------------------------------------------------
export const FALTEN_SPEICHER = "v2:entlasten_1215:falten";

function speicherLesen() {
  try {
    if (typeof localStorage === "undefined") return {};
    const o = JSON.parse(localStorage.getItem(FALTEN_SPEICHER) || "{}");
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  } catch { return {}; }
}

/** true (ouvert), false (replié) ou null (jamais choisi : le défaut du bloc). */
export function falteGemerkt(id) {
  const v = speicherLesen()[String(id || "")];
  return v === true || v === false ? v : null;
}

/** Garde le choix (seulement un oui ou un non par identifiant de bloc). */
export function falteMerken(id, offen) {
  try {
    if (typeof localStorage === "undefined" || !id) return;
    const o = speicherLesen();
    o[String(id)] = !!offen;
    localStorage.setItem(FALTEN_SPEICHER, JSON.stringify(o));
  } catch { /* stockage plein ou refusé : le choix vaut pour cette visite */ }
}

// ------------------------------------------------------------------------------------------------
//  La ligne résumé : les mots du bloc lui-même (ses chiffres avec leur base, leur semaine et leur unité, tels qu'il
//  les écrit), sans son sur-titre ni les mots des gestes. Jamais un chiffre inventé ici.
// ------------------------------------------------------------------------------------------------
const GESTE = /^(Warum\?|Mehr|Weniger|Alle zeigen|Weniger zeigen|Öffnen|Schließen|Details|Zum Modul|›|‹|×|✕|▾|▸)$/i;
/** Les mots d'un geste (« KW 52 im Plan öffnen », « Matrix füllen ») : pas un fait. */
const GESTE_ENDE = /(?:^|\s)(öffnen|zeigen|anzeigen|starten|füllen|prüfen|ansehen|bearbeiten)\s*[›»]?$/i;   // pas de \b : « ö » n'est pas un caractère de mot
const norm = (s) => String(s || "").replace(/\s+/g, " ").trim();
/** Un sur-titre en capitales (« ZWILLING · ABLAUF DER NÄCHSTEN WOCHE ») : pas un fait. */
export const istUeberzeile = (z) => /[A-ZÄÖÜ]{3}/.test(z) && z === z.toUpperCase() && !/\d/.test(z);

/** Les lignes d'un bloc → la ligne résumé (au plus `max` lignes, jointes par « · »). */
export function kurzAusZeilen(zeilen, { titel = "", max = 3, laenge = 220 } = {}) {
  const t = norm(titel).toLowerCase();
  const gesehen = new Set();
  const gut = [];
  for (const z0 of Array.isArray(zeilen) ? zeilen : []) {
    let z = norm(z0);
    if (t && z.toLowerCase().startsWith(t + " · ")) z = z.slice(t.length + 3).trim();   // « Mein Regelkreis · Geschäftsführung » : le titre n'est pas redit
    if (!z || GESTE.test(z) || GESTE_ENDE.test(z) || istUeberzeile(z)) continue;
    const k = z.toLowerCase();
    if (k === t || gesehen.has(k)) continue;
    gesehen.add(k);
    gut.push(z);
    if (gut.length >= max) break;
  }
  const s = gut.join(" · ");
  return s.length > laenge ? s.slice(0, laenge - 1).trimEnd() + "…" : s;
}

/** Un bloc est-il déjà une seule ligne courte ? Alors il n'est pas plié (il ne gagnerait rien). */
export function istEinzeiler(zeilen) {
  const z = (Array.isArray(zeilen) ? zeilen : []).map(norm).filter(Boolean);
  return z.length === 1 && z[0].length <= 90;
}

const BLOCK = /^(block|flex|grid|list-item|table|table-row|table-caption|flow-root)$/;
/** Les lignes d'un nœud du DOM, comme l'œil les lit (un élément de bloc = une ligne), même replié (hidden). */
export function zeilenAusKnoten(wurzel) {
  const zeilen = [];
  let cur = "";
  const fertig = () => { const t = norm(cur); if (t) zeilen.push(t); cur = ""; };
  const lauf = (n) => {
    if (!n) return;
    if (n.nodeType === 3) { cur += " " + n.nodeValue; return; }
    if (n.nodeType !== 1) return;
    const tag = String(n.tagName || "").toUpperCase();
    if (tag === "STYLE" || tag === "SCRIPT" || tag === "SVG" || tag === "TEMPLATE" || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (n.getAttribute && n.getAttribute("aria-hidden") === "true") return;
    let block = false;
    try { const d = getComputedStyle(n).display; block = BLOCK.test(d) || d === "none"; } catch { block = false; }
    if (block) fertig();
    for (const c of n.childNodes) lauf(c);
    if (block) fertig();
  };
  try { for (const c of wurzel ? wurzel.childNodes : []) lauf(c); } catch { /* nœud illisible : aucune ligne */ }
  fertig();
  return zeilen;
}

// ------------------------------------------------------------------------------------------------
//  Le registre : un geste qui va à une ancre (« Sonderfälle zeigen », une ligne de Josan…) ouvre d'abord le bloc
//  replié qui la contient. Sans clé, le registre est vide : rien ne se passe.
// ------------------------------------------------------------------------------------------------
const register = new Set();

/** Un bloc plié s'inscrit : { enthaelt(anker) → bool, oeffnen() } ; rend la fonction qui le retire. */
export function falteAnmelden(f) {
  if (!f || typeof f.enthaelt !== "function" || typeof f.oeffnen !== "function") return () => {};
  register.add(f);
  return () => { register.delete(f); };
}

let letzterAnker = null;
/** Z0 24.12 : l'ancre demandée il y a moins d'une minute, pour une page qui se lit encore quand le saut passe. Une fois ; seulement les ancres de cette page (`vor`). */
export function ankerErwartet(vor, jetzt = Date.now()) {
  const l = letzterAnker; if (!l || !vor || !l.a.startsWith(vor)) return null;
  letzterAnker = null; return jetzt - l.ms >= 0 && jetzt - l.ms < 60000 ? l.a : null;
}

/** Ouvre chaque bloc replié qui contient l'ancre ; rend le nombre de blocs ouverts. Jamais d'exception. */
export function faltenOeffnenFuer(anker) {
  const a = String(anker || "").trim();
  if (a) letzterAnker = { a, ms: Date.now() };
  if (!a || !register.size) return 0;
  let n = 0;
  for (const f of [...register]) {
    try { if (f.enthaelt(a)) { f.oeffnen(a); n += 1; } } catch { /* un bloc qui refuse n'empêche pas la navigation */ }
  }
  return n;
}

/** Bancs : combien de blocs sont inscrits. */
export const faltenImRegister = () => register.size;

// ------------------------------------------------------------------------------------------------
//  Les lignes résumé que l'hôte connaît déjà (mêmes nombres que le bloc, mêmes mots ; « Std. », jamais « h »).
// ------------------------------------------------------------------------------------------------
const NF1 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const zahl1 = (x) => NF1.format(Math.round((Number(x) || 0) * 10) / 10);

/** La bande « Digitaler Zwilling » d'un écran (bandStand) : « 17 Punkte warten · 197,5 Std. im Spiel ». Sous la
 *  protection de la paie (schutz « lohn »), pas d'heures — comme la bande elle-même. */
export function bandKurz(s) {
  if (!s || typeof s !== "object") return "";
  const n = Number(s.anzahl) || 0; if (!n && s.laedt) return s.ladeFehler ? "nicht gelesen" : "wird geladen";
  const teile = [`${n} ${n === 1 ? "Punkt wartet" : "Punkte warten"}`];
  if (s.schutz !== "lohn" && s.stunden != null && Number.isFinite(Number(s.stunden))) teile.push(`${zahl1(s.stunden)} Std. im Spiel`);
  if (Number(s.ungemessen) > 0) teile.push(`${Number(s.ungemessen)} nicht gemessen`);
  return teile.join(" · ");
}

/** Le détail du Leitstand (sous la Kette et les quatre tuiles) : « 6 Sonderfälle offen · 3 Blockaden offen · KW 51 ». */
export function leitstandDetailKurz({ ausnahmen = null, blockaden = null, woche = "" } = {}) {
  const teile = [];
  if (Number.isFinite(Number(ausnahmen))) teile.push(Number(ausnahmen) ? `${Number(ausnahmen)} ${Number(ausnahmen) === 1 ? "Sonderfall" : "Sonderfälle"} mit Handlung offen` : "Kein Sonderfall offen");
  if (Number.isFinite(Number(blockaden))) teile.push(Number(blockaden) ? `${Number(blockaden)} ${Number(blockaden) === 1 ? "Blockade" : "Blockaden"} offen` : "Keine Blockade offen");
  if (woche) teile.push(String(woche));
  return teile.join(" · ");
}
