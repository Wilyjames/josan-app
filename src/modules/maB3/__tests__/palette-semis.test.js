// B3 · Semis de la démo « palette » (?welt=palette) : déterministe et conforme aux images (C.rel-k4, rejet de semis 1 et 3).
//  1. Les codes QR de « Noch bei mir » sont ceux de l'image, identiques à chaque chargement (plus de M-xxxxxx tiré de l'id aléatoire).
//  3. Meine Woche (Tank) : « 28,05 € / 1 Fahrt mit Auto · 152 km » sur le monde COMPLET (tous les fragments), pas « — / nicht berechnet ».
// Mutants : codes aléatoires (qrKennung retiré) ; ancienne paire de distance (Speyer → Hafenblock) → ROUGE.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { setDemo, sGet, sSet } from "../../../lib/storage.js";

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T09:00:00Z")); });   // 09.11. 10:00 Berlin
afterAll(() => vi.useRealTimers());

const BILD = ["M-2R8T5Z", "M-3V6B9J", "M-4F7K2Q", "M-7C4D9E", "M-9P3W1X"].sort();   // Funkgerät, Absperrgitter, Handlampe, Absperrbake (Übergabe), Signalhorn
const codes = async (ohneKennung = false) => {
  setDemo(true);
  const { MATERIAL_KEY } = await import("../../material/repository.js"); const L = await import("../../material/logic.js");
  await sSet(MATERIAL_KEY, { ...((await sGet(MATERIAL_KEY, null)) || {}), inventar: [], bewegungen: [], rueckgaben: [] });   // wie seedAlles : ein leerer Magazin
  await (await import("../../demo/maB3Palette.js")).seedMaterial();
  let M = await sGet(MATERIAL_KEY, null);
  if (ohneKennung) M = { ...M, inventar: M.inventar.map((a) => { const b = { ...a }; delete b.qrKennung; return b; }) };   // Mutant : die Kennungen weg → Code aus der (zufälligen) id
  return L.meinMaterial(M.inventar, M.bewegungen, "MA-13").map((x) => L.matArtikelCode(M.inventar.find((a) => a.id === x.artikelId))).sort();
};

describe("Semis palette · QR-Codes", () => {
  it("zwei Aufrufe nacheinander geben dieselben Codes, gleich denen des Bildes", async () => {
    const a = await codes(); const b = await codes();
    expect(a).toEqual(b);
    expect(a).toEqual(BILD);
  });
  it("MUTANT « id aléatoire » : ohne qrKennung ROT (Codes ≠ Bild)", async () => {
    expect(await codes(true)).not.toEqual(BILD);
  });
  it("Einzel-QR : Funkgerät trägt « M-2R8T5Z-007 » (matEinheitCode der Einheit Nr. 7)", async () => {
    setDemo(true);
    const { MATERIAL_KEY } = await import("../../material/repository.js"); const L = await import("../../material/logic.js");
    await (await import("../../demo/maB3Palette.js")).seedMaterial();
    const M = await sGet(MATERIAL_KEY, null);
    const funk = M.inventar.find((a) => a.name === "Funkgerät"); const nr = M.bewegungen.find((b) => b.artikelId === funk.id && b.typ === "ausgabe").einheitNr;
    expect(L.matEinheitCode(funk, nr)).toBe("M-2R8T5Z-007");
  });
});

let geseedet = false;
const schaetzung = async (matrixAlt) => {
  setDemo(true);
  const { paletteWelt } = await import("../../ma-design/seedPalette.js");
  const lader = import.meta.glob("../../**/seedPalette.*.js"); const fr = {}; for (const [k, f] of Object.entries(lader)) fr[k] = await f();
  const welt = paletteWelt({ stammdaten: {} }, fr);   // le monde COMPLET, comme ?dev=ma&welt=palette
  const { planungRepository } = await import("../../../data/repositories/planung.js");
  const week = welt.weeks.find((w) => w.tag.startsWith("09.11"));
  await planungRepository.writeWeek(week.tag, week);
  if (!geseedet) { geseedet = true; const paare = []; const m13 = welt.stammdaten.mitarbeiter.find((x) => x.id === "ma-13");   // wie das Fragment : die Paare aus dem Monde
    for (const w of welt.weeks) for (const b of w.blocks) for (const r of b.pers || []) for (const d of r.perDay || []) if (d && d.gemeldet === "MA-13" && d.auto && b.addr) paare.push({ von: m13.start, nach: b.addr });
    await (await import("../../demo/maB3Palette.js")).seedAlles(paare); }
  const { distanzRepository, DISTANZ_KEY } = await import("../../einsatzsteuerung/repository.js");
  if (matrixAlt) { const { matrixSchreiben, MATRIX_ART } = await import("../../einsatzsteuerung/logic.js");
    await (await import("../../../lib/storage.js")).sSet(DISTANZ_KEY, { eintraege: matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: "Lindenallee 8, 67346 Speyer", nach: "Hafenblock 3, 67059 Ludwigshafen" }, { km: 76, lage: "berechnet", quelle: "demo", am: "2026-11-09" }) }); }
  const { kraftstoffRepository } = await import("../../kraftstoff/repository.js");
  const { wochenVerbrauch, zeileDesMitarbeiters } = await import("../../kraftstoff/verbrauchSchaetzung.js");
  const { meineWocheKacheln } = await import("../../kraftstoff/meineWoche.js");
  const regeln = await kraftstoffRepository.verbrauchRegeln();
  const ma13 = welt.stammdaten.mitarbeiter.find((x) => x.id === "ma-13");
  const w = wochenVerbrauch({ week: await planungRepository.readWeek(week.tag, { basis: false }), mitarbeiter: [{ id: "ma-13", name: "MA-13", start: ma13.start }], unterkuenfte: null,
    matrix: await distanzRepository.lesen(), fahrzeuge: await kraftstoffRepository.fahrzeuge(), preisEurL: welt.stammdaten.preis, anfragen: [], schwelleProzent: regeln.schwelleProzent, wegToleranzProzent: regeln.wegToleranzProzent });
  return meineWocheKacheln(zeileDesMitarbeiters(w, { maId: "ma-13", name: "MA-13" })).find((k) => k.key === "schaetz");
};

describe("Semis palette · Meine Woche (Tank)", () => {
  it("Schätzung = 28,05 € · 1 Fahrt mit Auto · 152 km (Monde komplett)", async () => {
    const k = await schaetzung(false);
    expect(k.wert).toBe("28,05 €"); expect(k.sub).toBe("1 Fahrt mit Auto · 152 km");
  });
  it("MUTANT : die alte Distanzpaar (Speyer → Hafenblock) lässt « — » zurück → ROT", async () => {
    const k = await schaetzung(true);
    expect(k.wert).not.toBe("28,05 €");
  });
});
