// ============================================================
//  M1.ba-08 · 11.11.2026 — ÉCRAN MANQUANT : « DIVERGENZ AUFHEBEN » (Audit K4 30 #6).
//
//  System-Health disait d'une marque ouverte : « Ein Mensch hebt sie mit einem
//  Grund auf — sie hebt sich nie von selbst ». La porte serveur existe depuis
//  le 24.10 (`divergenz_marke_aufheben(p_id, p_wer, p_grund)`, droit
//  `config.write`, motif obligatoire, 20261024230000) ; AUCUN écran ne
//  l'appelait — la phrase promettait un geste introuvable, et tant qu'une
//  marque reste ouverte, aucun domaine ne passe en lecture « tables ».
//  Le geste : une marque à la fois (jamais « tout »), un motif signé, une
//  confirmation qui dit ce que l'on affirme.
// ============================================================
import { tt } from "../../i18n.js";

export const DIVERGENZ_AUFHEBEN_RPC = "divergenz_marke_aufheben";

export function aufhebenFrage(marke) {
  return {
    titel: tt("Divergenz aufheben?"),
    text: tt("Du bestätigst, dass Speicher (KV) und Tabellen wieder dasselbe sagen."),
    details: `${tt("Marke")}: ${(marke && marke.geste) || "manuell"}${marke && marke.wer ? " · " + marke.wer : ""}`
      + (marke && marke.grund ? `\n${tt("Grund der Marke")}: ${marke.grund}` : ""),
    okLabel: tt("Aufheben"),
  };
}

/** Rend `{ ok, text }` ; n'appelle le serveur qu'avec un motif et après confirmation. */
export async function markeAufheben({ supabase, marke, grund, wer, frage }) {
  const g = String(grund || "").trim();
  if (!marke || !marke.id) return { ok: false, text: tt("Keine Marke gewählt.") };
  if (!g) return { ok: false, text: tt("Bitte einen Grund angeben — ohne Grund hebt der Server keine Marke auf.") };
  if (frage && !await frage(aufhebenFrage(marke))) return { ok: false, text: "" };
  const { data, error } = await supabase.rpc(DIVERGENZ_AUFHEBEN_RPC, { p_id: marke.id, p_wer: wer || "", p_grund: g });
  if (error) return { ok: false, text: String(error.code) === "42501" ? tt("Dein Profil darf keine Divergenz aufheben (Recht „Einstellungen schreiben“ fehlt).") : tt("Die Marke konnte nicht aufgehoben werden — bitte erneut versuchen.") };
  if (Number(data) === 0) return { ok: true, text: tt("Diese Marke war schon aufgehoben.") };
  return { ok: true, text: tt("Divergenz aufgehoben.") };
}
