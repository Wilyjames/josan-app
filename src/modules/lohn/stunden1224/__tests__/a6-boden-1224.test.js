// A6 (24.12.2026) — régler en groupe ne change aucun salaire : le minimum de 8 heures se juge sur ce que la paie paie VRAIMENT ce jour-là. Monde inventé.
import { describe, expect, it } from "vitest";
import { normSd } from "../../../../lib/lohn.js";
import { emptyBlock } from "../../../../lib/woche.js";
import { durchziehen } from "../../../../lib/inSchritten1223.js";
import { eKey } from "../../../zeitbefund/adapter.js";
import { befundKarte } from "../../../zeitbefund/leser.js";
import { lohnEinsaetzeAus } from "../../lohnMonatQuelle.js";
import { EINZELN, stundenFaelle } from "../faelle.js";

const sd = normSd({ istToleranz: 15, mitarbeiter: [{ id: "m0", name: "Nora Erfunden", vertrag: "vollzeit_168" }], loehne: { m0: { std: 20 } } });
const TAG = "16.11-22.11.26", D = 1;   // mardi 17.11.2026
const block = (zeit, zeilen = 1) => { const b = emptyBlock(); b.titles[D] = "Probe"; b.days[D] = { ...b.days[D], uhrzeit: zeit };
  b.pers = Array.from({ length: zeilen }, (_, i) => ({ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === D ? (i ? "300 SAS" : "100 SI") : "", gemeldet: d === D ? "Nora Erfunden" : "", maId: d === D ? "m0" : "", abgerechnet: "", auto: "" })) })); return b; };
const faelle = (blocks, ist, nichtBezahlt = []) => {
  const weeks = [{ tag: TAG, monday: new Date(2026, 10, 16).toISOString(), blocks }], mag = { anwesen: {}, ist, durchfuehrung: {}, antraege: [], conf: {}, zusatz: {} };
  const einsaetze = lohnEinsaetzeAus({ weeks, stammdaten: sd }).map((e) => (nichtBezahlt.includes(e.id) ? { ...e, lohnZaehltNicht: true } : e));
  return durchziehen(stundenFaelle({ weeks, magazine: mag, einsaetze, befund: befundKarte(mag), sd, abschluss: {} }));
};
const kurz = { [eKey(TAG, 0, D, 0)]: { von: "09:15", bis: "12:00", st: "ok" } };   // 2:45 au lieu de 4:00

describe("un jour court à côté d'une autre Schicht", () => {
  it("l'autre Schicht est payée : le jour fait plus de 8 heures, la Schicht va dans le groupe", () => {
    expect(faelle([block("08:00-12:00"), block("13:00-23:00")], kurz)).toMatchObject([{ minuten: 165, einzeln: "" }]);
  });
  it("l'autre Schicht n'est pas payée (pas confirmée) : la paie complète le jour à 8 heures, donc un par un", () => {
    expect(faelle([block("08:00-12:00"), block("13:00-23:00")], kurz, [eKey(TAG, 1, D, 0)])).toMatchObject([{ andere: 0, einzeln: EINZELN.boden }]);
  });
  it("la Schicht elle-même n'est pas payée aujourd'hui : un par un", () => {
    expect(faelle([block("08:00-12:00"), block("13:00-23:00")], kurz, [eKey(TAG, 0, D, 0)])[0].einzeln).toBe(EINZELN.anders);
  });
  it("deux lignes de la même personne dans la même case : un par un", () => {
    expect(faelle([block("08:00-18:00", 2)], { [eKey(TAG, 0, D, 0)]: { von: "08:00", bis: "19:00", st: "ok" } })[0].einzeln).toBe(EINZELN.doppelt);
  });
});
