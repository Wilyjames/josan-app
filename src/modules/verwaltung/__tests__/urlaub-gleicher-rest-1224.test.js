// 24.12.2026 — En janvier, avant le passage d'année, chaque écran montre le même droit et le même reste. Monde inventé.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { urlaubMaKonto } from "../urlaubMaAnzeige.js";
import { urlaubAnspruchStandardFest } from "../urlaubSaisieFest.js";
import { urlaubAnspruchAnzeige, urlaubRestAnzeige } from "../logic.js";
import { resturlaubJeName } from "../../abwesenheit/resturlaub.js";
import { personalLesen } from "../../planspiel1215/host/innenPersonal1223.js";

const JETZT = new Date("2027-01-11T10:00:00Z");
const NEU = { id: "m1", name: "Anna Muster", vertrag: "vollzeit_168", eintritt: "2026-10-01", urlaubTage: 24 };   // 2026 : 6 Tage ; 2027 : 24
const leer = { jahr: 2026, anspruch: "", genommen: 0, uebertrag: 0 };
const telefon = (ma, roh) => {
  const { konto, std, yr } = urlaubMaKonto(roh, JETZT, { standard: urlaubAnspruchStandardFest(ma, roh.jahr), belegt: {}, ma });
  return { jahr: yr, anspruch: urlaubAnspruchAnzeige(konto, std).wert, rest: urlaubRestAnzeige(konto, JETZT, std, {}).wert };
};
const liste = (ma, roh) => { const r = resturlaubJeName({ mitarbeiter: [ma], urlaubKonto: { [ma.id]: roh }, now: JETZT }).get(ma.name); return { jahr: r.jahr, anspruch: r.anspruch, rest: r.wert }; };
const plan = async (ma, roh) => {
  const welt = { "app:stammdaten": { mitarbeiter: [ma] }, "state:psaq": {}, "state:verwaltung": { urlaubKonto: { [ma.id]: roh } }, "state:antraege": [], "state:buero": [] };
  const [r] = await personalLesen({ weeks: [] }, ["urlaubverw"], "chefin", { lesen: async (k) => welt[k], recht: () => true, jetzt: JETZT });
  return { anspruch: r.urlaub.anspruch, rest: r.urlaub.rest };
};

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
  _readFromFuerBank({ "verwaltung:urlaub_saisie_fest": "ein", "verwaltung:ad4_urlaub_anteilig": "ein", "lohn:urlaub_regel": "an", "lohn:urlaub_regel_tage": "an", "urlaub:jahreswechsel_18h": "an", "urlaub:volles_jahr_1223": "an", "urlaub:vertrag_am_1224": "an" }); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank({}); });

describe("11.01.2027, compte encore de 2026", () => {
  it("entrée au 01.10.2026 : 24 jours de 2027 + 6 de report, partout", async () => {
    expect(telefon(NEU, leer)).toEqual({ jahr: 2027, anspruch: 24, rest: 30 });
    expect(liste(NEU, leer)).toEqual({ jahr: 2027, anspruch: 24, rest: 30 });
    expect(await plan(NEU, leer)).toEqual({ anspruch: 24, rest: 30 });
  });
  it("prorata saisi à la main au compte (6) : 2027 montre le droit entier", async () => {
    const roh = { ...leer, anspruch: 6 };
    expect(telefon(NEU, roh)).toEqual({ jahr: 2027, anspruch: 24, rest: 30 });
    expect(liste(NEU, roh)).toEqual({ jahr: 2027, anspruch: 24, rest: 30 });
    expect(await plan(NEU, roh)).toEqual({ anspruch: 24, rest: 30 });
  });
  it("compte déjà passé : rien ne change", () => {
    const roh = { jahr: 2027, anspruch: "", genommen: 2, uebertrag: 6 };
    expect(telefon(NEU, roh)).toEqual({ jahr: 2027, anspruch: 24, rest: 28 }); expect(liste(NEU, roh)).toEqual({ jahr: 2027, anspruch: 24, rest: 28 });
  });
  it("sans le passage automatique (clé éteinte) : le droit de l'année écrite, comme hier", () => {
    _readFromFuerBank({ "verwaltung:urlaub_saisie_fest": "ein" }); const roh = { ...leer, anspruch: 24 };
    const { std } = urlaubMaKonto(roh, JETZT, { standard: 24, belegt: {}, ma: NEU }); expect(std).toBe(24);
  });
});
