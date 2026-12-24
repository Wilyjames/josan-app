// MA-TELEFON 24.12.2026 (G4 de MA-RECETTE) — l'étiquette « Vertrag … h/Woche » quand aucune semaine n'est comptée.
// Sans Einsatz, stundenkontoSoll rend le contrat de la fiche, même s'il ne commence que la semaine d'après. Ici : celui de la semaine
// de `jetzt`, lu à son lundi comme le Soll. Aucune heure ne change : sans semaine, le Soll vaut zéro.
import { isoDay } from "../../../lib/dates.js";
import { vertragsWochenstunden } from "../../../lib/vertragsWochen.js";

export function mitVertragJetzt(sk, { sd, ma, jetzt, ziel }) {
  if (sk.wochen) return sk;
  const mo = new Date(jetzt); mo.setDate(mo.getDate() - ((mo.getDay() + 6) % 7));
  const v = vertragsWochenstunden(sd, ma, isoDay(mo), ziel);
  return { ...sk, von: v.stunden, bis: v.stunden, fehlt: v.fehlt, quelle: v.quelle };
}
