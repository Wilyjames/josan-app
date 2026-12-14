// ============================================================
//  AUTO-GELD (Z1, 14.12.2026) — la carte « Geld-Autopilot » du Kraftstoff-Leitstand.
//  Clés : autopilot:geld_1214 ET zwilling:autopilot_1214 (maîtresse, AUTO). L'une AUS : rien n'est lu, rien n'est monté.
//  Lecture : public.geld_autopilot_heute() (20261214160000) — des nombres seulement.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const GELD_AUTOPILOT_SCHALTER = "autopilot:geld_1214";
export const AUTOPILOT_MEISTER_SCHALTER = "zwilling:autopilot_1214";

export function geldAutopilotAn() {
  try { return schalterAn(AUTOPILOT_MEISTER_SCHALTER) === true && schalterAn(GELD_AUTOPILOT_SCHALTER) === true; } catch { return false; }
}

const zahl = (v) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Math.floor(Number(v)) : 0);

/** La réponse du serveur → ce que la carte affiche (textes allemands, durées en « Std. »). */
export function geldAutopilotKarte(r) {
  if (!r || r.an !== true) return null;
  const h = zahl(r.einspruch_stunden) || 24;
  return {
    erledigt: zahl(r.heute_automatisch),
    wartet: zahl(r.wartet_auf_dich),
    demnaechst: zahl(r.demnaechst),
    satz: `Tankbelege gehen ${h} Std. nach der Prüfung automatisch an Lexoffice, wenn niemand Einspruch erhebt.`,
  };
}

export async function geldAutopilotLaden() {
  if (!geldAutopilotAn()) return null;
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("geld_autopilot_heute");
  if (error) return null;
  return geldAutopilotKarte(data);
}
