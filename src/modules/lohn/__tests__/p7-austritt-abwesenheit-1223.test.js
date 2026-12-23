// P7-LOHN (23.12.2026) — lohn:austritt_abwesenheit_1223 : le dernier mois d'un sorti, fiche retirée ou non.
// Monde inventé. Référence = la même personne, fiche encore là. Clés de la maison : P7_CLES=<tsv> P7_MESURE=<fichier> pour la mesure.
import { beforeEach, afterAll, describe, expect, it } from "vitest";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { mitarbeiterEntfernen } from "../../../lib/stammdaten.js";
import { berechneLohnMonat } from "../logic.js";
import { kategorienJeMaBauer, lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { azkAuszahlungBauer, azkKategorienJeMaBauer } from "../azkAuszahlungMonat.js";

const mesure = (was, x) => { if (process.env.P7_MESURE) appendFileSync(process.env.P7_MESURE, `${was} ${JSON.stringify(x)}\n`); };
const KEY = "lohn:austritt_abwesenheit_1223";
const tsv = process.env.P7_CLES;
const maison = tsv && existsSync(tsv) ? Object.fromEntries(readFileSync(tsv, "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")).filter(([k]) => !/^kvs:|^lies_zeile|^schreib_zeile/.test(k))) : {};
const schalte = (an) => _readFromFuerBank({ ...maison, ...(an ? { [KEY]: "an" } : {}) });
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

describe("① Urlaub et Krank du dernier mois", () => {
  const frei = new Set(["2026-12-07", "2026-12-08", "2026-12-14", "2026-12-15", "2026-12-16"]);
  const einsaetze = werktage("2026-12").filter((t) => !frei.has(t) && t <= "2026-12-30").map((t) => einsatz(t));
  const antraege = [{ id: "k", typ: "krank", status: "genehmigt", name: NAME, maId: "m1", von: "2026-12-07", bis: "2026-12-08" },
    { id: "u", typ: "urlaub", status: "genehmigt", name: NAME, maId: "m1", von: "2026-12-14", bis: "2026-12-16" }];
  const mois = { einsaetze, antraege, monat: "2026-12" };
  it("AUS : la fiche retirée perd ses cinq jours (le défaut) ; AN : comme avec la fiche", () => {
    const mit = rechne({ ...mois, sd: stamm({ austritt: "2026-12-30" }) });
    const aus = rechne({ ...mois, sd: weg(stamm(), "2026-12-30") });
    schalte(true);
    const an = rechne({ ...mois, sd: weg(stamm(), "2026-12-30") });
    mesure("MESURE ①", { mit, aus, an });
    expect(aus).toBeLessThan(mit);
    expect(an).toBe(mit);
  });
  it("AN : rien n'est payé après la sortie", () => {
    schalte(true);
    const lang = [{ ...antraege[1], bis: "2026-12-31" }];
    const sd = weg(stamm(), "2026-12-15");
    const tage = kategorienJeMaBauer({ antraege: lang, sd, einsaetze: [einsatz("2026-12-01")] })("2026-12");
    expect(tage.get("emil probemann").map((k) => k.datum)).toEqual(["2026-12-14", "2026-12-15"]);
  });
  it("AN : les deux cartes disent la même chose", () => {
    schalte(true);
    const sd = weg(stamm(), "2026-12-30");
    expect([...azkKategorienJeMaBauer({ antraege, sd, einsaetze })("2026-12")]).toEqual([...kategorienJeMaBauer({ antraege, sd, einsaetze })("2026-12")]);
  });
});

describe("② la retenue AZK, fiche retirée après la fin du mois", () => {
  const einsaetze = werktage("2026-12").map((t) => einsatz(t, "18:00"));
  const zwei = (sd) => ["2026-12", "2027-01"].map((monat) => rechne({ sd, einsaetze, monat }) || 0);
  it("AUS : décembre perd sa retenue ; AN : décembre comme avec la fiche, et le total des deux mois aussi", () => {
    const mit = zwei(stamm({ austritt: "2027-01-04" }));
    const aus = zwei(weg(stamm(), "2027-01-04"));
    schalte(true);
    const an = zwei(weg(stamm(), "2027-01-04"));
    mesure("MESURE ②", { mit, aus, an });
    expect(aus[0]).toBeGreaterThan(mit[0]);
    expect(an).toEqual(mit);
  });
});

describe("③ qui n'est pas concerné", () => {
  it("AUS et AN : une personne revenue sous le même nom, un sorti d'un mois d'avant, une fiche vivante", () => {
    const einsaetze = werktage("2026-12").map((t) => einsatz(t));
    const zurueck = { ...weg(stamm(), "2026-11-10") }; zurueck.mitarbeiter = [...zurueck.mitarbeiter, { ...ma, id: "m9" }]; zurueck.loehne = { ...zurueck.loehne, m9: { std: 16 } };
    for (const sd of [zurueck, weg(stamm(), "2026-11-10"), stamm()]) {
      schalte(false); const aus = rechne({ sd, einsaetze, monat: "2026-12" });
      schalte(true); expect(rechne({ sd, einsaetze, monat: "2026-12" })).toBe(aus);
    }
  });
  it("le registre garde l'entrée et le côté Büro sous AN seulement", () => {
    const sd = stamm({ einsatzbereich: "buero" });
    expect(weg(sd, "2026-12-30").austritte.m1).not.toHaveProperty("einsatzbereich");
    schalte(true);
    expect(weg(sd, "2026-12-30").austritte.m1).toMatchObject({ einsatzbereich: "buero", eintritt: "2024-01-01" });
    expect(kategorienJeMaBauer({ sd: weg(sd, "2026-12-30"), einsaetze: [einsatz("2026-12-01")], antraege: [{ typ: "urlaub", status: "genehmigt", name: NAME, von: "2026-12-14", bis: "2026-12-14" }] })("2026-12").has("emil probemann")).toBe(false);
  });
});
