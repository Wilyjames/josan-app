// TEAM IN DER STADT · DIE ZWEI SCHREIBENDEN TÜREN (Migration 20261224022700) : das Gespräch eines Problems öffnen, und die gewählte Lösung hineinschreiben. Der Server prüft Konto, Dienst und Schalter noch einmal.
import { teamStadtAn } from "./schalter.js";
const rpc = async (name, args) => { const { supabase } = await import("../../../supabase.js"); return supabase.rpc(name, args); };
const FEHLER = { 42501: "Dieses Gespräch führen andere Dienste.", "0A000": "Gespräche zu einem Problem sind noch ausgeschaltet.", PGRST202: "Gespräche zu einem Problem sind noch nicht freigeschaltet.", 42883: "Gespräche zu einem Problem sind noch nicht freigeschaltet." };
/** → { faden, dienste (die wirklich dabei sind) } | { satz } */
export async function gespraechOeffnen({ schluessel, name, dienste }, ruf = rpc) {
  try { const { data, error } = await ruf("zwilling_gespraech_oeffnen", { p_schluessel: schluessel, p_name: name.slice(0, 80), p_dienste: dienste }); return error ? { satz: FEHLER[error.code] || "Das Gespräch ist gerade nicht erreichbar. Bitte noch einmal.", ...(error.code === "42501" ? { fremd: true } : {}) } : { faden: data.faden, ...(Array.isArray(data.dienste) ? { dienste: data.dienste } : {}) }; } catch { return { satz: "Das Gespräch ist gerade nicht erreichbar. Bitte noch einmal." }; }
}
/** Nach dem Ja der Person : ihr Satz geht in die Gespräche, die es zu diesen Dingen schon gibt. Er hält den Druck nie auf ; geht er nicht durch, bleibt die Lösung, wie sie ist. */
export async function loesungSchreiben({ ursache, dinge, text, nr }, { an = teamStadtAn, ruf = rpc } = {}) {
  const l = [...new Set((dinge || []).map((d) => `${ursache}:${d}`))].slice(0, 200), t = String(text || "").trim(); if (!an() || !ursache || !l.length || !t || !nr) return 0;
  try { const { data, error } = await ruf("zwilling_gespraech_loesung", { p_schluessel: l, p_text: t.slice(0, 1000), p_nr: String(nr) }); if (error) throw error; return Number(data) || 0; } catch (e) { console.warn("[team-stadt]", e && e.message); return 0; }
}
