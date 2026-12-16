// ============================================================
//  V2 · R-C — LECTEUR BÜRO (lecture seule). Le Vertretungsplan du serveur (`vertretungRepository.plan`, rpc
//  tagesbericht_vertretungsplan, leitung seule, ≤ 62 jours), projeté par `planProjizieren` (tagesbericht/
//  vertretungQuelle.js, pur). Clés de l'app tagesbericht:modul ET tagesbericht:vertretung : sans elles le serveur
//  refuse (42501) → « nicht gelesen ». Aucun motif d'absence n'est lu (le serveur n'en rend pas).
// ============================================================
import { planProjizieren } from "../../../tagesbericht/vertretungQuelle.js";
import { quelleLesen } from "./werkzeuge.js";

/** `laden` : async () → la réponse brute du plan ({ von, bis, funktionen, tage, fenster, raenge, kann_nicht }). */
export async function bueroLesen({ laden = null, heute = null } = {}) {
  const r = await quelleLesen(laden);
  const plan = r.stand === "gelesen" ? planProjizieren(r.daten, { heute }) : null;
  return { plan, quellen: { vertretungsplan: plan ? "gelesen" : "nicht gelesen" } };
}
