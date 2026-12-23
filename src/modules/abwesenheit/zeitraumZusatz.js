// MA-TELEFON 23.12.2026 — « Krank 28.12.2026 – 29.12.2026 · 28.12.2026→29.12.2026 » : la période deux fois dans « Meine Anträge ».
// Elle ne s'ajoute que si le texte de la demande ne la dit pas déjà ; un seul jour ne s'écrit pas « 30.12. – 30.12. ».
import { berlinDatum } from "../../lib/dates.js";
export function zeitraumZusatz(a) {
  if (!a || !a.von) return "";
  const von = berlinDatum(a.von), bis = berlinDatum(a.bis || a.von);
  if ([a.detail, a.text, a.grund].some((t) => typeof t === "string" && (t.includes(von) || t.includes(String(a.von).slice(0, 10))))) return "";
  return " · " + (von === bis ? von : von + " – " + bis);
}
