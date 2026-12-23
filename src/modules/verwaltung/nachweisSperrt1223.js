// ============================================================
//  A3-PERSONAL (23.12.2026) — OHNE SPERRE KEIN BLOCKIEREN (Anordnung des Chefs, 23.12.) : die Farbe eines abgelaufenen Nachweises.
//  Rot nur, wenn die Tür des Plans (`nichtPlanbar` → `maPlanbar`) die Person wegen DIESES Nachweises schließt. Sonst ist es eine
//  Erinnerung : orange, « bitte erneuern ». PUR, es wird nichts gelesen und nichts geschrieben.
// ============================================================
import { plansperreHauptAn } from "./plansperreHaupt1223.js";

export const ERINNERUNG_TEXT = "Erinnerung, kein Sperrgrund: bitte erneuern";
export const HAUPT_AUS_TEXT = "Die Plansperre ist insgesamt ausgeschaltet: Gerade sperrt kein Dokument.";

/** @param gesperrt  das Ergebnis von `nichtPlanbar`
 *  @returns (d) => true (sperrt) | false (nur Erinnerung) | null (für dieses Profil verdeckt, also nicht zu sagen) */
export function nachweisSperrt(gesperrt) {
  const jeMa = new Map((gesperrt || []).map((m) => [String(m.id), m.gruende || []]));
  return (d) => {
    if (!d) return null;
    if (d.maskiert) return null;
    if (!plansperreHauptAn()) return false;
    const gruende = jeMa.get(String(d.mitarbeiterId)) || [];
    if (gruende.some((g) => g && ((g.dokumentId && g.dokumentId === d.id) || (g.typId && g.typId === d.typId)))) return true;
    return gruende.some((g) => g && !g.typId) ? null : false;
  };
}
/** Die Farbe einer Zeile : nur ein abgelaufener Nachweis ohne Sperre wechselt von rot auf orange. */
export const nachweisFarbe = (farbe, status, sperrt) => (status === "abgelaufen" && sperrt === false ? "orange" : farbe);
