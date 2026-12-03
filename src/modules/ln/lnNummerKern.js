// ============================================================
//  OF-1 · OFFENBACH (M9, 03.12) — LE NOYAU PUR DU NUMÉRO DE LN (« F-2026-0001 »), SANS AUCUN IMPORT.
//  Chargeable tel quel ailleurs (fonction Deno d'OF-2, PDF) : ni React, ni horloge, ni stockage, ni client Supabase.
//  `src/modules/ln/lnNummer.js` réexporte tout ceci (API inchangée) et ajoute `lnNummerZuteilen` (l'appel RPC, sous la clé).
//  Banc : src/modules/ln/__tests__/of1-ln-nummer-kern.test.js (aucun `import` ici).
// ============================================================

/** = LN_MODUS_INFRAGO_BUERO de projektBuero.js (recopié : ce fichier n'importe rien ; le banc vérifie l'égalité). */
export const LN_MODUS_BUERO = "infrago_buero";
/** Le champ du projet (state:projekte) qui porte la lettre, à côté de `ln_modus`. */
export const LN_BUCHSTABE_FELD = "ln_buchstabe";
/** Le champ du LN qui porte son numéro (chaîne « F-2026-0001 »). */
export const LN_NUMMER_FELD = "lnNummer";
/** Le projet (id de state:projekte) d'un LN Büro, posé à la préparation ; lu par le serveur d'OF-2. Jamais sur un LN Standard. */
export const LN_PROJEKT_FELD = "lnProjekt";
/** L'équipe du LN Büro d'après l'heure de début du Kasten (« 06 », « 14 », « 22 », sinon « ») ; informatif (tri du mail). */
export const LN_SCHICHT_FELD = "lnSchicht";
/** Le nom de la RPC du serveur. */
export const LN_NUMMER_RPC = "ln_nummer_ziehen";

const BUCHSTABE_RE = /^[A-Z]$/;
const NUMMER_RE = /^([A-Z])-(\d{4})-(\d{4,})$/;
const txt = (v) => (v == null ? "" : String(v).trim());

/** « F », 2026, 1 → « F-2026-0001 ». Rend null si une pièce est hors forme. */
export function lnNummerFormat(buchstabe, jahr, n) {
  const b = txt(buchstabe);
  const j = Number(jahr), k = Number(n);
  if (!BUCHSTABE_RE.test(b) || !Number.isInteger(j) || j < 2000 || j > 2999 || !Number.isInteger(k) || k < 1) return null;
  return `${b}-${j}-${String(k).padStart(4, "0")}`;
}

/** « F-2026-0001 » → { buchstabe: "F", jahr: 2026, n: 1 } ; hors forme → null. */
export function lnNummerParse(s) {
  const m = NUMMER_RE.exec(txt(s));
  if (!m) return null;
  const jahr = Number(m[2]), n = Number(m[3]);
  if (jahr < 2000 || jahr > 2999 || n < 1) return null;
  return { buchstabe: m[1], jahr, n };
}

// Les lettres proposées (préremplies, jamais imposées), sur le nom / le lieu du projet, sans casse.
const VORSCHLAEGE = [
  [/m(ü|ue|u)hlberg|frankfurt/i, "F"],
  [/kaiserlei/i, "K"],
  [/ledermuseum/i, "L"],
  [/marktplatz/i, "M"],
];

/** La lettre proposée pour un projet (titel, name, ort, baustelle), ou "" si rien ne correspond. */
export function buchstabeVorschlag(projekt) {
  if (!projekt || typeof projekt !== "object") return "";
  const text = [projekt.titel, projekt.name, projekt.ort, projekt.baustelle].map(txt).join(" ");
  for (const [re, b] of VORSCHLAEGE) if (re.test(text)) return b;
  return "";
}

/** La lettre est-elle permise pour `projektKey` ? Une majuscule A–Z, pas déjà portée par un AUTRE projet Büro
 *  (archivés compris). { ok: true } ou { ok: false, grund: "form" | "doppelt", projekt? }. null/"" = pas de lettre = ok. */
export function buchstabeGueltig(buchstabe, projekte, projektKey) {
  if (buchstabe == null || buchstabe === "") return { ok: true };
  const b = String(buchstabe);
  if (!BUCHSTABE_RE.test(b)) return { ok: false, grund: "form" };
  const andere = (Array.isArray(projekte) ? projekte : []).find((p) => p && p.id !== projektKey
    && txt(p.ln_modus) === LN_MODUS_BUERO && p[LN_BUCHSTABE_FELD] === b);
  return andere ? { ok: false, grund: "doppelt", projekt: andere.id } : { ok: true };
}

/** L'objet du mail du LN (OF-2) : « [LN F-2026-0001] » ; numéro hors forme → "". */
export function lnMailBetreff(nummer) {
  const p = lnNummerParse(nummer);
  return p ? `[LN ${lnNummerFormat(p.buchstabe, p.jahr, p.n)}]` : "";
}

/** Le LN doit-il encore tirer un numéro ? Non dès qu'il en porte un valide. */
export function lnNummerNoetig(rec) {
  return !(rec && lnNummerParse(rec[LN_NUMMER_FELD]));
}

/** Une nouvelle version du LN garde le numéro de l'ancienne (jamais un second tirage). */
export function lnNummerUebernehmen(neu, alt) {
  const n = alt && lnNummerParse(alt[LN_NUMMER_FELD]) ? alt[LN_NUMMER_FELD] : null;
  if (!n || !neu || typeof neu !== "object") return neu;
  return { ...neu, [LN_NUMMER_FELD]: n };
}
