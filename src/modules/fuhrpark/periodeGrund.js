// R33 — hors du fichier de composant (react-refresh : un .jsx n'exporte que des composants).
import { tt } from "../../i18n.js";

/** R33 — LE MOTIF QUE LA PORTE RÉCLAME, DEMANDÉ. `zuordnungPeriodeFehler`
 *  ne cède qu'à un `grund` (« … — Grund angeben ») ; le formulaire « Neue
 *  Periode » n'avait pas ce champ, et la toast réclamait une saisie
 *  impossible. Rend { ok, grund } ou { ok:false, meldung? } (abandon muet). */
export async function periodeGrundKlaeren({ fehler, frage: fragen }) {
  if (!fehler) return { ok: true, grund: null };
  if (!/Grund angeben$/.test(String(fehler))) return { ok: false, meldung: fehler };
  const a = await fragen({ titel: tt("Zeitraum überschneidet sich"), text: tt(fehler),
    eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Mit Grund speichern") });
  const grund = a && a.ok ? String(a.text || "").trim() : "";
  return grund ? { ok: true, grund } : { ok: false };
}
