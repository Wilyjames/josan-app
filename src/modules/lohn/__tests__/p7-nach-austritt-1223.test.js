// P7-LOHN (23.12.2026) — lohn:nach_austritt_unbezahlt_1223 : un Urlaub ou un Krank accordé au-delà de la sortie ne se paie plus au chantier.
// Monde inventé. Clés de la maison : P7_CLES=<tsv> P7_MESURE=<fichier> pour la mesure.
import { beforeEach, afterAll, describe, expect, it } from "vitest";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { mitarbeiterEntfernen } from "../../../lib/stammdaten.js";
import { berechneLohnMonat } from "../logic.js";
import { kategorienJeMaBauer, lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { azkAuszahlungBauer } from "../azkAuszahlungMonat.js";
import { kategorienAusDaten } from "../nachweis.js";

const mesure = (was, x) => { if (process.env.P7_MESURE) appendFileSync(process.env.P7_MESURE, `${was} ${JSON.stringify(x)}\n`); };
const KEY = "lohn:nach_austritt_unbezahlt_1223", tsv = process.env.P7_CLES;
const maison = tsv && existsSync(tsv) ? Object.fromEntries(readFileSync(tsv, "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")).filter(([k]) => !/^kvs:|^lies_zeile|^schreib_zeile/.test(k))) : {};
const schalte = (an) => _readFromFuerBank({ "lohn:algo_okt_1114": "an", ...maison, ...(an ? { [KEY]: "an" } : {}) });
beforeEach(() => schalte(false));
afterAll(() => _readFromFuerBank({}));

const NAME = "Emil Probemann";
const ma = { id: "m1", name: NAME, vertrag: "vollzeit_168", eintritt: "2024-01-01" };
const stamm = (extra = {}) => normSd({ mitarbeiter: [{ ...ma, ...extra }, { id: "m2", name: "Ada Bleibt", vertrag: "vollzeit_168" }], loehne: { m1: { std: 16 }, m2: { std: 16 } }, funktionsZusaetze: {} });
const einsatz = (iso, bis = "16:00") => {
  const d = new Date(iso + "T00:00:00"), wd = (d.getDay() + 6) % 7, mo = new Date(d); mo.setDate(d.getDate() - wd);
  return { id: "e" + iso, name: NAME, funktion: "100 SI", von: "08:00", bis, net: netMinutes("08:00", bis, d), date: d,
    monday: new Date(Date.UTC(mo.getFullYear(), mo.getMonth(), mo.getDate())).toISOString(), tag: wd, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "B" };
};
const werktage = (monat) => { const out = []; for (let i = 1; i <= 31; i++) { const iso = `${monat}-${String(i).padStart(2, "0")}`, d = new Date(iso + "T00:00:00"); if (iso === `${monat}-${String(d.getDate()).padStart(2, "0")}` && d.getDay() % 6) out.push(iso); } return out; };
const rechne = ({ sd, einsaetze, antraege = [], monat }) => {
  const kategorienJeMaFuer = kategorienJeMaBauer({ antraege, sd, einsaetze });
  const azkAuszahlungFuer = azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer });
  const r = berechneLohnMonat(lohnMonatArgumente({ einsaetze, sd, konfig: { nurBestaetigt: false }, monat, kategorienJeMaFuer, azkAuszahlungFuer }));
  const z = r.rows.find((x) => x.name === NAME);
  return z ? Math.round(z.brutto * 100) / 100 : null;
};
const weg = (sd, tag) => mitarbeiterEntfernen(sd, sd.mitarbeiter.findIndex((m) => m.id === "m1"), tag);

const urlaub = (bis, typ = "urlaub") => [{ id: "u", typ, status: "genehmigt", name: NAME, maId: "m1", von: "2026-12-10", bis }];
const einsaetze = ["2026-12-07", "2026-12-08", "2026-12-09"].map((t) => einsatz(t));
const lohn = (sd, antraege, monat = "2026-12") => rechne({ sd, einsaetze, antraege, monat });

describe("sortie le 10.12., absence accordée jusqu'au 18.12.", () => {
  for (const typ of ["urlaub", "krank"]) it(`${typ} : AUS payé jusqu'au 18. (le défaut) ; AN comme une absence finie le 10.`, () => {
    const sd = stamm({ austritt: "2026-12-10" });
    const bis10 = lohn(sd, urlaub("2026-12-10", typ)), aus = lohn(sd, urlaub("2026-12-18", typ));
    schalte(true); const an = lohn(sd, urlaub("2026-12-18", typ));
    mesure(`MESURE ${typ}`, { bis10, aus, an });
    expect(aus).toBeGreaterThan(bis10); expect(an).toBe(bis10);
  });
  it("AN : le mois d'après ne paie rien, et le jour de la sortie reste payé", () => {
    schalte(true); const sd = stamm({ austritt: "2026-12-10" });
    const tage = (monat) => kategorienAusDaten({ monat, ma: sd.mitarbeiter.find((m) => m.id === "m1"), antraege: urlaub("2027-01-15"), sd }).map((k) => k.datum);
    expect(tage("2026-12")).toEqual(["2026-12-10"]); expect(tage("2027-01")).toEqual([]);
  });
  it("AUS et AN identiques : sans sortie, sortie plus tard, travail fait après la sortie, jour Büro validé", () => {
    const messe = () => [lohn(stamm(), urlaub("2026-12-18")), lohn(stamm({ austritt: "2026-12-31" }), urlaub("2026-12-18")), lohn(stamm({ austritt: "2026-12-08" }), []),
      kategorienAusDaten({ monat: "2026-12", ma: { id: "m1", name: NAME, austritt: "2026-12-10" }, buero: [{ maId: "m1", datum: "2026-12-14", stunden: 5, geprueft: true }], sd: stamm() })];
    const aus = messe(); schalte(true); expect(messe()).toEqual(aus);
  });
  it("AN : la fiche retirée suit le registre des sorties", () => {
    schalte(true); const sd = weg(stamm(), "2026-12-10");
    expect(kategorienAusDaten({ monat: "2026-12", ma: { id: "m1", name: NAME }, antraege: urlaub("2026-12-18"), sd }).map((k) => k.datum)).toEqual(["2026-12-10"]);
  });
});
