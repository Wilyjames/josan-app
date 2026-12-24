// 24.12.2026 — La liste, le CSV et le Personalbuch disent les jours que le compte débite, dans l'unité de CE compte. Monde inventé.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { abwesenheitsListe, abwesenheitenCsv } from "../logic.js";
import { personalbuch } from "../../dokumentation/buecher/verwaltung.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";

const DORA = { id: "m3", name: "Dora Probe", arbeitstage: [1, 2, 3] };
const A = { id: "u1", typ: "urlaub", status: "genehmigt", art: "Urlaub", name: DORA.name, maId: "m3", von: "2026-11-16", bis: "2026-11-20" };
const HEUTE = new Date("2026-11-01T10:00:00Z");
const PERSON = { m3: { jahr: 2026, genommen: 2, einheit: "personne" } }, LU_VE = { m3: { jahr: 2026, genommen: 2 } };
const tage = (urlaubKonto, a = A, mitarbeiter = [DORA]) => abwesenheitsListe({ antraege: [a], mitarbeiter, heute: HEUTE, urlaubKonto }).urlaub[0].tage;

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _readFromFuerBank({ "verwaltung:urlaub_saisie_fest": "ein", "lohn:urlaub_regel": "an", "lohn:urlaub_regel_tage": "an" }); });
afterEach(() => { _readFromFuerBank({}); setDemo(false); });

describe("une semaine d'une personne à trois jours", () => {
  it.each([["compte en jours de la personne", PERSON, 3], ["compte lundi-vendredi", LU_VE, 5]])("%s : la liste dit ce que la réservation débite", async (_, konten, n) => {
    await sSet("state:verwaltung", { urlaubKonto: konten });
    expect((await verwaltungRepository.urlaubVerbuchen({ maId: "m3", ma: DORA, antragId: "u1", von: A.von, bis: A.bis, art: A.art, akteur: "Test" })).tage).toBe(n);
    expect(tage((await sGet("state:verwaltung", null)).urlaubKonto)).toBe(n);
  });
  it("le CSV dit 3", () => {
    expect(abwesenheitenCsv(abwesenheitsListe({ antraege: [A], mitarbeiter: [DORA], heute: HEUTE, urlaubKonto: PERSON })).split("\n")[1]).toContain(";3;");
  });
  it("comptes non lus, nom double sans maId, clé éteinte : comme hier", () => {
    expect(tage(null)).toBe(5);
    expect(tage(PERSON, { ...A, maId: null }, [DORA, { ...DORA, id: "m4" }])).toBe(5);
    expect(tage(PERSON, { ...A, maId: null })).toBe(3);
    _readFromFuerBank({}); expect(tage(PERSON)).toBe(5);
  });
  it("le Personalbuch dit 3, dans la ligne comme dans le total", () => {
    const { buch } = personalbuch({ antraege: [A], mitarbeiter: [DORA], verwaltung: { urlaubKonto: PERSON } }, { spanne: { art: "monat", von: "2026-11-01", bis: "2026-11-30" }, jetzt: HEUTE });
    const alles = JSON.stringify(buch); expect(alles).toContain("Dora Probe"); expect(alles).toMatch(/Urlaubstage[^{}]*3/); expect(alles).not.toMatch(/Urlaubstage[^{}]*5/);
  });
});
