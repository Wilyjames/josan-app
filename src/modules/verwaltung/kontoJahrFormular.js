// A3 (23.12.2026, R12) — DAS KONTOJAHR IM FORMULAR WECHSELN.
// Vorher blieben „Genommen“ und „Übertrag“ des alten Jahres stehen. Wer für das neue Jahr dieselbe Zahl meinte
// (2026: 2 Tage, 2027: 2 Tage), speicherte 0: die Zahl sah unberührt aus, und unberührt heißt „Wert des neuen Jahres“.
// Jetzt zeigt das Formular gleich die Werte des gewählten Jahres. Was auf dem Schirm steht, wird gespeichert.
// Eine schon getippte Zahl bleibt stehen. Geschrieben wird hier nichts.
import { jahresUebergang } from "./logic.js";

export function kontoJahrWaehlen(entwurf, konto, jahr, opts = {}) {
  const neu = { ...entwurf, jahr };
  if (!entwurf.basis || !/^2[01]\d\d$/.test(String(jahr))) return neu;   // beim Tippen („202“) noch nichts anfassen
  const ziel = (konto && konto.jahr ? jahresUebergang(konto, +jahr, opts).konto : konto) || {};
  neu.basis = { ...entwurf.basis, jahr: +jahr };
  for (const f of ["anspruch", "genommen", "uebertrag"]) {
    const wert = ziel[f] ?? "";
    if (String(entwurf[f] ?? "") === String(entwurf.basis[f] ?? "")) neu[f] = wert;
    neu.basis[f] = wert;
  }
  return neu;
}
