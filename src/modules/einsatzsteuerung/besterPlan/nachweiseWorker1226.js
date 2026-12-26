// 26.12.2026 · In einem Worker : das Ja / Nein des Servers, das die Seite gefragt hat (nachweise1226.js, `stand.nachweise.urteile`), wird dort der medizinische Richter. Hier geht keine Frage hinaus.
import { medizinRichterSetzen } from "../../v2/anschluss/juges/dokumente.js";
import { maPlanbarVerdeckt, medizinAntwortenSetzen } from "../../verwaltung/medizinUrteil.js";

export function nachweiseImWorker(stand) {
  const u = stand && stand.nachweise && stand.nachweise.urteile;
  if (!Array.isArray(u)) { medizinRichterSetzen(null); return; }
  medizinAntwortenSetzen(u); medizinRichterSetzen((...a) => maPlanbarVerdeckt(...a));
}
