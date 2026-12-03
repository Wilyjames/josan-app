// ============================================================
//  OF-1 · OFFENBACH (M9, 03.12) — LE NUMÉRO DE LN PAR LETTRE DE PROJET : « <Lettre>-<AAAA>-<NNNN> » (F-2026-0001).
//  Clé `ln:projekt_buero_1203` (AUS) : sous AUS, `lnNummerZuteilen` n'appelle rien et rend { ok:false, grund:"aus" } ;
//  le serveur (ln_nummer_ziehen, 20261203000800) répond de toute façon 55000.
//
//  CONTRAT POUR L'APPELANT (préparation du LN, PDF) :
//   · le numéro est tiré UNE fois, à la préparation du LN :
//       const r = await lnNummerZuteilen(supabase, projekt.id, jahr);
//       if (r.ok) rec.lnNummer = lnNummerFormat(projekt.ln_buchstabe, jahr, r.n);
//     et il est stocké SUR LE LN, dans le champ `lnNummer` (chaîne « F-2026-0001 ») ;
//   · une NOUVELLE VERSION du LN GARDE son numéro : `lnNummerUebernehmen(neu, alt)` recopie `alt.lnNummer` ; on ne
//     tire jamais un second numéro pour le même LN (`lnNummerNoetig(rec)` = false dès qu'il en porte un) ;
//   · l'objet du mail (OF-2) : `lnMailBetreff(rec.lnNummer)` → « [LN F-2026-0001] ».
//  Le compteur est par projet et par année, ne descend jamais, sans doublon sous concurrence (serveur).
//
//  PUR (hors `lnNummerZuteilen`, qui ne fait que l'appel RPC) : ni React, ni horloge, ni stockage.
// ============================================================
import { lnProjektBueroAn, LN_MODUS_INFRAGO_BUERO } from "./projektBuero.js";

/** Le champ du projet (state:projekte) qui porte la lettre, à côté de `ln_modus`. */
export const LN_BUCHSTABE_FELD = "ln_buchstabe";
/** Le champ du LN qui porte son numéro (chaîne « F-2026-0001 »). */
export const LN_NUMMER_FELD = "lnNummer";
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
    && txt(p.ln_modus) === LN_MODUS_INFRAGO_BUERO && p[LN_BUCHSTABE_FELD] === b);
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

/** Tire le numéro suivant (entier) du projet pour l'année, par la RPC ln_nummer_ziehen.
 *  { ok: true, n } ; { ok: false, grund: "aus" } sans appel sous AUS ; { ok: false, grund: "fehler", code, message }
 *  si le serveur refuse (55000 clé, 42501 droit, 22023 forme, P0002 pas de projet Büro à lettre) ou si le réseau tombe.
 *  Ne jette jamais. */
export async function lnNummerZuteilen(supabase, projektKey, jahr, { an = lnProjektBueroAn() } = {}) {
  if (!an) return { ok: false, grund: "aus" };
  try {
    const { data, error } = await supabase.rpc(LN_NUMMER_RPC, { p_projekt_key: String(projektKey || ""), p_jahr: Number(jahr) });
    if (error) return { ok: false, grund: "fehler", code: error.code || null, message: String(error.message || "") };
    const n = Number(data);
    return Number.isInteger(n) && n > 0 ? { ok: true, n } : { ok: false, grund: "fehler", code: null, message: "Antwort ungültig" };
  } catch (e) {
    return { ok: false, grund: "fehler", code: (e && e.code) || null, message: String((e && e.message) || e) };
  }
}
