// ============================================================
//  M9 · option C (bus actq) — la fixture m9-stamm-echt.js (Stamm de banc sur les ids RÉELS, captures de la GF).
//   ① elle couvre la table : chaque fonction et chaque titre non nul de VORRAT_STANDARD, rien d'autre ;
//   ② sur elle, la table des Signale n'a AUCUN avertissement (38 lignes, fonction et tâche pré-remplies sauf aufgabe null) ;
//   ③ aucune personne (ni affectation ni nom), aucun uuid ; jamais importée par le code servi.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { stammEcht, ECHT_NAMEN } from "./browser/m9-stamm-echt.js";
import { VORRAT_STANDARD } from "../vorrat.js";
import { signaleTabelle } from "../signale.js";

const s = stammEcht();
describe("M9 · fixture Stamm réel (option C)", () => {
  it("① les fonctions et les titres de la table, rien d'autre", () => {
    expect(new Set(s.funktionen.map((f) => f.id))).toEqual(new Set(VORRAT_STANDARD.map((x) => x.funktion_id)));
    expect(new Set(s.themen.map((t) => t.funktion_id + "|" + t.titel))).toEqual(new Set(VORRAT_STANDARD.filter((x) => x.aufgabe).map((x) => x.funktion_id + "|" + x.aufgabe)));
    for (const f of s.funktionen) expect(ECHT_NAMEN[f.id], f.id).toBe(f.name);
  });
  it("② la table des Signale : 38 lignes, aucun avertissement, tout pré-rempli", () => {
    const z = signaleTabelle(s, "2026-11-26");
    expect(z).toHaveLength(38);
    expect(z.filter((x) => x.warnung)).toEqual([]);
    for (const x of z) {
      expect(x.wahl.funktion_id, x.typ).toBe(x.vorschlag.funktion_id);
      expect(x.wahl.thema_id === null, x.typ).toBe(x.vorschlag.aufgabe === null);
    }
  });
  it("③ aucune personne, aucun uuid ; aucun import depuis le code servi", () => {
    expect(s.zuordnungen).toBeUndefined();
    expect(JSON.stringify(s)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-|profil|@/);
    const servi = [];
    const geh = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") geh(p); } else if (/\.(jsx?|mjs)$/.test(e.name) && fs.readFileSync(p, "utf8").includes("m9-stamm-echt")) servi.push(p); } };
    geh(path.join(process.cwd(), "src"));
    expect(servi).toEqual([]);
  });
});
