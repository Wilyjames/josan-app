// M1.ba-03 · L04 (audit M2 lohn.md, MAJEURE) — interrupteur AUS `lohn:buero_kondition_datiert`.
// Une Kondition Büro « ab 2026-11 » ne change pas octobre encore ouvert. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
import { MEM, setDemo } from "../../../lib/storage.js";
import { bueroRepository, bueroLohnMonat, bueroKonditionAm, BUERO_KONDITION_DATIERT_SCHALTER } from "../buero.js";

const SD = { mitarbeiter: [{ id: "ma-l04", name: "Ma Test", einsatzbereich: "buero" }], loehne: { "ma-l04": { std: 20 } } };
const okt = [{ id: "o1", maId: "ma-l04", datum: "2026-10-12", stunden: 8, geprueft: { von: "Test" } }];
const nov = [{ id: "n1", maId: "ma-l04", datum: "2026-11-12", stunden: 8, geprueft: { von: "Test" } }];
beforeEach(() => { schalter.an = {}; setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("L04 · Büro-Kondition datée", () => {
  it("la clé", () => expect(BUERO_KONDITION_DATIERT_SCHALTER).toBe("lohn:buero_kondition_datiert"));
  it("AUS : comme aujourd'hui, octobre passe à 3 000 €", async () => {
    await bueroRepository.konditionSetzen("ma-l04", { modus: "fix", fixgehalt: 3000 }, "Test A", "2026-11");
    const l = bueroLohnMonat(okt, SD, "2026-10", await bueroRepository.konfigListe());
    expect(l["ma-l04"].betrag).toBe(3000);
  });
  it("AN : octobre garde 160 € (heures), novembre 3 000 € (fix)", async () => {
    schalter.an[BUERO_KONDITION_DATIERT_SCHALTER] = true;
    await bueroRepository.konditionSetzen("ma-l04", { modus: "fix", fixgehalt: 3000 }, "Test A", "2026-11");
    const k = await bueroRepository.konfigListe();
    const o = bueroLohnMonat(okt, SD, "2026-10", k)["ma-l04"];
    expect(o.fix).toBe(false); expect(o.betrag).toBe(160);
    const n = bueroLohnMonat(nov, SD, "2026-11", k)["ma-l04"];
    expect(n.fix).toBe(true); expect(n.betrag).toBe(3000);
  });
  it("AN : deux conditions successives — chaque mois lit la sienne", async () => {
    schalter.an[BUERO_KONDITION_DATIERT_SCHALTER] = true;
    await bueroRepository.konditionSetzen("ma-l04", { modus: "fix", fixgehalt: 2000 }, "Test A", "2026-10");
    await bueroRepository.konditionSetzen("ma-l04", { modus: "fix", fixgehalt: 3000 }, "Test A", "2026-11");
    const k = (await bueroRepository.konfigListe())["ma-l04"];
    expect(bueroKonditionAm(k, "2026-10").fixgehalt).toBe(2000);
    expect(bueroKonditionAm(k, "2026-11").fixgehalt).toBe(3000);
    expect(bueroKonditionAm(k, "2026-09")).toBe(null);
  });
  it("une condition sans abMonat (d'avant l'interrupteur) vaut pour tout mois", () => {
    expect(bueroKonditionAm({ modus: "fix", fixgehalt: 1000 }, "2020-01").fixgehalt).toBe(1000);
  });
});
