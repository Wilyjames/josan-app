// ============================================================
//  07.11.2026 · B.ma2 · t-2 — LES UMFRAGEN DANS LE CHAT (MA).
//  Une question, 2 à 10 réponses (une ou plusieurs au choix), dans un fil
//  chat:konv:<id>. Le serveur garde tout (ma_chat_umfragen, migration
//  20261108220100) : la porte est celle du fil. Ici : les bornes (les mêmes
//  que le serveur), la normalisation, l'id, le texte de repli du message,
//  la carte du serveur, le geste de vote, les pourcentages.
// ============================================================
import { reaktionSchluessel } from "./reaktionen.js"; import { ganzSchnitt } from "./zeichen.js"; import { vorabRuf, REGEL } from "../../lib/refusVorab1218.js";

export const UMFRAGE_FRAGE_MAX = 200;
export const UMFRAGE_OPTION_MAX = 80;
export const UMFRAGE_MIN = 2;
export const UMFRAGE_MAX = 10;
export const UMFRAGE_TAKT_MS = 30000;

export const umfrageSchluessel = (konvId) => reaktionSchluessel(konvId);

const eineZeile = (s) => Array.from(String(s || ""), (c) => { const n = c.charCodeAt(0); return n < 32 || n === 127 ? " " : c; }).join("").replace(/\s+/g, " ").trim();

/** Une id d'envoi stable pour CETTE rédaction (rejouer rend la même Umfrage). */
export function neueUmfrageId() {
  const r = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID().replace(/-/g, "") : Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  return "umf-" + r.slice(0, 24);
}

/** Ce que le serveur gardera : question et réponses repliées, vides retirées. */
export function umfrageNormal({ frage = "", optionen = [], mehrfach = false } = {}) {
  return { frage: ganzSchnitt(eineZeile(frage), UMFRAGE_FRAGE_MAX), optionen: (optionen || []).map((o) => ganzSchnitt(eineZeile(o), UMFRAGE_OPTION_MAX)).filter(Boolean), mehrfach: !!mehrfach };
}

/** null si l'Umfrage partirait, sinon le mot qui dit pourquoi pas. */
export function umfrageFehler(u) {
  const n = umfrageNormal(u);
  if (!n.frage) return "Frage fehlt";
  if (n.optionen.length < UMFRAGE_MIN) return "Mindestens zwei Antworten";
  if (n.optionen.length > UMFRAGE_MAX) return "Höchstens zehn Antworten";
  if (new Set(n.optionen.map((o) => o.toLowerCase())).size !== n.optionen.length) return "Antworten doppelt";
  return null;
}

/** Le texte du message posé dans le fil (aperçu, cloche, anciens clients). */
//  A5 (23.12) : avec ses réponses — la cloche et le bureau (qui n'a pas la carte) lisaient une question sans rien à choisir.
export const umfrageText = (frage, optionen = []) => { const o = umfrageNormal({ frage, optionen }).optionen; return "📊 Umfrage: " + ganzSchnitt(eineZeile(frage), UMFRAGE_FRAGE_MAX) + (o.length ? " (" + o.join(" / ") + ")" : ""); };

/** Lignes du serveur → Map id → Umfrage. */
export function umfragenKarte(zeilen) {
  const m = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || !z.id || !Array.isArray(z.optionen)) continue;
    const stimmen = z.optionen.map((_, i) => Number((z.stimmen || [])[i]) || 0);
    m.set(z.id, { id: z.id, frage: z.frage || "", optionen: z.optionen.slice(), mehrfach: !!z.mehrfach, vonName: z.von_name || "", am: z.am || null,
      eigene: !!z.eigene, geschlossen: !!z.geschlossen, stimmen, meine: Array.isArray(z.meine) ? z.meine.map(Number) : [],
      waehler: Number(z.waehler) || 0, namen: z.optionen.map((_, i) => (Array.isArray(z.namen) && Array.isArray(z.namen[i]) ? z.namen[i] : [])) });
  }
  return m;
}

/** Le geste : une réponse (remplace ; la même retire), ou plusieurs (bascule). */
export function naechsteWahl(u, index) {
  const meine = (u && u.meine) || [];
  if (!u || index < 0 || index >= u.optionen.length) return meine.slice();
  if (u.mehrfach) return (meine.includes(index) ? meine.filter((i) => i !== index) : [...meine, index]).sort((a, b) => a - b);
  return meine.length === 1 && meine[0] === index ? [] : [index];
}

/** L'état optimiste après un geste, avant la réponse du serveur. */
export function wahlAnwenden(u, neu, ichName = "") {
  const alt = u.meine || [];
  const stimmen = u.stimmen.map((s, i) => s - (alt.includes(i) ? 1 : 0) + (neu.includes(i) ? 1 : 0));
  const namen = u.namen.map((l, i) => { const ohne = l.filter((n) => !(alt.includes(i) && n === ichName)); return neu.includes(i) && ichName ? [...ohne, ichName] : ohne; });
  const waehler = u.waehler - (alt.length ? 1 : 0) + (neu.length ? 1 : 0);
  return { ...u, meine: neu.slice(), stimmen, namen, waehler };
}

/** Le pourcentage d'une réponse, sur les votants (0 sans votant). */
export function anteil(u, i) {
  if (!u || !u.waehler) return 0;
  return Math.round((100 * (u.stimmen[i] || 0)) / u.waehler);
}

async function rpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) { const e = new Error(error.message || "Nicht gespeichert"); e.code = error.code; throw e; }
  return data;
}

export const umfragenRepository = Object.freeze({
  lesen: (konvId) => vorabRuf("ma_chat_umfragen_lesen", REGEL.MA_KONTO, () => rpc("ma_chat_umfragen_lesen", { p_schluessel: umfrageSchluessel(konvId) }), { gegenstand: String(konvId) }),
  anlegen: (konvId, id, u) => { const n = umfrageNormal(u); return rpc("ma_chat_umfrage_anlegen", { p_schluessel: umfrageSchluessel(konvId), p_id: id, p_frage: n.frage, p_optionen: n.optionen, p_mehrfach: n.mehrfach }); },
  abstimmen: (id, optionen) => rpc("ma_chat_umfrage_abstimmen", { p_id: id, p_optionen: optionen }),
  schliessen: (id) => rpc("ma_chat_umfrage_schliessen", { p_id: id }),
});
