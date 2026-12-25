// Z3 25.12.2026 — « Kontrolle vorbereiten » choisit la bonne Schicht et ouvre l'écran ; monde inventé.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js"; import { emptyBlock } from "../../../lib/woche.js"; import { phaseCHostSetzen } from "../../../lib/phasec.js";
import { kontrollRisikoBefund } from "../../zwillingRegler/verhalten/qmZwilling.js";
import { planungRepository } from "../../../data/repositories/planung.js"; import { MEM } from "../../../lib/storage.js";
import { planNah, kontrollSchicht, kontrolleOeffnen, darfKontrolle } from "../kontrollSchicht1225.js";

const HEUTE = "2026-12-24", zelle = { gemeldet: "Max Muster", maId: "m1", funktion: "150 SA", abgerechnet: "", abMaId: "" }, leer = { gemeldet: "", maId: "", funktion: "", abgerechnet: "", abMaId: "" };
const woche = (tag, monday, je) => ({ tag, monday, blocks: Object.entries(je).map(([titel, { tage, weg = [] }]) => { const b = emptyBlock(); b.titles = Array(7).fill(titel); b.days = b.days.map((d, i) => ({ ...d, uhrzeit: tage.includes(i) ? "07:00-15:00" : "", status: weg.includes(i) ? "Storniert" : "" }));
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, i) => (tage.includes(i) ? zelle : leer)) }]; return b; }) });
const A = woche("21.12-27.12.26", "2026-12-20T23:00:00.000Z", { "Testdorf BÜ": { tage: [0, 3, 4] }, "Musterheim Bf": { tage: [0, 1, 3], weg: [3] } }), B = woche("28.12-03.01.27", "2026-12-27T23:00:00.000Z", { "Musterheim Bf": { tage: [] }, "Probe Süd": { tage: [2] } }), PLAN = [B, A];

describe("die Schicht für die Kontrolle", () => {
  it("heute, sonst die nächste, sonst die letzte ; storniert zählt nicht", () => {
    expect(kontrollSchicht(PLAN, " testdorf  BÜ", HEUTE)).toEqual({ kasten: "21.12-27.12.26|0", tag: 3, iso: HEUTE, jetzt: true });
    expect(kontrollSchicht(PLAN, "Probe Süd", HEUTE)).toMatchObject({ kasten: "28.12-03.01.27|1", tag: 2, iso: "2026-12-30", jetzt: false });
    expect(kontrollSchicht(PLAN, "Musterheim Bf", HEUTE)).toMatchObject({ kasten: "21.12-27.12.26|1", tag: 1, iso: "2026-12-22", jetzt: false });
    expect(kontrollSchicht(PLAN, "Testdorf", HEUTE)).toBeNull(); expect(kontrollSchicht(null, "Probe Süd", HEUTE)).toBeNull(); expect(kontrollSchicht(PLAN, "", HEUTE)).toBeNull();
  });
  it("öffnet den Schirm ; ohne Plan oder Schicht sagt er es", async () => {
    let ziel = null; const weg = phaseCHostSetzen((z) => { ziel = z; });
    expect(await kontrolleOeffnen("Testdorf BÜ", { heute: HEUTE, lesen: async () => PLAN })).toBe(""); expect(ziel).toMatchObject({ schirm: "kontrolle", baustelleKey: "21.12-27.12.26|0", tag: 3, jetzt: true }); ziel = null;
    expect(await kontrolleOeffnen("Unbekannt", { heute: HEUTE, lesen: async () => PLAN })).toContain("Keine Schicht"); expect(await kontrolleOeffnen("Testdorf BÜ", { heute: HEUTE, lesen: async () => null })).toContain("nicht gelesen");
    expect(await kontrolleOeffnen("Testdorf BÜ", { heute: HEUTE, lesen: async () => { throw new Error("weg"); } })).toContain("nicht gelesen"); expect(ziel).toBeNull(); weg();
  });
});
it("der Plan wird um heute gelesen ; eine leere Woche im Verzeichnis ist keine gefallene", async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; await planungRepository.writeWeek(A.tag, A); await planungRepository.writeIndex(["13.07-19.07.26", A.tag, B.tag]); const w = await planNah(HEUTE); expect(w.map((x) => x.tag)).toEqual([A.tag]);
  expect(kontrollSchicht(w, "Testdorf BÜ", HEUTE)).toMatchObject({ tag: 3, jetzt: true }); await planungRepository.writeIndex([]); expect(await planNah(HEUTE)).toBeNull(); let tag = ""; expect(await kontrolleOeffnen("Testdorf BÜ", { lesen: async (h) => { tag = h; return []; } })).toContain("Keine Schicht"); expect(tag).toMatch(/^\d{4}-\d{2}-\d{2}$/); for (const k of Object.keys(MEM)) delete MEM[k];
});
describe("der Knopf in « Kontrollen nach Risiko »", () => {
  const faelle = [{ id: "x1", baustelle: "Testdorf BÜ", schwere: "rot", text: "Nachweis fehlt" }]; let karte = {};
  beforeEach(() => { karte = { "josan:zwilling_eins_1223": "an" }; schalterLeserSetzen(() => karte); }); afterEach(() => schalterLeserSetzen(() => ({})));
  it("mit Recht je Zeile ein Knopf, die Meldung nur an ihrer Zeile ; ohne Recht keiner", () => {
    const g = []; const z = kontrollRisikoBefund({ faelle, nks: [], kontrolle: { los: (n) => g.push(n), sagt: { name: "Testdorf BÜ", text: "Keine Schicht" } } }).zeilen[0].knoepfe; expect(z.nach).toBe("Keine Schicht"); expect(z.liste[0].text).toBe("Kontrolle vorbereiten"); z.liste[0].los(); expect(g).toEqual(["Testdorf BÜ"]);
    expect(kontrollRisikoBefund({ faelle, nks: [] }).zeilen[0].knoepfe).toBeUndefined();
  });
  it("das Recht kommt aus der Matrix, und der Schalter gilt", () => { expect(darfKontrolle("qm")).toBe(true); expect(darfKontrolle("fuhrpark")).toBe(false); expect(darfKontrolle("")).toBe(false); karte = {}; expect(darfKontrolle("qm")).toBe(false); });
});
