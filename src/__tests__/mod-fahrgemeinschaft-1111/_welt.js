// Monde de banc inventé — aucune personne réelle.
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
export const TAG = "2026-09-07";
export const BS = "Worms Hbf";
export function leeren() { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); }
export const vorschlag = (extra = {}) => ({ datum: TAG, baustelle: BS,
  fahrer: { maId: "ma-a", name: "Anton Beispiel", start: "Musterweg 1, 67547 Worms" },
  mitfahrer: [{ maId: "ma-b", name: "Bruno Muster", start: "Probegasse 2, 67547 Worms" }],
  plaetze: 4, fahrzeugId: "privat", fahrzeugArt: "privat", kmErsparnis: 10, ...extra });
