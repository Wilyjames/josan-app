// Parcours 071 (QM · Plan/Einsatzsteuerung) — la semaine de banc : la semaine
// de démonstration de la maison (demoData, INVENTÉE) posée sur KW 42/2026
// (lundi 12.10, avant le passage à l'heure d'hiver). Contenu par jour :
//   Mo Dorian + Fabian 07:00-15:00 (Erfolgreich) · Di Dorian 20:00-04:30 (nuit)
//   Mi Dorian 08:00-16:00 STORNIERT · Do Fabian 08:00-16:00 AUSFALLSCHICHT …
import { demoData } from "../../lib/demoData.js";

export function kw42() {
  const w = demoData().weeks[0];
  return { ...w, tag: "12.10-18.10.26", monday: new Date(2026, 9, 12).toISOString() };
}
