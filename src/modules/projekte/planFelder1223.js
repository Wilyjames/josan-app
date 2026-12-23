// ============================================================
//  23.12.2026 — LE PLAN NE FAIT PLUS RETAPER LE PROJET. Kunde, Projekt-Nr., Share-ID et SAP sont déjà au projet ; le
//  Wochenplan les redemandait champ par champ. Après la saisie de l'A-Nr. ou de la Projekt-Nr., les champs encore vides
//  du jour viennent du projet, s'il est UNIQUE. Rien d'écrit n'est remplacé, et l'écran dit ce qu'il a posé.
// ============================================================
import { queryClient } from "../../data/queryClient.js";
import { WOCHENPLAN_PROJEKTE_QK, wochenplanProjekteLesen } from "./wochenplanProjekte.js";
import { felderAusProjekt } from "./einsatzProjekt.js";

const WORT = { kunde: "Kunde", anr: "A-Nr.", pnr: "Projekt-Nr.", shareId: "Share-ID", sap: "SAP-Nr." };

/** `tag` : le jour du plan ; `schreiben(felder)` : la porte du plan. Projets illisibles : rien, la saisie reste. */
export async function planAusProjekt({ tag, feld, wert, schreiben, melden, tt = (x) => x, lesen = null }) {
  let projekte;
  try { projekte = await (lesen ? lesen() : queryClient.fetchQuery({ queryKey: WOCHENPLAN_PROJEKTE_QK, queryFn: wochenplanProjekteLesen, staleTime: 60000 })); } catch { return null; }
  const r = felderAusProjekt(tag, feld, wert, projekte);
  if (!r) return null;
  schreiben(r.felder);
  if (melden) melden(`${tt("Aus dem Projekt übernommen")}: ${Object.keys(r.felder).map((k) => tt(WORT[k])).join(", ")}`);
  return r;
}
