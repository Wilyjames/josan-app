// ============================================================
//  LOT 12 · concept:v2_dossier_statistik_1220 (§16.2) — décision → opération → quantité → preuve économique.
//  ① la chaîne (gedaechtnis/wirtschaft.js entscheidungKette, pure) : les quatre maillons, « nicht gelesen » / « nicht verknüpft »
//     jamais 0, aucune unité monétaire, aucun montant, dates TT.MM.JJJJ HH:MM (Berlin) ;
//  ② la lecture (dossier/speicher.js bezuegeLesen) : AUS → aucun appel ; fonction serveur absente → « fehlt » ; index par dossier ;
//  ③ l'écran hôte « Entscheidung anlegen » (mini-rendu) : AUS → arbre et appels identiques à l'octet, aucune lecture de plus ;
//     AN → la section « Entschieden: Wirkungskette » ;
//  ④ le code : 1 ligne dans plan.js ; la migration est ÉCRITE dans docs (jamais dans supabase/). Données inventées.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { entscheidungKette, ketteZeit } from "../../gedaechtnis/wirtschaft.js";
import { STATISTIK_SCHALTER, SPEICHER_SCHALTER, statistikAn, bezuegeLesen } from "../speicher.js";
import { ANLEGEN_SCHALTER } from "../../ansicht/entscheidung/schalter.js";
import { EntscheidungAnlegen } from "../../ansicht/entscheidung/EntscheidungAnlegen.jsx";

afterEach(() => abbauen());
const D = (x = {}) => ({ id: "ent-00000000000000a1", objekt: "Baustelle A · Nachtschicht", phase: "entschieden", entschieden_am: "2026-12-20T07:05:00Z",
  auftrag: { status: "ausgefuehrt", ausgefuehrt_am: "2026-12-20T09:30:00Z" }, optionen: [], ...x });

describe("① la chaîne", () => {
  it("non lue : Menge et Nachweis « nicht gelesen », la chaîne s'arrête à la Menge", () => {
    const k = entscheidungKette(D());
    expect(k.schritte.map((s) => [s.stufe, s.stand])).toEqual([["entscheidung", "ja"], ["operation", "ja"], ["menge", "nicht gelesen"], ["nachweis", "nicht gelesen"]]);
    expect(k.schritte[0].text).toBe("Entschieden am 20.12.2026 08:05");   // Berlin, quel que soit TZ
    expect(k.schritte[1].text).toBe("Ausgeführt am 20.12.2026 10:30");
    expect(k.text).toBe("Kette offen bei: Menge");
  });
  it("lue, sans référence : « nicht verknüpft » ; complète : quantité + Statistik + LN, sans montant", () => {
    expect(entscheidungKette(D(), { bezuege: [] }).schritte.slice(2).map((s) => s.text)).toEqual(["Menge: nicht verknüpft", "Wirtschaftlicher Nachweis: nicht verknüpft"]);
    const k = entscheidungKette(D(), { bezuege: [
      { art: "menge", menge: 12.5, einheit: "Std." }, { art: "menge", menge: 990, einheit: "€" },
      { art: "statistik", statistik_status: "Umgesetzt", statistik_ergebnis: true }, { art: "ln", ln_status: "geprueft" }] });
    expect(k.vollstaendig).toBe(true);
    expect(k.schritte[2].text).toBe("Menge: 12,5 Std.");
    expect(k.schritte[3].text).toBe("Statistik: Umgesetzt · Ergebnis erfasst · Leistungsnachweis: geprueft");
    expect(JSON.stringify(k)).not.toMatch(/€|990/);
  });
  it("non décidé, sans ordre, ordre en erreur", () => {
    expect(entscheidungKette(D({ phase: "gespeichert", auftrag: null })).schritte.slice(0, 2).map((s) => s.stand)).toEqual(["offen", "offen"]);
    expect(entscheidungKette(D({ auftrag: null })).schritte[1]).toMatchObject({ stand: "nicht verknüpft", text: "Kein Auftrag (nur Hinweis oder Stufe 0)" });
    expect(entscheidungKette(D({ auftrag: { status: "fehler" } })).schritte[1]).toMatchObject({ stand: "offen", text: "Fehler bei der Ausführung" });
    expect(ketteZeit("2026-03-29T01:30:00Z")).toBe("29.03.2026 03:30");   // passage à l'heure d'été
    expect(ketteZeit("kaputt")).toBe("");
  });
});

describe("② la lecture", () => {
  const AN = (k) => [SPEICHER_SCHALTER, STATISTIK_SCHALTER].includes(k);
  it("AUS (clé absente, ou dossier AUS, ou carte en panne) : aucun appel", async () => {
    const rpc = vi.fn();
    for (const k of [() => false, (x) => x === STATISTIK_SCHALTER, (x) => x === SPEICHER_SCHALTER, () => { throw new Error("x"); }]) {
      expect(statistikAn(k)).toBe(false);
      expect(await bezuegeLesen(["a"], { rpc, karte: k })).toEqual({ lief: false, grund: "aus" });
    }
    expect(rpc).not.toHaveBeenCalled();
  });
  it("AN : une lecture, indexée par dossier ; fonction absente → « fehlt » ; refus → « server »", async () => {
    const rpc = vi.fn(async () => [{ entscheidung_id: "a", art: "menge", menge: 1, einheit: "Std." }, { entscheidung_id: "a", art: "ln", ln_status: "x" }, { entscheidung_id: "b", art: "statistik" }]);
    const r = await bezuegeLesen(["a", "b", "a", ""], { rpc, karte: AN });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith("zwilling_entscheidung_bezuege_lesen", { p_ids: ["a", "b"] });
    expect(Object.keys(r.je)).toEqual(["a", "b"]); expect(r.je.a).toHaveLength(2);
    expect(await bezuegeLesen(["a"], { rpc: async () => ({ fehler: true, code: "PGRST202" }), karte: AN })).toMatchObject({ lief: false, grund: "fehlt" });
    expect(await bezuegeLesen(["a"], { rpc: async () => { throw Object.assign(new Error("x"), { code: "42883" }); }, karte: AN })).toMatchObject({ grund: "fehlt" });
    expect(await bezuegeLesen(["a"], { rpc: async () => ({ fehler: true, code: "42501" }), karte: AN })).toMatchObject({ grund: "server" });
    expect(await bezuegeLesen(["a"], { rpc, karte: AN, buero: false })).toMatchObject({ grund: "kein_recht" });
  });
});

describe("③ l'écran hôte « Entscheidung anlegen »", () => {
  const DOSSIERS = [D(), { ...D({ id: "ent-00000000000000a2", objekt: "Offen B", phase: "gespeichert", auftrag: null }), optionen: [{ id: "o1", name: "Option 1", geste: null }] }];
  const dienste = (rpc) => ({ rpc, gesten: () => [], lesung: async () => ({ stand: [] }), handeln: async () => ({}), nein: async () => ({}), jetzt: () => Date.UTC(2026, 11, 20, 9, 0) });
  const rpcVon = (bezug) => vi.fn(async (name) => (name === "zwilling_entscheidungen_lesen" ? DOSSIERS.map((d) => ({ ...d })) : name === "zwilling_entscheidung_bezuege_lesen" ? bezug() : { fehler: true, code: "42883" }));
  async function bild(k, rpc) {
    const el = createElement(EntscheidungAnlegen, { dienste: dienste(rpc), karte: k });
    zeichnen(el); await ruhe(); await ruhe(); await ruhe();
    const z = zeichnen(el);
    const baum = JSON.stringify(z.alle.map((x) => [x.tag, Object.fromEntries(Object.entries(x.props).filter(([, v]) => typeof v !== "function" && typeof v !== "object")), z.text(x)]));
    abbauen();
    return { z, baum };
  }
  const BASIS = [ANLEGEN_SCHALTER, SPEICHER_SCHALTER];
  it("AUS : même arbre, mêmes appels, que la clé soit absente ou que la carte la nie", async () => {
    const r0 = rpcVon(() => []), r1 = rpcVon(() => []);
    const a = await bild((k) => BASIS.includes(k), r0);
    const b = await bild((k) => BASIS.includes(k) && k !== STATISTIK_SCHALTER, r1);
    expect(b.baum).toBe(a.baum);
    expect(r0.mock.calls.map((c) => c[0])).toEqual(["zwilling_entscheidungen_lesen"]);
    expect(r1.mock.calls).toEqual(r0.mock.calls);
    expect(a.z.allesText()).not.toContain("Wirkungskette");
  });
  it("AN : la section, une lecture des références ; migration absente → « Speicher fehlt noch », « nicht verknüpft » jamais 0", async () => {
    const rpc = rpcVon(() => ({ fehler: true, code: "PGRST202" }));
    const { z } = await bild((k) => [...BASIS, STATISTIK_SCHALTER].includes(k), rpc);
    const t = z.allesText();
    expect(t).toContain("Entschieden: Wirkungskette");
    expect(t).toContain("Bezüge nicht gespeichert (Speicher fehlt noch)");
    expect(t).toContain("Entschieden am 20.12.2026 08:05 → Ausgeführt am 20.12.2026 10:30 → Menge: nicht gelesen → Wirtschaftlicher Nachweis: nicht gelesen");
    expect(rpc.mock.calls.filter((c) => c[0] === "zwilling_entscheidung_bezuege_lesen")).toEqual([["zwilling_entscheidung_bezuege_lesen", { p_ids: ["ent-00000000000000a1"] }]]);
    const rpc2 = rpcVon(() => [{ entscheidung_id: "ent-00000000000000a1", art: "menge", menge: 3, einheit: "Schichten" }, { entscheidung_id: "ent-00000000000000a1", art: "statistik", statistik_status: "Umgesetzt", statistik_ergebnis: false }]);
    const t2 = (await bild((k) => [...BASIS, STATISTIK_SCHALTER].includes(k), rpc2)).z.allesText();
    expect(t2).toContain("Menge: 3 Schichten → Statistik: Umgesetzt · Ergebnis nicht erfasst");
    expect(t2).toContain("Kette vollständig");
  });
});

describe("④ le code", () => {
  it("1 ligne dans plan.js ; migration écrite dans docs, rangée telle quelle dans supabase/ ; ni select ni px ni lookbehind", () => {
    expect(fs.readFileSync("src/modules/v2/pilot/plan.js", "utf8").split("\n").filter((l) => l.includes(`"${STATISTIK_SCHALTER}"`))).toHaveLength(1);
    const sql = fs.readFileSync("docs/plan-1217/compte3/besoins/concept-v2-dossier-statistik-1220.sql", "utf8");
    expect(sql).toContain("create table if not exists public.zwilling_entscheidung_bezuege");
    expect(fs.existsSync("docs/plan-1217/compte3/besoins/concept-v2-dossier-statistik-1220-inverse.sql")).toBe(true);
    const mig = fs.readdirSync("supabase/migrations").filter((f) => /dossier_statistik|entscheidung_bezug/.test(f));
    // en production depuis, rangé dans supabase/ le 24.12.2026 : le fichier rangé porte le texte écrit, sans un mot changé
    expect(mig).toEqual(["20261220700300_v2_dossier_statistik_1220.sql"]);
    expect(fs.readFileSync("supabase/migrations/20261220700300_v2_dossier_statistik_1220.sql", "utf8")).toContain(sql);
    const code = ["src/modules/v2/ansicht/entscheidung/StatistikKette1220.jsx", "src/modules/v2/gedaechtnis/wirtschaft.js"].map((f) => fs.readFileSync(f, "utf8")).join("\n");
    expect(code).not.toMatch(/<select/i);
    expect(code.replace(/\b1px\b/g, "")).not.toMatch(/\d+(\.\d+)?px\b/);
    expect(code).not.toMatch(/\(\?<[=!]/);
  });
});
