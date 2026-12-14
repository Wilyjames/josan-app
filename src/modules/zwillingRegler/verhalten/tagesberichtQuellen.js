// ============================================================
//  Z1 · F5b (13.12.2026) · row 108 — les trois magasins de l'Ist pour le Tagesbericht vorbelegt.
//  La MÊME lecture que la Zeiterfassung (zeitbefund/components/Zeiterfassung.jsx, requête
//  [...ZEITBEFUND_QK, "magazine"]) : mêmes clés, même forme, donc même entrée de cache, invalidée par chaque
//  écriture du dépôt zeitbefund. Dans un fichier à part : la TodoEcke importe TagesberichtZwilling.jsx, et la
//  carte temps réel (scripts/echtzeit-karte.mjs) prêterait sinon ces clés à ses propres requêtes.
// ============================================================
import { sGet } from "../../../lib/storage.js";

export async function istMagazineLesen() {
  const [a, i, d] = await Promise.all([sGet("state:anwesen", null), sGet("state:ist", null), sGet("state:durchfuehrung", null)]);
  return { anwesen: a, ist: i, durchfuehrung: d };
}
