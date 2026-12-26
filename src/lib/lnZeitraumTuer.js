// Z2 (25.12.2026) — DEN LN-ZEITRAUM SCHREIBEN, WER DIE STAMMDATEN NUR ZUM TEIL LIEST (LN-Management) : die eigene Tür ln_zeitraum_setzen (Migration 20261224023000).
// Wer sie ganz liest, schreibt weiter über die Stammdaten. Der Schirm « LNW-Vorbereitung » und Wily gehen durch dieselbe Tür.
import { lnZeitraumEinstellung, lnZeitraumNormieren, lnZeitraumSchluessel } from "./lnZeitraum.js";

let rpc = async (name, args) => { const { supabase } = await import("../supabase.js"), { data, error } = await supabase.rpc(name, args); if (error) throw error; return data; };
/** Nur Bänke. */
export function lnZeitraumRpcErsetzen(fn) { rpc = fn; }
const GRUND = { 42501: "Den LN-Zeitraum stellt das LN-Management ein.", PT409: "Der LN-Zeitraum wurde inzwischen geändert. Es wird nichts überschrieben.", 40001: "Der LN-Zeitraum wurde inzwischen geändert. Es wird nichts überschrieben.", 22023: "Dieser Zeitraum geht nicht. Bitte Von und Bis prüfen." };

/** Liest dieses Konto die Stammdaten nur zum Teil ? */
export const lnZeitraumEigeneTuer = () => { try { return !!window.storage.alsTeilGelesen("app:stammdaten"); } catch { return false; } };
/** Schreibt `neu`, wenn noch `alt` dasteht ; wirft einen Fehler mit einem Satz für die Person. */
export async function lnZeitraumUeberTuer(baustelle, alt, neu) {
  const n = lnZeitraumNormieren(neu), a = lnZeitraumNormieren(alt);
  try { await rpc("ln_zeitraum_setzen", { p_baustelle: String(baustelle || "").trim(), p_schluessel: lnZeitraumSchluessel(baustelle), p_alt: a, p_neu: n }); }
  catch (e) { throw Object.assign(new Error(GRUND[e && e.code] || "Der Server hat den LN-Zeitraum nicht gespeichert. Es ist nichts geändert."), { code: (e && e.code) || null }); }
  const { nachSchreibenNeuLesen } = await import("./leseFehler.js"); nachSchreibenNeuLesen(["app:stammdaten"]);
}
export const lnZeitraumJetzt = (stammdaten, baustelle) => { const e = lnZeitraumEinstellung(stammdaten, baustelle); return { art: e.art, von: e.von, bis: e.bis }; };
