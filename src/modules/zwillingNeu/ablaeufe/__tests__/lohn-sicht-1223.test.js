// ZWILLING-LOHN 1223 (Z4) — le mois gardé en mémoire : relu dès qu'un magasin de la paie change, ici ou ailleurs, même sans écran ouvert. Chiffres fictifs.
import { describe, it, expect, vi, beforeEach } from "vitest";
const { R } = vi.hoisted(() => ({ R: { luecke: false, n: 0, warten: null, hier: null } }));
vi.mock("../../../../lib/storage.js", async (echt) => ({ ...(await echt()), kontoAktuell: () => "k1", aufSchreiben: (f) => { R.hier = f; return () => {}; } }));
vi.mock("../../../lohn/kette1223/lesen.js", () => ({ lohnKetteLesen: async () => { const n = R.n += 1; if (R.warten) await R.warten; return { darf: true, monat: "2026-11", n }; } }));
vi.mock("../../../lohn/kette1223/kette.js", () => ({ lohnKette: (D) => ({ n: D.n, nichtGelesen: R.luecke ? ["Abzüge"] : [] }), monatDran: () => "2026-11", vorigerMonat: () => "2026-10" }));
import { lohnMonatLaden, lohnMonatGeteilt, lohnHoeren, lohnGeaendert, mitLuecke, _lohnVergessen } from "../lohnSicht.js";
import "../../../lohn/kette1223/lesen.js";
import "../../../lohn/kette1223/kette.js";
import { lohnMonatWuenschen, lohnMonatWunsch, lohnZeitWuenschen, lohnZeitWunsch } from "../../../lohn/monatWunsch1223.js";
import { lohnBeiDir } from "../lohnSchalter.js";
beforeEach(() => { _lohnVergessen(); R.n = 0; R.warten = null; });

describe("le mois gardé", () => {
  it("les écritures de cet appareil sont écoutées, et seulement les magasins de la paie comptent", async () => {
    await lohnMonatLaden("lohn"); expect(R.hier).toBe(lohnGeaendert);
    for (const k of ["state:lohnfreigabe", "state:monatsabschluss", "state:ist", "app:stammdaten", "plan:week:2026-11-02"]) expect(lohnGeaendert(k), k).toBe(true);
    for (const k of ["state:chat", "state:fahrzeugbuch"]) expect(lohnGeaendert(k), k).toBe(false);
    expect(lohnGeaendert({ key: "state:lohnfreigabe" })).toBe(true);
  });
  it("deux demandes en même temps : une lecture ; un changement pendant la lecture : la suivante relit", async () => {
    let los; R.warten = new Promise((f) => { los = f; });
    const a = lohnMonatLaden("lohn"), b = lohnMonatLaden("lohn"); await vi.waitFor(() => expect(R.n).toBe(1)); lohnGeaendert("state:lohnfreigabe"); const c = lohnMonatLaden("lohn");
    los(); const r = await Promise.all([a, b, c]);
    expect(r.map((x) => x.kette.n)).toEqual([1, 1, 2]); expect(R.n).toBe(2);
  });
  it("un autre bloc de la page est prévenu d'un magasin de la paie, relit du neuf, et se tait après son départ", async () => {
    let rufe = 0; const ab = lohnHoeren(() => { rufe += 1; });
    expect((await lohnMonatGeteilt("lohn")).kette.n).toBe(1); expect((await lohnMonatGeteilt("lohn")).kette.n).toBe(1);
    lohnGeaendert("state:chat"); expect(rufe).toBe(0); lohnGeaendert("state:lohnfreigabe"); expect(rufe).toBe(1); expect((await lohnMonatGeteilt("lohn")).kette.n).toBe(2);
    ab(); lohnGeaendert("state:lohnfreigabe"); expect(rufe).toBe(1);
  });
  it("une lecture avec un trou se garde vingt secondes, pas cinq minutes : le serveur revenu, « nicht gelesen » s'en va", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    try { R.luecke = true; const g = await lohnMonatGeteilt("lohn"); expect(mitLuecke(g)).toBe(true); vi.setSystemTime(Date.now() + 10000); expect((await lohnMonatGeteilt("lohn")).kette.n).toBe(1);
      R.luecke = false; vi.setSystemTime(Date.now() + 11000); const h = await lohnMonatGeteilt("lohn"); expect(h.kette.n).toBe(2); expect(mitLuecke(h)).toBe(false); vi.setSystemTime(Date.now() + 60000); expect((await lohnMonatGeteilt("lohn")).kette.n).toBe(2); } finally { vi.useRealTimers(); R.luecke = false; }
  });
  it("« Einzelne in der Zeiterfassung » : le mois des cas et le volet, une demi-minute", () => { expect(lohnZeitWunsch()).toBe(false); lohnZeitWuenschen("2026-11", 1000); expect(lohnZeitWunsch(2000)).toBe(true); expect(lohnMonatWunsch(2000)).toBe("2026-11"); expect(lohnZeitWunsch(40000)).toBe(false); lohnZeitWuenschen("", 1000); expect(lohnZeitWunsch(2000)).toBe(false); });
  it("le mois du clic vaut pour l'écran qui s'ouvre, pas pour une visite plus tard", () => { expect(lohnMonatWunsch()).toBe(null); lohnMonatWuenschen("2026-11", 1000); expect(lohnMonatWunsch(2000)).toBe("2026-11"); expect(lohnMonatWunsch(40000)).toBe(null); lohnMonatWuenschen("x"); expect(lohnMonatWunsch()).toBe(null); });
  it("clé éteinte : pas de ligne en haut de « Mein Zwilling »", () => { for (const p of ["lohn", "verwaltung", "chefin", "einsatzleiter", "qm"]) expect(lohnBeiDir(p), p).toBe(false); });
});
