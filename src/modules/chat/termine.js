// ============================================================
//  07.11.2026 · B.ma2 · t-4 — LE TERMIN (RSVP) DANS LE CHAT (MA).
//  Un nom (≤ 80), un début, un lieu facultatif (≤ 60), dans un fil
//  chat:konv:<id>. Les membres sagen zu. Le serveur garde tout
//  (ma_chat_termine, 20261108220300) : la porte est celle du fil. Ici : les
//  bornes (les mêmes que le serveur), la normalisation, l'id, le texte de repli
//  du message, la carte du serveur, l'affichage de la date.
// ============================================================
import { reaktionSchluessel } from "./reaktionen.js"; import { ganzSchnitt } from "./zeichen.js"; import { vorabRuf, REGEL } from "../../lib/refusVorab1218.js";

export const TERMIN_TITEL_MAX = 80;
export const TERMIN_ORT_MAX = 60;
export const TERMIN_TAKT_MS = 30000;
export const TERMIN_VOR_MS = 24 * 3600000;          // au plus un jour dans le passé
export const TERMIN_NACH_MS = 365 * 24 * 3600000;   // au plus un an devant

export const terminSchluessel = (konvId) => reaktionSchluessel(konvId);
const eineZeile = (s) => Array.from(String(s || ""), (c) => { const n = c.charCodeAt(0); return n < 32 || n === 127 ? " " : c; }).join("").replace(/\s+/g, " ").trim();

export function neueTerminId() {
  const r = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID().replace(/-/g, "") : Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  return "ter-" + r.slice(0, 24);
}

/** « JJJJ-MM-TT » + « HH:MM » (heure du téléphone) → ISO, ou null. */
export function beginnAus(datum, uhrzeit) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(datum || "")); const u = /^(\d{2}):(\d{2})$/.exec(String(uhrzeit || ""));
  if (!m || !u) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3], +u[1], +u[2], 0, 0);
  return Number.isNaN(d.getTime()) || d.getDate() !== +m[3] ? null : d.toISOString();
}

/** La proposition du formulaire : demain, 07:00. */
export function morgenVorschlag(jetzt = new Date()) {
  const d = new Date(jetzt.getTime()); d.setDate(d.getDate() + 1);
  const p = (n) => String(n).padStart(2, "0");
  return { datum: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, uhrzeit: "07:00" };
}

export function terminNormal({ titel = "", ort = "" } = {}) {
  return { titel: ganzSchnitt(eineZeile(titel), TERMIN_TITEL_MAX), ort: ganzSchnitt(eineZeile(ort), TERMIN_ORT_MAX) || null };
}

/** null si le Termin partirait, sinon le mot qui dit pourquoi pas. */
export function terminFehler({ titel, ort, beginn }, jetzt = Date.now()) {
  const n = terminNormal({ titel, ort });
  if (!n.titel) return "Name des Termins fehlt";
  const t = beginn ? new Date(beginn).getTime() : NaN;
  if (!Number.isFinite(t)) return "Datum und Uhrzeit wählen";
  if (t < jetzt - TERMIN_VOR_MS) return "Der Termin liegt in der Vergangenheit";
  if (t > jetzt + TERMIN_NACH_MS) return "Höchstens ein Jahr im Voraus";
  return null;
}

const MONATE = ["JAN", "FEB", "MÄR", "APR", "MAI", "JUN", "JUL", "AUG", "SEP", "OKT", "NOV", "DEZ"];
/** Le chip du calendrier : { monat: "NOV", tag: "08" }. */
export function kalenderBlatt(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { monat: "", tag: "" };
  return { monat: MONATE[d.getMonth()], tag: String(d.getDate()).padStart(2, "0") };
}
/** « Sa., 08.11. · 07:00 ». */
export function wannText(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const tag = d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" });
  const zeit = d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  return tag + " · " + zeit;
}

/** Le texte du message posé dans le fil (aperçu, cloche, anciens clients). */
export const terminText = (titel, beginn) => "📅 Termin: " + ganzSchnitt(eineZeile(titel), TERMIN_TITEL_MAX) + (beginn ? " · " + wannText(beginn) : "");

/** Lignes du serveur → Map id → Termin. */
export function termineKarte(zeilen) {
  const m = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || !z.id || !z.titel) continue;
    m.set(z.id, { id: z.id, titel: z.titel, beginn: z.beginn, ort: z.ort || null, vonName: z.von_name || "", eigene: !!z.eigene,
      abgesagt: !!z.abgesagt, zusagen: Number(z.zusagen) || 0, meine: !!z.meine, namen: Array.isArray(z.namen) ? z.namen : [] });
  }
  return m;
}

/** L'état optimiste après un geste. */
export function zusageAnwenden(t, ja, ichName = "") {
  if (!!t.meine === !!ja) return t;
  const namen = ja ? [...t.namen, ichName].filter(Boolean) : t.namen.filter((n) => n !== ichName);
  return { ...t, meine: !!ja, zusagen: Math.max(0, t.zusagen + (ja ? 1 : -1)), namen };
}

async function rpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) { const e = new Error(error.message || "Nicht gespeichert"); e.code = error.code; throw e; }
  return data;
}

export const termineRepository = Object.freeze({
  lesen: (konvId) => vorabRuf("ma_chat_termine_lesen", REGEL.MA_KONTO, () => rpc("ma_chat_termine_lesen", { p_schluessel: terminSchluessel(konvId) }), { gegenstand: String(konvId) }),
  anlegen: (konvId, id, { titel, ort, beginn }) => { const n = terminNormal({ titel, ort }); return rpc("ma_chat_termin_anlegen", { p_schluessel: terminSchluessel(konvId), p_id: id, p_titel: n.titel, p_beginn: beginn, p_ort: n.ort }); },
  zusagen: (id, ja) => rpc("ma_chat_termin_zusagen", { p_id: id, p_ja: !!ja }),
  absagen: (id) => rpc("ma_chat_termin_absagen", { p_id: id }),
});
