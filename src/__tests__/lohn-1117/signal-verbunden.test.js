// 17.11.2026 (M6) · le signal « abgelehnt / geändert, aber Istzeit freigegeben » paraît aussi dans la vue PAR PERSONNE
// (lib/smart/verbunden.js) : le filtre sur un nom ne perd plus le champ que lohnZeilenAus accroche à la liste.
// Sans signal (clés éteintes), c'est exactement le filtre d'avant. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { befundKarte } from "../../modules/zeitbefund/leser.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { lohnZeilenAus, lohnAnomalien } from "../../modules/lohn/pruefassistent.js";
import { IST_GILT_SCHALTER, statusMapMitIst } from "../../modules/lohn/istGilt.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
const TAG = "12.10-18.10.26", A = "Testperson Alpha", B = "Testperson Beta", C = "Testperson Gamma";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "BANK-SIGNAL";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde (erfunden)", anr: "A-0001" };
  const zeile = (n) => ({ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === 0 ? "100 SI" : "", gemeldet: d === 0 ? n : "", abgerechnet: "", auto: "" })) });
  b.pers = [zeile(A), zeile(B), zeile(C)];
  return { tag: TAG, monday: new Date(2026, 9, 12).toISOString(), blocks: [b] };
}
const sd = { mitarbeiter: [{ id: "m1", name: A }, { id: "m2", name: B }, { id: "m3", name: C }], loehne: { m1: { std: 20 }, m2: { std: 20 }, m3: { std: 20 } } };
const w = woche();
const einsaetze = weekEinsaetze(w).map((e) => ({ ...e, date: dayDate(w.monday, e.tag), monday: w.monday }));
const K = { nurBestaetigt: true };
const id = (pi) => `${TAG}_0_0_${pi}`;
const quelle = (pfad) => readFileSync(new URL("../../" + pfad, import.meta.url), "utf8");

import { lohnZeilenDerPerson } from "../../modules/lohn/zeilenDerPerson.js";
import { gleicherName } from "../../lib/format.js";

afterEach(() => lohnEntscheidSetzen(IST_GILT_SCHALTER, null));
const IST2 = { [id(0)]: { von: "07:00", bis: "15:30", st: "ok" }, [id(1)]: { von: "07:00", bis: "15:30", st: "ok" } };   // A et B : Istzeit libérée
const refus = () => new Map([[id(0), { st: "abgelehnt" }], [id(1), { st: "abgelehnt" }]]);
const zeilenVon = () => lohnZeilenAus({ res: berechneLohnMonat({ einsaetze, sd, konfig: K, ist: IST2, monat: "2026-10", statusMap: statusMapMitIst(refus(), IST2), befund: befundKarte({ ist: IST2 }) }), statusMap: null, sd });
const signal = (zeilen) => lohnAnomalien(zeilen, null, "2026-10-31").filter((a) => a.typ === "abgelehnt_mit_istzeit").map((a) => a.name);
const fuer = (zeilen, name) => lohnZeilenDerPerson(zeilen, (n) => gleicherName(n, name));

describe("vue par personne · le signal suit la personne", () => {
  it("témoin : la liste entière signale A et B ; un filtre nu sur A perd tout", () => {
    lohnEntscheidSetzen(IST_GILT_SCHALTER, true);
    const zeilen = zeilenVon();
    expect(signal(zeilen).sort()).toEqual([A, B]);
    expect(signal(zeilen.filter((z) => gleicherName(z.name, A)))).toEqual([]);
  });
  it("AN : la vue de A porte le signal de A, pas celui de B ; la vue de C n'en porte aucun", () => {
    lohnEntscheidSetzen(IST_GILT_SCHALTER, true);
    const zeilen = zeilenVon();
    expect(signal(fuer(zeilen, A))).toEqual([A]);
    expect(signal(fuer(zeilen, B))).toEqual([B]);
    expect(signal(fuer(zeilen, C))).toEqual([]);
    expect(Object.keys(fuer(zeilen, A))).toEqual(Object.keys(zeilen.filter((z) => gleicherName(z.name, A))));   // le champ reste non énumérable
  });
  it("sans signal (clé éteinte) : exactement le filtre d'avant, aucun champ ajouté", () => {
    const zeilen = zeilenVon();
    expect(zeilen.abgelehntMitIst).toBeUndefined();
    const meine = fuer(zeilen, A);
    expect(meine).toEqual(zeilen.filter((z) => gleicherName(z.name, A)));
    expect(Object.getOwnPropertyNames(meine)).not.toContain("abgelehntMitIst");
  });
  it("la vue par personne passe par lohnZeilenDerPerson", () => {
    expect(quelle("lib/smart/verbunden.js")).toContain("const meine = lohnZeilenDerPerson(zeilen, (n) => gleicherName(n, name));");
  });
});
