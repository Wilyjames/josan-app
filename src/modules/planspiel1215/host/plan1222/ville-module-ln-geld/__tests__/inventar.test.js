// K2 · AU-5.9 / AU-5.10 : l'inventaire de K2 contre le code du jour (écrans, dossiers, étapes, sources réellement lues).
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { MODULE_LN_GELD } from "../module.js";
import { LESER } from "../quellen.js";
import { inventar, HERKUNFT } from "../inventar.js";
import { MODUL_KARTE } from "../../../../../zwillingRegler/etape5/modulKarte.js";
import { MODULE } from "../../profile/module.js";
import { DROLE_LABEL } from "../../../../../../lib/roles.js";
import Z from "../../../../lesen/innen/zuordnung.gen.json";
import { demoData } from "../../../../../../lib/demoData.js";

const innen = (id) => !!Z.elemente[id] && !Z.elemente[id].keinInneres;
const L = inventar(innen), d0 = demoData();
describe("Inventar K2", () => {
  it("20 Module, je eine Kennung, ein Objekt, eine Station oder alle", () => {
    expect(L).toHaveLength(20); expect(new Set(L.map((x) => x.id)).size).toBe(20);
    for (const x of L) { expect(x.objekt, x.id).toBeTruthy(); expect(x.etappe === null || /^g[1-7]$/.test(x.etappe), x.id).toBe(true); expect(x.haus === "g6" || x.haus.slice(5) in DROLE_LABEL, x.id).toBe(true); expect(x.kann.schreiben).toBe(false); }
  });
  it("jeder Ort und jeder Rückweg ist ein Schirm der App", () => { for (const x of L) { for (const o of [...x.orte, ...x.nurFiche]) expect(MODUL_KARTE, x.id).toHaveProperty(o.slice(4)); if (x.rueckweg) expect(MODUL_KARTE, x.id).toHaveProperty(x.rueckweg); } });
  it("alle Schirme und alle Ordner der drei Bereiche haben eine Straße", () => {
    const orte = new Set(L.flatMap((x) => [...x.orte, ...x.nurFiche])), ordner = new Set(L.flatMap((x) => x.ordner));
    const schirme = Object.entries(MODUL_KARTE).filter(([, m]) => ["Abläufe & Koordination", "LN & Projekte", "Geld"].includes(m.bereich)).map(([v]) => `mod.${v}`);
    expect(schirme).toHaveLength(21); expect(schirme.filter((v) => !orte.has(v))).toEqual([]);
    const m = MODULE.filter((x) => ["ablaeufe", "leistung", "geld"].includes(x.domaene)).map((x) => x.id);
    expect(m).toHaveLength(13); expect(m.filter((x) => !ordner.has(x))).toEqual([]);
    for (const o of ordner) expect(fs.existsSync(`src/modules/${o}`), o).toBe(true);
  });
  it("jedes Haus hat ein Inneres; ohne Inneres sind die vier Lohn-Schirme und fünf der Statistik", () => {
    for (const x of L) expect(innen(x.haus), x.haus).toBe(true);
    expect([...new Set(L.flatMap((x) => x.nurFiche))].sort()).toEqual(["defizit", "kosten", "loehne", "lohn", "lohnauto", "lohnmonat", "rentab", "statkosten", "statzuord"].map((v) => `mod.${v}`));
  });
  it("die Herkunft jeder Quelle steht im Code", () => {
    expect(Object.keys(LESER).filter((k) => !HERKUNFT[k])).toEqual([]);
    for (const h of Object.values(HERKUNFT)) if (h.endsWith(".js")) expect(fs.existsSync(`src/${h}`), h).toBe(true);
  });
  it.each(MODULE_LN_GELD.map((m) => [m.id, m]))("%s: das Inventar nennt genau, was gelesen wird", async (id, m) => {
    const gelesen = new Set(), leer = { wochen: d0.weeks, stamm: d0.stammdaten };
    await m.lesen({ app: { _q: { dossiers: { ketten: [] } } }, basis: async (n) => { gelesen.add(n); return leer[n] ?? { anfragen: [], transaktionen: [], fahrzeuge: [], regeln: {}, dossiers: [], projekte: [], nachtraege: [], kataloge: {}, todos: [], entscheidungen: [], conf: {}, conf2: {}, alleKosten: [], zuordnungen: {}, rechnreg: { rows: [] }, fuelwk: {}, erloes: {}, lohnAgregate: {}, anschlaege: { items: [] }, lesungen: {}, anwesen: {}, ist: {}, durchfuehrung: {} }; }, profil: "chefin", rechte: m.rechte, heute: "2026-12-22" }).catch(() => null);
    const x = L.find((y) => y.id === `vm.${id}`), sagt = [...x.quellen.map((q) => q.id), ...x.liestAuch].filter((q) => q !== "ablaeufe").sort();
    expect([...gelesen].sort()).toEqual(sagt);
  });
});
