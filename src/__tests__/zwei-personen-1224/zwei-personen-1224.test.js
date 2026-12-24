// ============================================================
//  24.12.2026 · K7 — « deux personnes changent la même ligne : les deux changements restent » (reste du lot du 11.11.).
//   ① la phrase courte du Wochenplan (fix:wochenplan_beides_gespeichert_1224) : quand, et quand pas ;
//   ② Koordination : deux SITZUNGEN (deux instances des modules, une seule table avec CAS) font au même moment deux
//      gestes sur la MÊME tâche — rien ne se perd, sans clé : chaque geste relit la tâche et ne change que son champ.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { beidesGespeichertSatz, konflikteGruppieren, konflikteImKasten, BEIDES_GESPEICHERT_SATZ, BEIDES_GESPEICHERT_SCHALTER } from "../../lib/wochenplanGleichzeitig.js";
import { konfliktOrt } from "../../lib/planMerge.js";

describe("① la phrase", () => {
  const r = { gespeichert: true, fremdGeaendert: true, konflikte: [] }, an = () => true;
  it("dite une fois réunis ; jamais clé AUS, sans changement d'ailleurs, sans écriture, ni avec un conflit ouvert (il a sa carte)", () => {
    expect(beidesGespeichertSatz(r, an)).toBe(BEIDES_GESPEICHERT_SATZ);
    expect(beidesGespeichertSatz(r, () => false)).toBe("");
    expect(beidesGespeichertSatz(r)).toBe("");   // livrée AUS
    for (const x of [null, { ...r, fremdGeaendert: false }, { ...r, gespeichert: false }, { ...r, konflikte: [{ pfad: "p" }] }]) expect(beidesGespeichertSatz(x, an)).toBe("");
  });
  it("câblée : la porte rend le fait, App le dit, la fiche existe", () => {
    expect(fs.readFileSync("src/data/repositories/planung.js", "utf8")).toMatch(/konflikte: f\.konflikte, fremdGeaendert,/);
    expect(fs.readFileSync("src/legacy/App.jsx", "utf8")).toContain("const beides=beidesGespeichertSatz(r);if(beides&&toast)toast(tt(beides));");
    expect(fs.readFileSync("docs/schalter/fix-wochenplan-beides-gespeichert-1224.md", "utf8")).toContain(BEIDES_GESPEICHERT_SCHALTER);
  });
});

describe("② Koordination : deux personnes, la même tâche, au même moment", () => {
  const KEY = "state:koordination";
  let tabelle, echt, kollisionen;
  const speicher = {
    async get(k) { await new Promise((r) => setTimeout(r, 4)); const r = tabelle.get(k); return r ? { ...r, da: true } : null; },
    async set(k, value, erw) {
      await new Promise((r) => setTimeout(r, 4));
      const r = tabelle.get(k);
      if (erw && erw.da && erw.v != null && (!r || r.version !== erw.v)) { if (k === KEY) kollisionen += 1; throw Object.assign(new Error("Kollision: " + k), { kollision: true }); }
      const version = (r ? r.version : 0) + 1; tabelle.set(k, { value, version }); return { version };
    },
  };
  const sitzung = async () => {
    vi.resetModules();
    (await import("../../lib/storage.js")).setDemo(false);
    return (await import("../../modules/koordination/repository.js")).koordinationRepository;
  };
  beforeEach(() => { tabelle = new Map(); kollisionen = 0; echt = globalThis.window; globalThis.window = { storage: speicher }; });
  afterEach(() => { globalThis.window = echt; });

  it("un message et un statut : les deux restent, la seconde écriture est rejouée", async () => {
    tabelle.set(KEY, { version: 1, value: JSON.stringify({ todos: [{ id: "t1", titel: "Schild prüfen", status: "offen", quelle: "zugewiesen", besitzerRolle: "teamleiter", nachrichten: [] }], ziele: [], berichte: [] }) });
    const a = await sitzung(), b = await sitzung();
    expect(a).not.toBe(b);
    await Promise.all([
      a.todoNachricht({ id: "t1", von: "Person A", text: "Bin dran" }),
      b.todoStatus({ id: "t1", status: "in_arbeit", wer: "Person B", rolle: "teamleiter" }),
    ]);
    const t = JSON.parse(tabelle.get(KEY).value).todos[0];
    expect(t.status).toBe("in_arbeit");
    expect(t.nachrichten.map((n) => n.text)).toEqual(["Bin dran"]);
    expect(kollisionen, "les deux se sont vraiment croisés").toBeGreaterThan(0);
  });
});

describe("③ un nom changé des deux côtés = une question", () => {
  const k = (d, meins = "B", server = "A", bi = 0) => ({ pfad: `blocks.${bi}.titles.${d}`, meins, server });
  const liste = [k(0), { pfad: "blocks.0.addr", meins: "x", server: "y" }, k(1), k(2), k(3, "C"), k(0, "B", "A", 1)];
  it("AN : réuni par Kasten et par valeurs, rien d'autre ; toutes les cases restent nommées", () => {
    const r = konflikteGruppieren(liste, konfliktOrt, () => true);
    expect(r.map((x) => x.pfade)).toEqual([["blocks.0.titles.0", "blocks.0.titles.1", "blocks.0.titles.2"], ["blocks.0.addr"], ["blocks.0.titles.3"], ["blocks.1.titles.0"]]);
    expect(r[0].tage).toEqual([0, 1, 2]);
    expect(r.flatMap((x) => x.pfade).sort()).toEqual(liste.map((x) => x.pfad).sort());
  });
  it("AUS : une question par conflit, comme hier ; une liste absente reste vide", () => {
    expect(konflikteGruppieren(liste, konfliktOrt, () => false).map((x) => x.pfade)).toEqual(liste.map((x) => [x.pfad]));
    expect(konflikteGruppieren(null, konfliktOrt)).toEqual([]);
  });
  it("la carte n'entre dans le Kasten qu'au téléphone, Kasten ouvert, clé allumée", () => {
    const alt = globalThis.window; let schmal = true; globalThis.window = { matchMedia: () => ({ matches: schmal }) };
    try {
      expect(konflikteImKasten(true, () => true)).toBe(true); expect(konflikteImKasten(false, () => true)).toBe(false); expect(konflikteImKasten(true, () => false)).toBe(false);
      schmal = false; expect(konflikteImKasten(true, () => true)).toBe(false);
    } finally { globalThis.window = alt; }
  });
});
