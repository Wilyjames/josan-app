// ============================================================
//  HF 20.11 · ① LA TOLÉRANCE RÉGLÉE (read_from["planung:vertrag_kontingent_toleranz_1120"],
//  sous planung:vertrag_kontingent_durchgehend_1120 AN) juge la cellule (setP), la porte
//  d'écriture, la pastille et les messages.
//   · 10 % → +12 % est bloqué ;  · 20 % → +18 % passe (« im Toleranzbereich 20 % ») ;
//   · invalide (« abc », « 101 », « -5 », « 12.5 ») ou absente → 15.
//  Rouge sans le correctif : la tolérance était 15 en dur.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { kontingentZelle, kontingentFuerName, kontingentToleranz, toleranzLesen, _kontingentFreigabenLeeren,
  _kontingentRegelungLokalLeeren, STUFE } from "../../lib/planung/vertragsKontingent.js";
import { kontingentSchreibTor, _durchgehendFuerBank } from "../../lib/planung/kontingentDurchgehend.js";
import { NAME, MI, woche, mitMittwoch, SD, karte } from "./_welt.js";

let k = {};
beforeEach(() => { k = {}; schalterLeserSetzen(() => k); _kontingentFreigabenLeeren(); _kontingentRegelungLokalLeeren(); _durchgehendFuerBank({ lesen: async () => [], sd: null }); });
afterEach(() => { schalterLeserSetzen(null); _kontingentFreigabenLeeren(); });

// 8 h + 3 h 12 = 11,2 h = +12 % ; 8 h + 3 h 48 = 11,8 h = +18 % (quota 10 h)
const P12 = "07:00-10:12", P18 = "07:00-10:48";
const zelle = (mi) => kontingentZelle({ week: woche(mi), bi: 1, pi: 0, d: MI, feld: "gemeldet", wert: NAME, sd: SD(), drole: "teamleiter", recht: () => false });
const tor = (mi) => kontingentSchreibTor({ alt: woche(mi), neu: mitMittwoch(woche(mi)), sd: SD(), lesen: async () => [] });

describe("① tolérance réglée", () => {
  it("le monde : +12 % et +18 %", () => {
    k = karte();
    expect(zelle(P12).urteil.prozent).toBeCloseTo(12, 5);
    expect(zelle(P18).urteil.prozent).toBeCloseTo(18, 5);
  });
  it("10 % → +12 % bloqué (cellule ET porte d'écriture), avec l'endroit où débloquer", async () => {
    k = karte({ toleranz: "10" });
    expect(kontingentToleranz()).toBe(10);
    const z = zelle(P12);
    expect(z.erlaubt).toBe(false);
    expect(z.stufe).toBe(STUFE.UEBER);
    expect(z.text).toContain("über dem Toleranzbereich 10 %");
    expect(z.text).toContain("Freigabe im Bereich „Planung nach Vertrag“");
    const r = await tor(P12);
    expect(r).toContain(`${NAME}: 11,2 h / 10,0 h Vertrag (+12 %) — über dem Toleranzbereich 10 %`);
    expect(r).toContain("Freigabe im Bereich „Planung nach Vertrag“ (Stammdaten)");
  });
  it("20 % → +18 % passe (cellule, porte), message « im Toleranzbereich 20 % »", async () => {
    k = karte({ toleranz: "20" });
    const z = zelle(P18);
    expect(z.erlaubt).toBe(true);
    expect(z.stufe).toBe(STUFE.TOLERANZ);
    expect(z.text).toBe("11,8 h / 10,0 h Vertrag (+18 %), im Toleranzbereich 20 %");
    expect(await tor(P18)).toBe(null);
    const p = kontingentFuerName({ week: mitMittwoch(woche(P18)), sd: SD(), name: NAME });
    expect(p).toMatchObject({ stufe: STUFE.TOLERANZ, toleranz: 20 });
  });
  it("invalide ou absente → 15 (+12 % passe, +18 % bloqué)", async () => {
    for (const roh of [undefined, "abc", "101", "-5", "12.5", "", null, 3.5]) {
      k = karte({ toleranz: roh });
      expect(kontingentToleranz(), String(roh)).toBe(15);
      expect(zelle(P12).erlaubt, String(roh)).toBe(true);
      expect(zelle(P18).erlaubt, String(roh)).toBe(false);
      expect(await tor(P18), String(roh)).toContain("über dem Toleranzbereich 15 %");
    }
    expect([toleranzLesen("0"), toleranzLesen(100), toleranzLesen(" 7 ")]).toEqual([0, 100, 7]);
  });
  it("0 % : une minute au-dessus du quota est bloquée ; pile le quota passe", () => {
    k = karte({ toleranz: "0" });
    expect(zelle("07:00-09:00").erlaubt).toBe(true);    // 10,0 h
    expect(zelle("07:00-09:01").erlaubt).toBe(false);   // 10,02 h
  });
});
