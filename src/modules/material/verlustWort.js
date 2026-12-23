// MA-2 · 23.12.2026 — der Satz nach « Verlust melden » : liegt die Meldung noch auf dem Gerät (kein Netz), sagt er das, statt « das Büro prüft ».
import { VERLUST_MA_TEXTE } from "./verlustNachtraeglich.js";
export const verlustWort = (wartend, tt) => ((wartend || []).some((x) => x && x.key === "state:material")
  ? "⏳ " + tt("Auf diesem Gerät gespeichert. Die Meldung geht hinaus, sobald Netz da ist.") : "✓ " + tt(VERLUST_MA_TEXTE.gesendet));
