// I163e · entrées inventées du banc des dates (fix:datum_anzeige_1219) : jours, minutes epoch, instants ISO — été et hiver,
// passage d'année, valeurs illisibles. Aucune donnée réelle.
import { berlinMinuten } from "../../../kern/zeit.js";
export const EINGABEN = Object.freeze({
  tage: ["2026-12-18", "2027-01-04", "2026-07-13", "2026-12-31T23:30:00Z", "x", "", null],
  minuten: [berlinMinuten("2026-12-18", "21:05"), berlinMinuten("2027-01-01", "00:30"), berlinMinuten("2026-07-13", "18:00")],   // datumText / berlinZeitText : minute valide (les appelants filtrent)
  minutenAlle: [berlinMinuten("2026-12-18", "21:05"), berlinMinuten("2027-01-01", "00:30"), berlinMinuten("2026-07-13", "18:00"), null, "x"],   // berlinMinute : « nicht gelesen » sinon
  isos: ["2026-12-14T17:00:00Z", "2026-07-13T16:00:00Z", "2026-12-31T23:30:00Z", "kaputt", null],
  jetzt: berlinMinuten("2026-12-19", "10:00"),
  fristen: [
    { faelligAm: berlinMinuten("2026-12-18", "21:05"), verantwortlich: "Disposition" },
    { faelligAm: berlinMinuten("2026-12-18", "21:05") },
    { faelligAm: berlinMinuten("2026-12-20", "08:00"), verantwortlich: "Disposition" },
    {},
  ],
  heute: ["2026-12-18", "2026-12-29", "kaputt"],
});
