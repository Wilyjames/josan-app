import { describe, it, expect } from "vitest";
import { ersteTeile, nochOffen, berichtEins, REST, WIRD, WIEDER } from "../oeffnen.js";
import { dauerlaufNeu } from "../dauerlauf.js";
import { alleTeile } from "../lauf.js";
import { kontextNeu } from "../kontext.js";
import { teil as bau, FRUEH, DOMAENEN, PROFILE } from "../teile/bau.js";

const T0 = Date.UTC(2026, 11, 30, 9), kurz = (l) => l.map((t) => t.name);
/** Eine kleine Stadt: „haus“ liest zuerst schnell, dann alles; „faelle“ kommt erst im zweiten Schritt. */
const stadt = (mehr = {}) => {
  const lief = [], t = (name, liefert, braucht, rechne, o = {}) => ({ name, liefert, braucht, tabellen: [], async rechne(K, x) { lief.push(name); return rechne(K, x); }, ...o });
  const teile = [t("quelle", ["Q"], [], async () => ({ Q: 1 })), t("haus", ["BAU"], ["Q"], async (K, { alt }) => ({ BAU: K.erst === true ? { plan: 1, geld: WIRD } : { ...((alt && alt.BAU) || { plan: 1 }), geld: 5 } }), { tabellen: [REST] }),
    t("faelle", ["FAELLE"], ["BAU"], async () => ({ FAELLE: [1] })), t("d1", ["D1"], ["BAU"], async (K) => ({ D1: { geld: K.BAU.geld } }), mehr.d1), t("d2", ["D2"], ["D1"], async (K) => ({ D2: { f: K.werte.get("FAELLE") || null } }), { gern: ["FAELLE"] }), t("kern", ["Z_kern"], ["D1"], async () => ({ Z_kern: {} }))];
  const da = [], d = (zwei) => dauerlaufNeu({ teile, wiederMs: [], atmen: null, fenster: false, inZweiZeiten: () => zwei, kontext: async (alt) => kontextNeu({ alt, jetzt: T0 }), fertig: (s) => { da.push({ erst: !!s.erst, wie: s.wie, D1: s.K.werte.get("D1"), D2: s.K.werte.get("D2"), bericht: s.bericht.map((e) => e.name + ":" + e.zustand) }); } });
  return { teile, lief, da, d };
};

describe("planspielFassung · direkt · die Stadt öffnet sich in zwei Schritten", () => {
  it("der erste Schritt nimmt nur, was die drei Blöcke brauchen; ohne einen der drei gibt es ihn nicht", async () => {
    const { teile } = await alleTeile(), e = kurz(ersteTeile(teile)); expect(e).toEqual(expect.arrayContaining(["quellen", "appstand", "bau", "einzel", "haeuser", "kern", "rest"])); expect(e.length).toBeLessThan(16);
    for (const n of ["szenen", "profilstand", "kosten", "wirtschaft", "faelle"]) expect(e).not.toContain(n);
    // die Knöpfe der Fenster kommen mit der Stadt, nicht erst nach allen Teilen; beim Wiederöffnen gelten noch die Nummern der alten Stadt
    expect(e).toContain("loesen"); expect(kurz(ersteTeile(teile, WIEDER))).not.toContain("loesen");
    expect(ersteTeile(teile.filter((t) => t.name !== "kern"))).toEqual([]);
    // was fehlt, heißt „wird gelesen“, jedes Wort einmal, nie ein Name aus dem Programm
    const o = nochOffen(teile, ersteTeile(teile)); expect(o.map((x) => x.was)).toEqual(expect.arrayContaining(["Finanzen und Projekte", "Fälle"])); expect(new Set(o.map((x) => x.was)).size).toBe(o.length); expect(o.every((x) => x.grund === WIRD && !/^[A-Z_]+$|_/.test(x.was))).toBe(true);
  });
  it("Wiederöffnen: im ersten Schritt nur die Häuser, aber ganz gelesen; am Ende dasselbe", async () => {
    const { teile } = await alleTeile(), e = kurz(ersteTeile(teile, WIEDER)); expect(e).toEqual(expect.arrayContaining(["quellen", "bau", "einzel", "haeuser"])); for (const n of ["kern", "rest", "szenen", "faelle"]) expect(e).not.toContain(n);
    const o = nochOffen(teile, ersteTeile(teile, WIEDER), WIEDER).map((x) => x.was); expect(o).toContain("Fälle"); expect(o).not.toContain("Finanzen und Projekte");
    const w = stadt(), eins = stadt(); await w.d(WIEDER).start(); await eins.d(false).start();
    expect(w.da.map((x) => x.wie)).toEqual([WIEDER, undefined]); expect(w.da[0].D1).toEqual({ geld: 5 }); expect(w.da[0].D2).toBeUndefined(); expect({ ...w.da[1], bericht: [...w.da[1].bericht].sort() }).toEqual({ ...eins.da[0], bericht: [...eins.da[0].bericht].sort() });
  });
  it("erst die Stadt mit „wird gelesen“, dann alles; am Ende steht dasselbe wie nach einem einzigen Durchgang", async () => {
    const zwei = stadt(), eins = stadt(); await zwei.d(true).start(); await eins.d(false).start();
    expect(zwei.da.map((x) => x.erst)).toEqual([true, false]); expect(zwei.da[0].D1).toEqual({ geld: WIRD }); expect(zwei.da[0].D2).toEqual({ f: null });
    expect(eins.da).toHaveLength(1); expect(zwei.da[1]).toEqual(eins.da[0]); expect(zwei.lief.filter((n) => n === "quelle")).toHaveLength(1);
  });
  it("nur beim ersten Durchgang; ein späterer liest wie immer", async () => {
    const s = stadt(), d = s.d(true); await d.start(); await d.start(); expect(s.da.map((x) => x.erst)).toEqual([true, false, false]); d.halt();
  });
  it("fällt im ersten Schritt ein Pflichtstück aus, wird nichts Halbes gezeigt, und der zweite Schritt versucht es wieder", async () => {
    let n = 0; const s = stadt({ d1: { async rechne() { if (!n++) throw new Error("kein Netz"); return { D1: { geld: 5 } }; } } }); await s.d(true).start();
    expect(s.da.map((x) => x.erst)).toEqual([false]); expect(s.da[0].D1).toEqual({ geld: 5 });
  });
  it("ein gemeinsamer Bericht: was im zweiten Schritt bleibt, behält den Zustand des ersten", () => {
    expect(berichtEins([{ name: "a", zustand: "fertig", ms: 3 }], [{ name: "a", zustand: "behalten" }, { name: "b", zustand: "fehler" }])).toEqual([{ name: "a", zustand: "fertig", ms: 3 }, { name: "b", zustand: "fehler" }]);
  });
  it("bau: zuerst die schnellen Häuser, die anderen „wird gelesen“; danach nur noch diese", async () => {
    const K = kontextNeu({ jetzt: T0, profil: "chefin" }), gelesen = []; K.werte.set("Q", {}); K.werte.set("IQ", { weeks: [] });
    K.werte.set("I", { innenLesen: async (r) => { const n = r.ziel ? "profil/" + r.ziel : r.domaene; gelesen.push(n); return { art: "innen", modell: { titel: n, modell1222: { titel: n } } }; } });
    K.erst = true; const a = await bau.rechne(K); K.erst = false; expect([...gelesen].sort()).toEqual([...FRUEH].sort()); expect(a.BAU.finanzen).toEqual({ fehler: WIRD, offen: true });
    gelesen.length = 0; const b = await bau.rechne(K, { geaendert: [REST], alt: a }), alle = [...DOMAENEN, ...PROFILE.map((p) => "profil/" + p)];
    expect([...gelesen].sort()).toEqual(alle.filter((n) => !FRUEH.includes(n)).sort()); expect(b.BAU.mitarbeiter).toBe(a.BAU.mitarbeiter); expect(alle.every((n) => b.BAU[n].m)).toBe(true);
  });
});
