// HOTFIX ausgabe-art (Inhaber 13.11.2026) — le mot de la manière de remise, PUR (aucun interrupteur, aucun stockage) :
// lu par le Verlauf (logic.js materialDokumentVerlauf → colonne « Dokumentation ») et le Journal (MaterialVerfolgung).
import { clean } from "../../lib/format.js";

export const UEBERGABE = Object.freeze({ PERSOENLICH: "persoenlich", ABGELEGT: "abgelegt" });

/** Das Wort des Verlaufs ; null bei Bewegungen ohne dieses Feld (alte Zeilen). */
export function uebergabeWort(b) {
  if (!b) return null;
  if (b.uebergabe === UEBERGABE.ABGELEGT) return "📍 Abgelegt: " + (clean(b.ablageOrt) || "—");
  if (b.uebergabe === UEBERGABE.PERSOENLICH) return "🤝 Persönlich übergeben";
  return null;
}
