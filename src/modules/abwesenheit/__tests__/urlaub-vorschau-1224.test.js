// 24.12.2026 — L'aperçu avant l'accord dit le reste que l'écran Urlaub montrera après : bonne année, bonne unité. Monde inventé.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { urlaubGenehmigungVorschau, vorschauZeile } from "../urlaubGenehmigung.js";
import { resturlaubJeName } from "../resturlaub.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { urlaubAnspruchStandardFest } from "../../verwaltung/urlaubSaisieFest.js";

const JETZT = new Date("2027-01-11T10:00:00Z");
const antrag = { id: "u1", typ: "urlaub", status: "genehmigt", art: "Urlaub", von: "2027-02-01", bis: "2027-02-05" };
const ANNA = { id: "m1", name: "Anna Muster", vertrag: "vollzeit_168", urlaubTage: 24 };
const FREI = ["2027-01-01"];
const DORA = { id: "m3", name: "Dora Probe", vertrag: "teilzeit_80", urlaubTage: 12, arbeitstage: [1, 2, 3] };
const vorschau = (ma, konto, a = antrag) => urlaubGenehmigungVorschau({ antrag: a, konto, standard: urlaubAnspruchStandardFest(ma, konto.jahr), belegtDurch: {}, feiertage: FREI, ma, now: JETZT });
/** ce que l'app fait vraiment : la réservation, puis la liste. */
const wirklich = async (ma, konto, a = antrag) => {
  await sSet("state:verwaltung", { urlaubKonto: { [ma.id]: konto } });
  await verwaltungRepository.urlaubVerbuchen({ maId: ma.id, ma, antragId: a.id, von: a.von, bis: a.bis, art: a.art, feiertage: FREI, akteur: "Test" });
  return resturlaubJeName({ mitarbeiter: [ma], urlaubKonto: (await sGet("state:verwaltung", null)).urlaubKonto, now: JETZT }).get(ma.name).wert;
};

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
  _readFromFuerBank({ "verwaltung:urlaub_saisie_fest": "ein", "verwaltung:ad4_urlaub_anteilig": "ein", "lohn:urlaub_regel": "an", "lohn:urlaub_regel_tage": "an", "urlaub:jahreswechsel_18h": "an", "urlaub:volles_jahr_1223": "an", "urlaub:dezember_korrektur_1223": "an" }); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank({}); setDemo(false); });

describe("11.01.2027, compte encore de 2026", () => {
  const voll = { jahr: 2026, anspruch: "", genommen: 24, uebertrag: 0, genommenJahre: { 2027: 21 }, einheit: "personne" };
  it("reste 3, cinq jours demandés : l'aperçu prévient du minus", async () => {
    const v = vorschau(ANNA, voll);
    expect(v).toMatchObject({ jahr: 2027, tage: 5, folgejahr: 0, vorher: 3, nachher: -2, insMinus: true });
    expect(vorschauZeile(v)).toBe("Rest 3 → -2 (−5 Tage) · ⚠ Konto geht ins Minus");
    expect(await wirklich(ANNA, voll)).toBe(v.nachher);
  });
  it("un congé à cheval sur le 31.12 baisse le report et le droit neuf", async () => {
    const a = { ...antrag, von: "2026-12-30", bis: "2027-01-05" }, k = { jahr: 2026, anspruch: "", genommen: 10, uebertrag: 0, einheit: "personne" };
    const v = vorschau(ANNA, k, a); expect(v).toMatchObject({ jahr: 2027, tage: 4, folgejahr: 0, vorher: 38, nachher: 34 });
    expect(await wirklich(ANNA, k, a)).toBe(34);
  });
});
describe("compte déjà en 2027", () => {
  it("trois jours par semaine : la semaine coûte 3, comme la réservation", async () => {
    const k = { jahr: 2027, anspruch: "", genommen: 2, uebertrag: 0, einheit: "personne" };
    const v = vorschau(DORA, k); expect(v).toMatchObject({ tage: 3, vorher: 10, nachher: 7 }); expect(await wirklich(DORA, k)).toBe(7);
  });
  it("un compte lundi-vendredi garde ses 5 jours", async () => {
    const k = { jahr: 2027, anspruch: "", genommen: 2, uebertrag: 0 };
    const v = vorschau(DORA, k); expect(v).toMatchObject({ tage: 5, vorher: 10, nachher: 5 }); expect(await wirklich(DORA, k)).toBe(5);
  });
  it("un congé de l'année suivante reste annoncé à part", () => {
    const v = vorschau(ANNA, { jahr: 2027, anspruch: "", genommen: 0, uebertrag: 0, einheit: "personne" }, { ...antrag, von: "2028-01-10", bis: "2028-01-14" });
    expect(v).toMatchObject({ tage: 0, folgejahr: 5, andereJahre: "2028", vorher: 24, nachher: 24 });
  });
});
