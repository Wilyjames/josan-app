// R24 (MA-TELEFON, 23.12.2026) — « 32 von 35 Schichttagen (SI, SA) » là où l'écran d'à côté dit 5. Une source sans valeur comptait comme « lue et vide ».
// Banc : réponse vide du dossier du personnel → 29 von 35, et le nombre restait ; Stammdaten tombées → « 35 Schichttage nicht besetzt ». DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { emptyBlock } from "../woche.js";
import { bedarfsprognose } from "../bedarfsprognose.js";
import { nichtLesbar } from "../nichtLesbar1223.js";
import { leseFehlerMelden, leseFehlerFrei } from "../leseFehler.js";
import { abdeckung4Wochen } from "../../modules/zwillingRegler/etape6/vorausblick.js";
import { bandPrognose, vorausblickLetzter, vorausblickMelden, _vorausblickZuruecksetzen } from "../../modules/zwillingRegler/q2/bandPrognose.js";
import { nachholen } from "../../modules/zwillingRegler/q2/vorausNachholen1223.js";
import { vorausblickRechnen } from "../../modules/zwillingRegler/etape6/components/Vorausblick.jsx";
import { UNGELESENE_LISTE, ohneWertNachlesen, lesestandMelden, lesefehlerVergessen } from "../../modules/verwaltung/leseFehlerUrteil.js";
import { leereZeile } from "../../modules/einsatzsteuerung/logic.js";

const JETZT = new Date();
const montag = (() => { const d = new Date(JETZT); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + 7); return d; })();
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const kasten = () => { const b = emptyBlock(), z = leereZeile();
  for (let d = 0; d < 5; d++) { b.titles[d] = "Probeort"; Object.assign(b.days[d], { active: true, uhrzeit: "07:00-15:00", sid: `s${d}` }); z.perDay[d] = { ...z.perDay[d], funktion: "100 SI", gemeldet: "Anna Muster", maId: "ma-a" }; }
  b.pers = [z]; return b; };
// Anna fait SI par sa fonction inscrite, sans titre au registre : sans `maFunktionen` elle n'était plus sûre
const Q = () => ({ weeks: [{ tag: "naechste", monday: iso(montag), blocks: [kasten()] }], sd: { mitarbeiter: [{ id: "ma-a", name: "Anna Muster" }] }, verf: { "ma-a": {} }, antraege: [{ id: "x", typ: "krank", maId: "ma-z", name: "Z" }], qualis: [],
  vw: { schulungen: [], maDokumente: [], dokumentTypen: [], maFunktionen: { "ma-a": ["100 SI"] } } });
const ab = (d = {}, v = {}) => { const { vw, ...q } = Q(); return abdeckung4Wochen(bedarfsprognose({ ...q, ...vw, ...v, ...d, projekte: null, jetzt: JETZT })); };
const F1 = { prognose: bedarfsprognose, vorschau: () => null, jetzt: JETZT };

beforeEach(() => { lesefehlerVergessen(); _vorausblickZuruecksetzen(); F._readFromFuerBank({ "hotfix:abdeckung_1214": "an", "hotfix:chiffres_einsatz_1215": "an", "zwilling:q2_konzept_1213": "an" }); });
afterEach(() => { lesefehlerVergessen(); F._readFromFuerBank({}); for (const k of ["antraege", "verf"]) leseFehlerFrei(`state:${k}`); });

describe("la Prognose attend toutes ses sources", () => {
  it("tout est lu : le nombre ; un dossier lu et vide reste un dossier lu", () => { expect(ab().wochen.map((w) => [w.bedarf, w.defizit])).toEqual([[5, 0]]); });
  it("le dossier sans valeur : « wird geladen », jamais un nombre", () => { expect(ab({ maDokumente: UNGELESENE_LISTE, maFunktionen: {} })).toEqual({ stand: "nicht_gemessen", grund: "laedt", wochen: [] }); });
  it.each([["sd", {}, "stammdaten"], ["sd", { mitarbeiter: [] }, "stammdaten"], ["maDokumente", null, "maDokumente"], ["qualis", null, "qualis"], ["antraege", null, "antraege"], ["schulungen", null, "schulungen"], ["verf", null, "verf"]])("%s manque : aucun nombre, la source est nommée", (k, wert, quelle) => {
    const a = ab({ [k]: wert }); expect(a).toEqual({ stand: "nicht_gemessen", grund: "fehler", quelle, wochen: [] });
    expect(bandPrognose("plan", { r: { abdeckung: a }, am: 1 }).text).toBe("Prognose nicht gemessen"); expect(nichtLesbar(a).satz).toMatch(/nicht geladen\.|nicht gelesen\.|nicht geprüft werden\./);
  });
  it.each([["antraege", []], ["verf", {}]])("%s vide parce que la lecture est tombée : pas lu ; vide et bien lu : le nombre", (k, leer) => {
    expect(ab({ [k]: leer }).wochen).toHaveLength(1);
    leseFehlerMelden(`state:${k}`, new Error("Netz")); expect(ab({ [k]: leer })).toMatchObject({ grund: "fehler", quelle: k, wochen: [] });
    expect(ab().wochen).toHaveLength(1);   // la dernière valeur connue sert encore
  });
  it("la Lage et le Wochenplan comptent avec les mêmes fonctions du personnel", () => { expect(vorausblickRechnen(Q(), F1).abdeckung.wochen).toEqual(ab().wochen); });
});

describe("la bande", () => {
  it("« wird geladen » pendant la lecture ; puis le nombre, dès que le dossier arrive", async () => {
    lesestandMelden("laedt"); expect(bandPrognose("plan", null).text).toBe("Prognose wird geladen …");
    const q = Q(), opt = { fabriken: async () => ({ rechnen: vorausblickRechnen, f: F1 }) };
    expect(await nachholen(() => q, opt)).toBe(false); expect(bandPrognose("plan", vorausblickLetzter()).text).toBe("Prognose wird geladen …");
    lesestandMelden(null); expect(await nachholen(() => q, opt)).toBe(true); expect(vorausblickLetzter().r.abdeckung.wochen).toHaveLength(1);
  });
  it("un nombre déjà juste n'est pas effacé par une lecture qui tarde", async () => {
    const q = Q(); vorausblickMelden(vorausblickRechnen(q, F1)); const vor = vorausblickLetzter(); lesestandMelden("laedt");
    await nachholen(() => q, { fabriken: async () => ({ rechnen: vorausblickRechnen, f: F1 }) }); expect(vorausblickLetzter()).toBe(vor);
  });
  it("une réponse sans valeur se relit seule, puis s'arrête", () => {
    expect([1, 2, 3, 4, 6, 7].map((n) => ohneWertNachlesen({ ohneWert: true }, n))).toEqual([3000, 15000, 60000, 180000, 180000, false]); expect(ohneWertNachlesen({}, 1)).toBe(false);
  });
});
