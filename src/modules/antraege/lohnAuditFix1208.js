// ============================================================
//  M3 · 08.12.2026 — AUDIT LOHN, LES GARDES DU VORSCHUSS (n°16, 22, 27).
//  Posées ici et appelées en UNE ligne depuis repository.js : les numéros de
//  ligne que le Gate Sweep cite dans ce fichier ne bougent pas.
//  Sous AUS `lohn:audit_fix_1208` : exactement la lecture d'avant.
// ============================================================
import { auditFix1208An, monatZuGelesen } from "../lohn/auditFix1208.js";

/** n°16 — le mois de la coupe passe par `lohnabzugZielMonat` (règle du 10.11 : une paie « freigegeben » ne change
 *  plus → premier mois non libéré pour cet homme). AUS, mois non daté, sans maId, ou lecture tombée : le mois tel quel. */
export async function vorschussZielMonat(lohnMonat, maId) {
  if (!auditFix1208An() || !/^\d{4}-\d{2}$/.test(String(lohnMonat || "")) || !maId) return lohnMonat;
  try { const { lohnabzugZielMonat } = await import("../kraftstoff/repository.js"); return (await lohnabzugZielMonat(lohnMonat, maId)) || lohnMonat; }
  catch { return lohnMonat; }   // le doute ne reporte pas
}

/** n°27 — voir `monatZuGelesen` (lohn/auditFix1208.js). */
export const vorschussMonatZu = (lohnMonat, abschlussRepository) => monatZuGelesen(lohnMonat, abschlussRepository, "Vorschuss-Abzug");

/** n°22 — un Vorschuss déjà coupé ne part pas à la corbeille : la paie (`uebersicht` filtre `geloescht`) ne verrait plus la coupe. */
export function loeschSperre(abzuege) {
  if (auditFix1208An() && Array.isArray(abzuege) && abzuege.length)
    throw new Error("Vom Lohn bereits abgezogen — zuerst den Abzug im Lohn zurücknehmen, dann löschen");
}
