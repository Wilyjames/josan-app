// R33 — hors du fichier de composant (react-refresh : un .jsx n'exporte que des composants).
import { tt } from "../../i18n.js";

/** R33 — LE MOTIF QUE LA PORTE RÉCLAME, DEMANDÉ. `zuordnungPeriodeFehler`
 *  ne cède qu'à un `grund` (« … — Grund angeben ») ; le formulaire « Neue
 *  Periode » n'avait pas ce champ, et la toast réclamait une saisie
 *  impossible. Rend { ok, grund } ou { ok:false, meldung? } (abandon muet). */
export async function periodeGrundKlaeren({ fehler, frage: fragen }) {
  if (!fehler) return { ok: true, grund: null };
  if (!/Grund angeben$/.test(String(fehler))) return { ok: false, meldung: fehler };
  // Etappe 3 (Browser) : die Sofort-Zuordnung eines Zweitwagens fragte unter « 🗑 Zeitraum überschneidet
  // sich » — weder ein Löschen noch ein Zeitraum. Der Titel nennt jetzt den Fall, ohne Gefahr-Farbe.
  const titel = /fährt bereits/.test(String(fehler)) ? tt("Zweites Fahrzeug") : tt("Zeitraum überschneidet sich");
  const a = await fragen({ titel, gefahr: false, text: tt(fehler),
    eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Mit Grund speichern") });
  const grund = a && a.ok ? String(a.text || "").trim() : "";
  return grund ? { ok: true, grund } : { ok: false };
}
