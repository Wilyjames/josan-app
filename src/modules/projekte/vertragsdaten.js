// ============================================================
//  C2-PS-KONZEPT-ENTSCHEIDUNG-2 · mission 2 (22.12.2026) — ART DES AUFTRAGS ET VERTRAGSPRIORITÄT D'UN PROJET.
//  Concept V2 ch. 2 question 1 (« commande ferme, enveloppe contractuelle, besoin demandé, hypothèse commerciale ») et
//  5.1 / 7.6 (priorité contractuelle, 1 = la plus haute). Stockage : public.projekt_auftrag (migration
//  20261223180000_konzept_auftrag_daten_1222), une ligne par projet (`projekt_kv_id` = l'id du projet dans state:projekte).
//  Clé planspiel:konzept_auftrag_daten_1222 (la même que le serveur lit), livrée AUS : rien n'est lu ni rendu.
//  Une valeur vide reste « nicht hinterlegt » : jamais de valeur par défaut, jamais de valeur inventée.
//  Les fonctions pures d'abord ; la porte de la base ensuite (client injectable au banc).
// ============================================================
import { liveZeile } from "../../lib/liveSpur1225.js";
import { schalterAn } from "../../lib/schalterKarte.js"; import { pontEnde } from "../../lib/vernetzung/pontHoerer.js";   // LOT 60 (vernetzung:pont) : la fin de « Projekt aufsetzen » (pas 7, 23.12)

export const AUFTRAG_DATEN_SCHALTER = "planspiel:konzept_auftrag_daten_1222";
export const AUFTRAG_TABELLE = "projekt_auftrag";
export const NICHT_HINTERLEGT = "nicht hinterlegt";

/** La clé « an » strict (toute erreur → AUS). */
export function auftragDatenAn(an = schalterAn) {
  try { return an(AUFTRAG_DATEN_SCHALTER) === true; } catch { return false; }
}

/** Les quatre natures du concept, dans son ordre, avec les mots de v2/modell/auftrag.js (AUFTRAGSART_TEXT). */
export const AUFTRAGSARTEN = Object.freeze([
  Object.freeze({ key: "fest", text: "feste Bestellung", hilfe: "Vom Kunden fest bestellt." }),
  Object.freeze({ key: "rahmen", text: "Vertragsrahmen", hilfe: "Im Vertrag vorgesehen, aber noch nicht abgerufen." }),
  Object.freeze({ key: "angefragt", text: "angefragt", hilfe: "Vom Kunden angefragt, noch nicht bestellt." }),
  Object.freeze({ key: "hypothese", text: "Hypothese", hilfe: "Kaufmännische Annahme, noch keine Anfrage." }),
]);
const ART = new Map(AUFTRAGSARTEN.map((a) => [a.key, a]));
/** Les priorités proposées par l'écran (la base admet 1 à 99) ; 1 = la plus haute. */
export const PRIORITAETEN = Object.freeze([1, 2, 3, 4, 5]);

const prioGueltig = (p) => Number.isInteger(p) && p >= 1 && p <= 99;

/** La nature en mots ; inconnue ou vide → « nicht hinterlegt ». */
export const artText = (art) => (ART.has(art) ? ART.get(art).text : NICHT_HINTERLEGT);
/** La priorité en mots ; vide ou hors bornes → « nicht hinterlegt ». */
export const prioritaetText = (p) => (prioGueltig(p) ? (p === 1 ? "Priorität 1 (höchste)" : `Priorität ${p}`) : NICHT_HINTERLEGT);

/** Qui règle ces deux valeurs : les profils que la base laisse écrire (authorize('projekte.write') ; le banc PGlite prouve
 *  l'égalité). L'écran Projekte laisse écrire aussi d'autres profils (state:projekte) : ici ils lisent, sans bouton mort. */
export const SCHREIB_PROFILE = Object.freeze(["chefin", "master", "projektmanager"]);
export const darfVertragsdaten = (drole) => SCHREIB_PROFILE.includes(drole);

/** Une ligne de la base → la forme de l'écran ; aucune ligne → les deux « nicht hinterlegt ». */
export function auftragAusZeile(z) {
  const art = z && ART.has(z.auftragsart) ? z.auftragsart : null;
  const prioritaet = z && prioGueltig(z.vertragsprioritaet) ? z.vertragsprioritaet : null;
  return { art, prioritaet, artText: artText(art), prioritaetText: prioritaetText(prioritaet) };
}

/** La ligne à écrire : l'état lu, plus le changement ; une valeur hors concept est refusée ici (la base la refuse aussi). */
export function zeileZumSchreiben(projektId, alt, aenderung) {
  const id = String(projektId == null ? "" : projektId).trim();
  if (!id) return { ok: false, grund: "kein Projekt" };
  const neu = { art: alt ? alt.art : null, prioritaet: alt ? alt.prioritaet : null, ...(aenderung || {}) };
  if (neu.art != null && !ART.has(neu.art)) return { ok: false, grund: "Art unbekannt" };
  if (neu.prioritaet != null && !prioGueltig(neu.prioritaet)) return { ok: false, grund: "Priorität ungültig" };
  return { ok: true, zeile: { projekt_kv_id: id, auftragsart: neu.art ?? null, vertragsprioritaet: neu.prioritaet ?? null } };
}

/** Le refus de la base en mots (droit, clé, réseau) ; jamais le message brut d'une exception à l'écran. */
export function refusText(e) {
  const c = e && (e.code || "");
  if (c === "42501") return "Nicht gespeichert: kein Recht oder Schalter aus.";
  if (c === "23514") return "Nicht gespeichert: Wert nicht erlaubt.";
  return "Nicht gespeichert: keine Verbindung.";
}

// ------------------------------------------------------------ la porte de la base
let CLIENT = null;
/** Le client (banc) ; null = le client de l'app (src/supabase.js), chargé à la demande. */
export function auftragClientSetzen(c) { CLIENT = c || null; }
async function client() {
  if (CLIENT) return CLIENT;
  const m = await import("../../supabase.js");
  return m && m.supabase ? m.supabase : null;
}

/** Lit la ligne d'un projet. → { ok: true, wert } | { ok: false } (« nicht gelesen »). Ne lève jamais. */
export async function auftragLesen(projektId) {
  try {
    const sb = await client();
    if (!sb) return { ok: false };
    const { data, error } = await sb.from(AUFTRAG_TABELLE).select("auftragsart,vertragsprioritaet").eq("projekt_kv_id", String(projektId)).maybeSingle();
    if (error) return { ok: false, fehler: error };
    return { ok: true, wert: auftragAusZeile(data) };
  } catch (e) { return { ok: false, fehler: e }; }
}

/** Écrit (upsert) la ligne d'un projet. → { ok: true, wert } | { ok: false, text }. Ne lève jamais. */
export async function vertragsdatenSpeichern(projektId, alt, aenderung) {
  const z = zeileZumSchreiben(projektId, alt, aenderung);
  if (!z.ok) return { ok: false, text: `Nicht gespeichert: ${z.grund}.` };
  try {
    const sb = await client();
    if (!sb) return { ok: false, text: refusText(null) };
    const { error } = await sb.from(AUFTRAG_TABELLE).upsert(z.zeile, { onConflict: "projekt_kv_id" });
    if (error) return { ok: false, text: refusText(error) };
    liveZeile({ domaene: "projekte", aktion: "vertragsdaten_gespeichert", ref: String(projektId) }); pontEnde("projekte.ablauf.projektAufsetzen", String(projektId));   // l'id du projet seulement, aucune valeur ; clé AUS : rien
    return { ok: true, wert: auftragAusZeile(z.zeile) };
  } catch (e) { return { ok: false, text: refusText(e) }; }
}
