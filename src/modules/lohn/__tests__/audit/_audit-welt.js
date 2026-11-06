// AUDIT calcul (06.11.2026) — monde inventé commun aux bancs audit-lohn-*. Aucune donnée réelle.
import { normSd, statusWirkung, netMinutes, ZUSCHLAG_DEF } from "../../../../lib/lohn.js";
export const MA = "ma-audit-1", NAME = "Audit Probemann";
export const sdMit = (over = {}) => normSd({
  mitarbeiter: [{ id: MA, name: NAME, vertrag: "vollzeit_168", personalnr: "A-9001", funktionen: ["100 SI"] }],
  loehne: { [MA]: { std: 20 } }, ...over });
const montag = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
let n = 0;
export const schicht = (date, von, bis, extra = {}) => ({
  id: `audit-${++n}`, weekTag: "KWA", block: 0, pi: 0, date, monday: montag(date), tag: (date.getDay() + 6) % 7,
  name: NAME, funktion: "100 SI", von, bis, uhrzeit: `${von}-${bis}`, net: netMinutes(von, bis, date),
  status: "", wirk: statusWirkung(""), baustelle: "BS-AUDIT", ...extra });
export { ZUSCHLAG_DEF };
