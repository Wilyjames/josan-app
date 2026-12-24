// 23.12 — « 32 von 35 » : la prévision calculée avant l'arrivée du dossier du personnel. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import { nachholen, nachholenNoetig, nochOffen, dossierDa, planFehlte } from "../vorausNachholen1223.js";
import { vorausblickMelden, vorausblickLetzter, _vorausblickZuruecksetzen } from "../bandPrognose.js";
import { vorausblickRechnen } from "../../etape6/components/Vorausblick.jsx";

const GUT = { abdeckung: { stand: "gemessen", wochen: [{ kw: 52, bedarf: 35, defizit: 5 }] }, ablauf: { treffer: [] } };
const LADEN = { abdeckung: { stand: "nicht_gemessen", grund: "laedt", wochen: [] }, lv: { alarme: [] } };
const fabriken = (r) => async () => ({ rechnen: () => r, f: {} });
beforeEach(() => _vorausblickZuruecksetzen());

describe("la prévision se refait quand le dossier arrive", () => {
  it("quand : dossier là, et rien de calculé ou un résultat qui attendait", () => {
    expect(nachholenNoetig(null, false)).toBe(false);
    expect(nachholenNoetig(null, true)).toBe(true);
    expect(nachholenNoetig({ r: LADEN }, false)).toBe(false);
    expect(nachholenNoetig({ r: LADEN }, true)).toBe(true);
    expect(nachholenNoetig({ r: GUT }, true)).toBe(false);
    expect(nochOffen({ abdeckung: { grund: "gesperrt" } })).toBe(false);
    expect([dossierDa({ laedt: true }), dossierDa({ lesefehler: true }), dossierDa(null), dossierDa({ laedt: false })]).toEqual([false, false, false, true]);
  });
  it("MA-3 24.12 : calculée sans le Wochenplan, elle se refait quand le plan revient, pas avant", async () => {
    const OHNE = { abdeckung: { stand: "nicht_gemessen", wochen: [] } };
    expect([planFehlte(OHNE), planFehlte(LADEN), planFehlte(GUT), planFehlte(null)]).toEqual([true, false, false, false]);
    expect([nachholenNoetig({ r: OHNE }, true), nachholenNoetig({ r: OHNE }, true, true), nachholenNoetig({ r: GUT }, true, true), nachholenNoetig({ r: OHNE }, false, true)]).toEqual([false, true, false, false]);
    vorausblickMelden(OHNE); expect(await nachholen(() => ({}), { fabriken: fabriken(GUT) })).toBe(true); expect(vorausblickLetzter().r.abdeckung.stand).toBe("gemessen");
  });
  it("le nombre juste remplace « wird geladen » ; ce que la Lage savait d'autre reste", async () => {
    vorausblickMelden(LADEN);
    expect(await nachholen(() => ({}), { fabriken: fabriken(GUT) })).toBe(true);
    expect(vorausblickLetzter().r).toMatchObject({ abdeckung: { wochen: [{ defizit: 5 }] }, lv: { alarme: [] } });
  });
  it("toujours pas lisible, ou l'écran est parti : rien n'est écrit par-dessus", async () => {
    vorausblickMelden(LADEN);
    expect(await nachholen(() => ({}), { fabriken: fabriken(LADEN) })).toBe(false);
    expect(await nachholen(() => ({}), { fabriken: fabriken(GUT), lebt: () => false })).toBe(false);
    expect(vorausblickLetzter().r.abdeckung.grund).toBe("laedt");
  });
  it("le calcul fait avec un dossier en route ne donne aucun nombre", () => {
    const f = { prognose: () => ({ zeilen: [{ kw: 52, bedarf: 35, defizit: 32 }], stand: {} }), vorschau: () => null };
    expect(vorausblickRechnen({ weeks: [], vw: { laedt: true, maDokumente: [], dokumentTypen: [] } }, f).abdeckung).toMatchObject({ grund: "laedt", wochen: [] });
    expect(vorausblickRechnen({ weeks: [], vw: { laedt: false, maDokumente: [], dokumentTypen: [] } }, f).abdeckung.wochen[0].defizit).toBe(32);
  });
});
