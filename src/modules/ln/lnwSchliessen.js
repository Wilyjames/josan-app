import { tt } from "../../i18n.js";

/** REV-LN 1111 · D3 — « Schließen » avec des changements ouverts DEMANDE avant
 *  de les jeter (avant : fermé sans un mot, saisie perdue). Sans changement
 *  ouvert, on ferme comme avant. Rend `true` si la fenêtre s'est fermée. */
export async function schliessenMitFrage(offeneZahl, frageFn, onFertig) {
  if (offeneZahl > 0) {
    const ja = await frageFn({
      titel: tt("Änderungen verwerfen?"),
      text: `${offeneZahl} ${tt(offeneZahl === 1 ? "Änderung ist noch nicht gespeichert." : "Änderungen sind noch nicht gespeichert.")}`,
      okLabel: tt("Verwerfen und schließen"), abbrechenLabel: tt("Weiter bearbeiten"), gefahr: true,
    });
    if (!ja) return false;
  }
  if (typeof onFertig === "function") onFertig();
  return true;
}
