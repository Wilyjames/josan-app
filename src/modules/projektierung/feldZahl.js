// P1 (23.12.2026) — ce qu'un champ du dossier lit : la règle de la maison (zahlAusDe).
import { zahlAusDe } from "../../lib/format.js";
/** « 15.000 » (volts, mètres, euros) vaut quinze mille ; un KILOMÈTRE s'écrit à trois décimales : « 12.345 » y reste 12,345. */
export const zahlLesen = (text, km = false) => {
  const t = String(text ?? "").trim().replace(/^\+/, "");
  return zahlAusDe(km && !t.includes(",") ? t.replace(".", ",") : t) ?? undefined;
};
