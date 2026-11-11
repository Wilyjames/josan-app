// ============================================================
//  06.11.2026 · notif-bout-en-bout D1 — WER DEN PUSH NICHT ERHÄLT.
//  Prod (06.11, Zählung) : 97 % der Glocken gingen nicht aufs Handy, weil
//  der Empfänger kein Gerät verbunden hatte. Die Dispo schickte den Plan und
//  hielt den Mann für benachrichtigt. Gelesen wird die RPC
//  push_erreichbarkeit() (Migration 20261107120100) : Schlüssel und Name je
//  aktivem Mitarbeiter ohne Konto / ohne Gerät, nie ein Endpoint.
// ============================================================
import { DEMO } from "../../lib/storage.js";

export const ERREICHBARKEIT_KEY = ["notifications", "push-erreichbarkeit"];

/** Die Zahlen des Servers, oder null (Demo, Funktion noch nicht gesetzt, kein Recht). */
export async function erreichbarkeitLesen() {
  if (DEMO) return null;
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.rpc("push_erreichbarkeit");
    if (error || !data || typeof data !== "object") return null;
    return data;
  } catch { return null; }
}

const liste = (x) => (Array.isArray(x) ? x.filter((e) => e && e.name) : []);

/** « 3 von 5 Mitarbeitern erhalten keine Push-Nachricht », oder null, wenn alle erreicht sind. */
export function erreichbarkeitSatz(d) {
  if (!d || typeof d !== "object" || typeof d.aktiv !== "number") return null;
  const ohne = liste(d.ohne_geraet).length + liste(d.ohne_konto).length;
  if (!ohne) return null;
  return { ohne, aktiv: d.aktiv, text: `${ohne} von ${d.aktiv} Mitarbeitern ${ohne === 1 ? "erhält" : "erhalten"} keine Push-Nachricht` };   // audit 11.11 : einer erhält, mehrere erhalten
}

export const ohneGeraet = (d) => liste(d && d.ohne_geraet);
export const ohneKonto = (d) => liste(d && d.ohne_konto);
