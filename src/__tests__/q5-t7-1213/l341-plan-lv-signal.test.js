// ============================================================
//  t7 · Q5 (13.12.2026) — ligne 341 (décision Z1 13.12) : après l'envoi du plan, au Projektmanager, par Baustelle,
//  les heures planifiées de la semaine À CÔTÉ du Rest LV mesuré — sans conversion en positions, sans montant, sans nom.
//   ① AUS (absente / « aus » / « AN ») : rien ne part, aucune lecture
//   ② AN : une cloche par Baustelle planifiée ; geplant = Schichten planifiées (règle geplanteSchicht de l'app) ; LV-Rest = positions en
//      heures du projet de la Baustelle, consommation mesurée (Abrufe) ; « wichtig » quand geplant > Rest
//   ③ honnête : Baustelle sans projet, projet sans position en heures → dit ; ni nom, ni montant ; cible ouvrable
//   ④ jamais bloquant : une lecture qui tombe ne lève pas
//   ⑤ projet du Nachtrag-Modell : le RECALCUL PAR POSITION — chaque Schicht va à la position de sa fonction (table 102 des LN,
//      sollLvGruppen1212) ; Rest mesuré, geplant, Rest nach Plan ; « wichtig » si une position ne suffit pas ; fonction sans
//      position comptée à part ; ni montant (aucun prix) ni nom
//  Semaine au format réel du Wochenplan (blocks / days / pers). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { zielErreichbar } from "../../modules/notifications/logic.js";

const Q5 = "zwilling:q5_t7_1213";
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  const F = await import("../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  return import("../../modules/zwillingRegler/q5t7/planLv.js");
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const leer = (i, uhr) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `s-${i}` });
const block = (titel, tage, n, sid0, fn = () => "100") => ({
  titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? titel : "")),
  days: Array.from({ length: 7 }, (_, d) => leer(`${sid0}-${d}`, tage.includes(d) ? "06:00-14:30 P30" : "")),
  pers: Array.from({ length: n }, (_, i) => ({ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: `Person ${sid0}${i} (erfunden)`, funktion: fn(i) }])) })),
});
const WOCHE = { tag: "KW51-erfunden", monday: "2026-12-14", blocks: [block("Baustelle Nord · Gleis 3", [0, 1, 2, 3], 4, "n"), block("Baustelle Süd · Weiche 12", [0, 1], 2, "s"), block("Baustelle Ost (ohne Projekt)", [0], 1, "o")] };
const PROJEKTE = [
  { id: "p-nord", titel: "Projekt Nord (erfunden)", baustellen: ["Baustelle Nord · Gleis 3"], lose: [{ id: "l1",
    positionen: [{ nr: "01.01.0010", einheit: "h", kurztext: "Sicherungsaufsicht", mengeLV: 200 }, { nr: "01.02.0010", einheit: "h", kurztext: "Sicherungsposten", mengeLV: 120 }, { nr: "02.01.0010", einheit: "St", kurztext: "Schild", mengeLV: 10 }],
    abrufe: [{ datum: "2026-12-04", mengen: { "01.01.0010": 150, "01.02.0010": 100, "02.01.0010": 3 } }] }] },
  { id: "p-sued", titel: "Projekt Süd (erfunden)", baustellen: ["Baustelle Süd · Weiche 12"], lose: [{ id: "l2", positionen: [{ nr: "01", einheit: "psch", kurztext: "Pauschale", mengeLV: 1 }], abrufe: [] }] },
];

describe("Q5 · 341 — heures planifiées ↔ Rest LV, au Projektmanager", () => {
  it("① AUS : rien ne part, rien n'est lu", async () => {
    for (const karte of [{}, { [Q5]: "aus" }, { [Q5]: "AN" }]) {
      const M = await lade(karte);
      const lesen = vi.fn(), senden = vi.fn();
      expect(await M.planLvMelden(WOCHE, { lesen, senden })).toBeNull();
      expect(lesen).not.toHaveBeenCalled(); expect(senden).not.toHaveBeenCalled();
    }
  });

  it("② AN : une cloche par Baustelle, deux chiffres mesurés côte à côte", async () => {
    const M = await lade({ [Q5]: "an" });
    const senden = vi.fn();
    const l = await M.planLvMelden(WOCHE, { lesen: async () => ({ projekte: PROJEKTE, nachtraege: [] }), senden });
    expect(senden).toHaveBeenCalledWith(l);
    const nord = l.find((x) => x.text.startsWith("Baustelle Nord"));
    // 4 jours × 4 personnes × 8 Std. = 128 Std. planifiées ; Rest des positions en heures : (200−150) + (120−100) = 70 Std. (le « St » ignoré)
    expect(nord).toMatchObject({ an: "dispo:projektmanager", typ: "plan_lv", prioritaet: "wichtig", ziel: { view: "projekte" } });
    expect(nord.text).toBe("Baustelle Nord · Gleis 3 · KW51-erfunden · geplant 128 Std. · LV-Rest 70 Std. (Positionen in Stunden)");
    expect(nord.daten).toMatchObject({ geplant_h: 128, lv_rest_h: 70 });
    expect(nord.id).toMatch(/^plan-lv:KW51-erfunden:[0-9a-f]{16}$/);
    // un nouvel envoi : les mêmes ids (mise à jour, pas de doublon)
    expect((await M.planLvMelden(WOCHE, { lesen: async () => ({ projekte: PROJEKTE, nachtraege: [] }), senden })).map((x) => x.id)).toEqual(l.map((x) => x.id));
  });

  it("③ honnête ; ni nom ni montant ; cible ouvrable par le Projektmanager", async () => {
    const M = await lade({ [Q5]: "an" });
    const l = M.planLvSignale(WOCHE, { projekte: PROJEKTE });
    expect(l.map((x) => x.text)).toEqual([
      "Baustelle Nord · Gleis 3 · KW51-erfunden · geplant 128 Std. · LV-Rest 70 Std. (Positionen in Stunden)",
      "Baustelle Ost (ohne Projekt) · KW51-erfunden · geplant 8 Std. · kein Projekt mit dieser Baustelle",
      "Baustelle Süd · Weiche 12 · KW51-erfunden · geplant 32 Std. · keine LV-Position in Stunden",
    ]);
    expect(l.filter((x) => x.prioritaet === "info")).toHaveLength(2);
    const alles = JSON.stringify(l);
    expect(alles).not.toMatch(/Person|erfunden\)|€|EUR/);
    for (const n of l) expect(zielErreichbar(n, { art: "dispo", drole: "projektmanager" })).toBe(true);
    expect(M.planLvSignale(null)).toEqual([]);
  });

  it("④ jamais bloquant", async () => {
    const M = await lade({ [Q5]: "an" });
    expect(await M.planLvMelden(WOCHE, { lesen: async () => { throw new Error("weg"); }, senden: vi.fn() })).toBeNull();
  });

  it("⑤ Nachtrag-Modell : Rest LV recalculé position par position, selon la fonction de chaque Schicht", async () => {
    const M = await lade({ [Q5]: "an" });
    // Nord : 1 Sakra (150 → 01.01) + 2 Sipo (100 → 01.02) + 1 « 200 » (sans position dans ce LV), 4 jours × 8 Std.
    const fn = (i) => (i === 0 ? "150 SA" : i === 3 ? "200" : "100 SI");
    const W = { tag: "KW51-erfunden", monday: "2026-12-14", blocks: [block("Baustelle Nord · Gleis 3", [0, 1, 2, 3], 4, "n", fn)] };
    const P = [{ ...PROJEKTE[0], nachtragModell: true, lose: [{ ...PROJEKTE[0].lose[0], positionen: PROJEKTE[0].lose[0].positionen.map((x) => ({ ...x, preis: 99 })) }] }];
    const [n] = M.planLvSignale(W, { projekte: P });
    expect(n.text).toBe("Baustelle Nord · Gleis 3 · KW51-erfunden · geplant 128 Std. · "
      + "01.01.0010 Sicherungsaufsicht: Rest 50 Std., geplant 32 Std. → nach Plan 18 Std. · "
      + "01.02.0010 Sicherungsposten: Rest 20 Std., geplant 64 Std. → nach Plan −44 Std. · ohne LV-Position 32 Std.");
    expect(n).toMatchObject({ prioritaet: "wichtig", titel: "Plan gesendet · LV-Position reicht nicht" });
    expect(n.daten).toEqual({ baustelle_ref: expect.any(String), geplant_h: 128, ohne_h: 32, positionen: [
      { nr: "01.01.0010", rest_h: 50, geplant_h: 32, nach_plan_h: 18 }, { nr: "01.02.0010", rest_h: 20, geplant_h: 64, nach_plan_h: -44 }] });
    expect(JSON.stringify(n)).not.toMatch(/99|€|EUR|preis|Person|erfunden\)/);   // ni prix ni montant ni nom
    // le même plan, assez de Rest : « info »
    const P2 = [{ ...P[0], lose: [{ ...P[0].lose[0], abrufe: [] }] }];
    expect(M.planLvSignale(W, { projekte: P2 })[0]).toMatchObject({ prioritaet: "info", titel: "Plan gesendet · LV-Rest je Position" });
  });
});
