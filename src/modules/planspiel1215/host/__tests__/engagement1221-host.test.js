// ============================================================
//  PLANSPIEL · KONZEPT-ENTSCHEIDUNG P1 — host/engagement1221.js. Données INVENTÉES (aucune personne réelle).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { engagementQuellen, engagementAnlegen, ENGAGEMENT_SCHALTER } from "../engagement1221.js";

// une semaine inventée : lundi 2026-12-14
const WEEK = { tag: "w1", monday: "2026-12-14" };
const E = [
  { id: "w1_0_3_0", tag: 3, block: 0, name: "Erika Beispiel", baustelle: "Probestrecke Nord", von: "22:00", bis: "06:00", net: 480, funktion: "SAKRA", wirk: { zaehlt: true }, auto: true },
  { id: "w1_0_3_1", tag: 3, block: 0, name: "Max Muster", baustelle: "Probestrecke Nord", von: "22:00", bis: "06:00", net: 480, funktion: "Sipo", wirk: { zaehlt: true }, unbestaetigt: true },
  { id: "w1_0_3_3", tag: 3, block: 0, name: "Kein Bestellung", baustelle: "Probestrecke Nord", von: "22:00", bis: "06:00", net: 480, funktion: "Sipo", wirk: { zaehlt: true } },
];
const OFFEN = [{ bi: 0, pi: 2, d: 3, datum: "2026-12-17", funktion: "Sipo", baustelle: "Probestrecke Nord", von: "22:00", bis: "06:00" }];
const kette = () => ({ fenster: { montag: "2026-12-14", bis: "2026-12-20" }, kw: "KW 51",
  kette: { glieder: [{ nr: 1, gemessen: true, wirksam: 16 }, { nr: 2, gemessen: true, wirksam: 16 }] },
  einsaetze: [{ e: { id: "w1_0_3_0" }, iso: "2026-12-17", stunden: 8, stufen: { 2: true, 3: true } }, { e: { id: "w1_0_3_1" }, iso: "2026-12-17", stunden: 8, stufen: { 2: true, 3: false } }] });

describe("hôte : quellen depuis le Leitstand déjà lu", () => {
  it("postes non pourvus gardés (besetzt:false), aucun nom de personne", () => {
    const q = engagementQuellen({ weeks: [WEEK] }, "2026-12-16", { kette, einsaetze: () => E, offen: () => OFFEN });
    expect(q.schichten.map((s) => [s.besetzt, s.bestaetigt])).toEqual([[true, true], [true, false], [false, false]]);
    expect(q.schichten[2]).toMatchObject({ besetzt: false, stunden: 8, funktion: "Sipo" });
    expect(q.schichten[0]).toMatchObject({ iso: "2026-12-17", baustelle: "Probestrecke Nord", stunden: 8, fahrer: true });
    expect(JSON.stringify(q)).not.toMatch(/Erika|Muster/);
    expect(q.gelesen).toMatchObject({ plan: true, ln: false, ist: false });
    expect(q.kw).toBe("KW 51");
  });
  it("rien lu → null", () => {
    expect(engagementQuellen(null, "2026-12-16")).toBe(null);
    expect(engagementQuellen({ weeks: [WEEK] }, "2026-12-16", { kette: () => null })).toBe(null);
  });
});

describe("hôte : l'accesseur", () => {
  it("clé AUS : rien n'est posé", () => {
    const app = { a: 1 };
    engagementAnlegen(app, { an: () => false });
    expect("engagement" in app).toBe(false);
    expect(Object.keys(app)).toEqual(["a"]);
  });
  it("clé AN : non énumérable, Object.keys inchangé ; lecture absente → null", () => {
    const app = { a: 1, _q: {}, _heute: "2026-12-16" };
    engagementAnlegen(app, { an: () => true });
    expect(Object.keys(app)).toEqual(["a", "_q", "_heute"]);
    expect("engagement" in app).toBe(true);
    expect(app.engagement).toBe(null);
  });
  it("clé littérale, branchée dans spaet.js (le module paresseux) et jamais d'écriture", () => {
    expect(ENGAGEMENT_SCHALTER).toBe("planspiel:konzept_engagement_1221");
    const spaet = fs.readFileSync(new URL("../spaet.js", import.meta.url), "utf8");
    expect(spaet).toMatch(/engagementAnlegen\(flussAnlegen\(app\)\)/);
    const src = fs.readFileSync(new URL("../engagement1221.js", import.meta.url), "utf8");
    expect(src).not.toMatch(/supabase|\.rpc\(|insert|\bupdate\(|upsert|\btor\(/);
  });
  it("la ville : p9-engagement.js est dans le module généré", () => {
    const gen = fs.readFileSync(new URL("../planspiel.gen.js", import.meta.url), "utf8");
    expect(gen).toMatch(/KONZEPT-ENTSCHEIDUNG P1/);
  });
});
