// ============================================================
//  AUTO-GELD (Z1, 14.12.2026) — la carte « Geld-Autopilot » du Kraftstoff-Leitstand.
//  Clés : autopilot:geld_1214 ET zwilling:autopilot_1214 (maîtresse, AUTO). L'une AUS : rien n'est lu, rien n'est monté.
//  Lecture : public.geld_autopilot_heute() (20261214160000) — des nombres seulement.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { autopilotDarf } from "../../lib/autopilot/autopilot.js";

export const GELD_AUTOPILOT_SCHALTER = "autopilot:geld_1214";
export const AUTOPILOT_MEISTER_SCHALTER = "zwilling:autopilot_1214";

export function geldAutopilotAn() {
  try { return schalterAn(AUTOPILOT_MEISTER_SCHALTER) === true && schalterAn(GELD_AUTOPILOT_SCHALTER) === true; } catch { return false; }
}

// Le lecteur unique d'AUTO (src/lib/autopilot/autopilot.js, travail/AUTO/INTERFACE-1214.md, fusionné depuis
// z1/autopilot-1214 @ 397eb216fa). Niveau non lu (autopilotStufe null) = faux = le comportement d'aujourd'hui.
const AUTO_LESER = { autopilotDarf };

/** Niveau du domaine geld ≥ noetig (4 = agit seul) — clés du domaine AN ET lecteur d'AUTO d'accord. Sinon faux. */
export function geldAutopilotDarf(noetig = 4, leser = AUTO_LESER) {
  try { return geldAutopilotAn() && !!leser && typeof leser.autopilotDarf === "function" && leser.autopilotDarf("geld", noetig) === true; }
  catch { return false; }
}

const zahl = (v) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Math.floor(Number(v)) : 0);
const text = (v) => (typeof v === "string" ? v : "");

/** La réponse du serveur → ce que la carte affiche (textes allemands). Délai : 72 Std. = 3 Tage (serveur, une ligne). */
export function geldAutopilotKarte(r) {
  if (!r || r.an !== true) return null;
  const h = zahl(r.frist_stunden) || 72;
  const frist = h % 24 === 0 ? `${h / 24} ${h === 24 ? "Tag" : "Tagen"}` : `${h} Std.`;
  const liste = (Array.isArray(r.liste) ? r.liste : [])
    .filter((x) => x && text(x.beleg_id))
    .map((x) => ({ belegId: x.beleg_id, teilId: text(x.teil_id) || null, nummer: text(x.voucher_nummer),
      datum: text(x.beleg_datum), freigabeUm: text(x.freigabe_um) || null, einspruch: x.einspruch === true }));
  const nie = r.lexoffice_nie_automatisch === true;   // 20261214160200 (incident 14.12 21:49Z) : l'envoi à Lexoffice n'est jamais automatique
  const allein = !nie && r.allein === true;
  return {
    allein,
    nieAutomatisch: nie,
    erledigt: zahl(r.heute_automatisch),
    wartet: zahl(r.wartet_auf_dich),
    demnaechst: zahl(r.demnaechst),
    liste,
    satz: nie
      ? "Tankbelege gehen nie automatisch an Lexoffice: jeden Beleg vor dem Senden prüfen und selbst senden."
      : allein
      ? `Tankbelege gehen nach Ankündigung in ${frist} automatisch an Lexoffice, wenn niemand Einspruch erhebt.`
      : "Tankbelege warten auf deine Freigabe an Lexoffice — automatisch erst ab Selbstständigkeit 4.",
  };
}

export async function geldAutopilotLaden() {
  if (!geldAutopilotAn()) return null;
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("geld_autopilot_heute");
  if (error) return null;
  return geldAutopilotKarte(data);
}

/** L'Einspruch (ou sa levée) pendant le délai : la RPC du serveur, droits vérifiés là-bas. */
export async function geldLexofficeEinspruch({ belegId, teilId = null, aufheben = false }) {
  if (!geldAutopilotAn()) return false;
  const { supabase } = await import("../../supabase.js");
  const { error } = await supabase.rpc("geld_lexoffice_einspruch_setzen", { p_beleg_id: belegId, p_teil_id: teilId, p_aufheben: !!aufheben });
  if (error) throw error;
  return true;
}
