// P7-LOHN (23.12.2026) — le Sammel-PDF ne porte pas une Freigabe périmée. Monde inventé.
import { beforeEach, describe, expect, it, vi } from "vitest";
const zu = vi.hoisted(() => ({ monat: "" }));
vi.mock("../../abschluss/repository.js", async (echt) => ({ ...(await echt()), abschlussRepository: { istGeschlossen: async (m) => m === zu.monat, list: async () => ({}) } }));

import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { frischeFreigaben } from "../sammelFrisch.js";
import { lohnMonatRechner } from "../lohnMonatRezept.js";
import { freigabeSchluessel } from "../repository.js";

const M = "2026-11";
const mas = [{ id: "m1", name: "Emil Probemann", vertrag: "teilzeit_80" }, { id: "m2", name: "Ada Beispiel", vertrag: "vollzeit_168" }];
const sd = normSd({ mitarbeiter: mas, loehne: { m1: { std: 14 }, m2: { std: 15 } }, funktionsZusaetze: {} });
const e = (ma, iso) => { const d = new Date(iso + "T00:00:00"), wd = (d.getDay() + 6) % 7, mo = new Date(d); mo.setDate(d.getDate() - wd);
  return { id: ma.id + iso, name: ma.name, funktion: "100 SI", von: "08:00", bis: "16:00", net: netMinutes("08:00", "16:00", d), date: d, monday: new Date(Date.UTC(mo.getFullYear(), mo.getMonth(), mo.getDate())).toISOString(), tag: wd, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "B" }; };
// Emil : 88 h en octobre (8 h au compte AZK), 40 h en novembre — son Brutto de novembre dépend de la chaîne.
const einsaetze = [...["01", "02", "05", "06", "07", "08", "09", "12", "13", "14", "16", "19"].map((t) => e(mas[0], `2026-10-${t}`)), ...["02", "03", "04", "05", "06"].map((t) => e(mas[0], `2026-11-${t}`)), e(mas[1], "2026-11-10")];
const konfig = { nurBestaetigt: false }, quellen = { antraege: [], verwaltung: {}, merk: {}, azkEinstellungen: [], azkKorrekturen: [] };
const schirm = Object.fromEntries(lohnMonatRechner({ einsaetze, sd, konfig, lager: { ist: {}, antraege: [], verwaltung: {}, azkEinstellungen: [], merk: {}, azkKorrekturen: [], abschluesse: {} } })(M).rows.map((r) => [r.name, r.brutto]));
const frei = (b1, b2) => ({ [freigabeSchluessel(M, "m1")]: { status: "freigegeben", brutto: b1 }, [freigabeSchluessel(M, "m2")]: { status: "freigegeben", brutto: b2 } });
const los = (freigaben) => frischeFreigaben({ sd, monat: M, einsaetze, konfig, quellen, freigaben });
beforeEach(() => { zu.monat = ""; });

describe("Sammel-PDF et Freigabe", () => {
  it("montants inchangés : tout reste, chaîne AZK comprise (le même Brutto que l'écran)", async () => {
    const f = frei(schirm["Emil Probemann"], schirm["Ada Beispiel"]);
    expect(await los(f)).toEqual({ freigaben: f, veraltet: [] });
  });
  it("un montant a changé : cette Freigabe sort, l'autre reste, et le nom se dit", async () => {
    const f = frei(schirm["Emil Probemann"], schirm["Ada Beispiel"] + 10), r = await los(f);
    expect(r.veraltet).toEqual(["Ada Beispiel"]);
    expect(Object.keys(r.freigaben)).toEqual([freigabeSchluessel(M, "m1")]);
  });
  it("Freigabe d'avant la règle (sans montant), ou mois clos : rien ne sort", async () => {
    expect((await los(frei(undefined, undefined))).veraltet).toEqual([]);
    zu.monat = M;
    expect((await los(frei(1, 1))).veraltet).toEqual([]);
  });
});
