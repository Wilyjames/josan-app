// ============================================================
//  LOT concept:v2_assistent_dossier_1220 (20.12.2026, compte 3) — la SOURCE de nachDossier1220.js : ce que l'hôte lit pour Josan
//  (assistent/wissen/useWissenQuellen.js, welt.wissen.v2_dossiers), UNE fois, en LECTURE SEULE : les dossiers stockés (R6
//  dossierLesen) et, si leur clé G3 est an, les observations des dossiers décidés. Seul le bureau avec le droit
//  « ansicht.entscheidungen » lit ; sinon null (« nicht gelesen »), aucun appel. Clé AUS : dossierQuelleDazu rend la liste reçue (même objet).
// ============================================================
import { dossierLesen, messungenLesen, messungAn } from "../dossier/speicher.js";
import { appSupabase } from "../kern/appTor.js"; import { meinRecht } from "./meinRecht1223.js";
import { zwillingBuero } from "../../zwillingRegler/freigabe1216.js";
import { BUERO_PROFILE } from "../../zwillingRegler/stand.js";
import { ANLEGEN_RECHT } from "../ansicht/entscheidung/schalter.js";
import { nachDossierAn } from "./nachDossier1220.js";
import { v2AssistentAn } from "../anschluss/schalter.js";

async function echtesRpc(name, args) {
  try {
    const supabase = appSupabase();
    const { data, error } = supabase ? await supabase.rpc(name, args) : { data: null, error: { code: "" } };
    if (error) return { fehler: true, code: String(error.code || "") };
    return data == null ? { fehler: true, code: "" } : data;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}
export const ECHTE_DIENSTE = Object.freeze({ rpc: echtesRpc, recht: meinRecht, buero: zwillingBuero, bueroProfile: BUERO_PROFILE });

/** → { dossiers, messungen } | null (nicht gelesen). `messungen` : { [id]: [...] } | null (G3 aus oder Lesefehler). */
export async function dossierLaden(ctx, dienste = ECHTE_DIENSTE) {
  let darf = false;
  try { darf = dienste.recht(ANLEGEN_RECHT) === true && dienste.buero() === true; } catch { darf = false; }
  if (!darf) return null;
  const r = await dossierLesen(null, { rpc: dienste.rpc, buero: dienste.buero, bueroProfile: dienste.bueroProfile });
  if (!r.lief || r.grund === "nicht_buero" || !Array.isArray(r.dossiers)) return null;
  let messungen = null;
  if (messungAn()) {
    const ids = r.dossiers.filter((d) => d && d.phase === "entschieden").map((d) => d.id);
    const m = await messungenLesen(ids, { rpc: dienste.rpc, buero: dienste.buero, bueroProfile: dienste.bueroProfile });
    messungen = m.lief ? m.je : null;
  }
  return { dossiers: r.dossiers, messungen };
}

/** Die Quellenliste von useWissenQuellen : Schlüssel AUS (oder der V2-Assistent aus) → dieselbe Liste, dasselbe Objekt. */
export function dossierQuelleDazu(quellen, an = () => nachDossierAn() && v2AssistentAn()) {
  try { return an() ? { ...quellen, v2_dossiers: dossierLaden } : quellen; } catch { return quellen; }
}
