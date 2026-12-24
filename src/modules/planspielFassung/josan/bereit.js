// JOSAN UND ZWILLING, EIN KOPF · DIE STADT IST SCHON GELESEN (SRV2, 24.12.2026) — la clé josan:stadt_bereit_1224, livrée AUS (exactement « an »).
//  AN : ① Josan prend la lecture du moteur de la ville quand il est là (host/halten.js#mitlesen), au lieu de tout relire ; ② la lecture gardée d'un compte qui a plus de
//  AUFFRISCHEN_MS est refaite une fois par session, au repos (vorbereiten/anstoss.js).
import { schalterAn } from "../../../lib/schalterKarte.js";
export const STADT_BEREIT_SCHALTER = "josan:stadt_bereit_1224";
export const AUFFRISCHEN_MS = 30 * 60000;
export function stadtBereitAn(an = schalterAn) { try { return an(STADT_BEREIT_SCHALTER) === true; } catch { return false; } }
/** Josan lit la ville lui-même en ce moment : la préparation attend, sinon les deux lectures se ralentissent. */
let LIEST = 0;
export async function josanLiestWaehrend(f) { LIEST++; try { return await f(); } finally { LIEST--; } }
export async function josanAbwarten(maxMs = 15000, schritt = 250) { for (let t = 0; LIEST > 0 && t < maxMs; t += schritt) await new Promise((r) => setTimeout(r, schritt)); return LIEST === 0; }
