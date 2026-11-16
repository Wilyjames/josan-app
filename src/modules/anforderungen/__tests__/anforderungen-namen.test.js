// 07.11.2026 · T2-k — les noms du client suivent EXACTEMENT les types du serveur,
// et rien de ce que lit le Mitarbeiter ne contient « Aufgabe » (v23).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { ANFORDERUNG_TYPEN, fuerDichGruppiert, neueAnforderungId } from "../index.js";

const SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261108203000_team_anforderungen.sql"), "utf8");

describe("T2-k · noms client = types serveur", () => {
  it("les 7 types du check de la table, dans le même ensemble", () => {
    const check = SQL.match(/typ\s+text not null check \(typ in \(([^)]*)\)\)/);
    const server = [...check[1].matchAll(/'([a-z_]+)'/g)].map((m) => m[1]).sort();
    expect(ANFORDERUNG_TYPEN.map((t) => t.typ).sort()).toEqual(server);
    expect(server).toHaveLength(7);
  });
  it("le libellé MA du client = team_anforderung_titel du serveur ; jamais « Aufgabe »", () => {
    for (const t of ANFORDERUNG_TYPEN) {
      expect(SQL).toContain(`when '${t.typ}'`);
      expect(SQL).toMatch(new RegExp(`when '${t.typ}'\\s+then '${t.ma.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}'`));
      expect(t.ma).not.toMatch(/aufgabe/i);
    }
  });
  it("aucun titre ni texte de cloche du serveur ne dit « Aufgabe »", () => {
    const titel = [...SQL.matchAll(/notification_upsert\([^;]*?'(?:wichtig|info)'::public\.notification_prioritaet,\s*'([^']+)'/g)].map((m) => m[1]);
    expect(titel.length).toBeGreaterThanOrEqual(4);
    for (const t of titel) expect(t).not.toMatch(/aufgabe/i);
  });
});

describe("T2-k · Für dich groupé sans recalcul", () => {
  it("garde l'ordre du serveur et range par faelligkeit.gruppe", () => {
    const g = fuerDichGruppiert({ offen: [
      { id: "a", faelligkeit: { gruppe: "spaeter" } }, { id: "b", faelligkeit: { gruppe: "dringend" } },
      { id: "c", faelligkeit: { gruppe: "dringend" } }, { id: "d", faelligkeit: null }] });
    expect(g.map((x) => [x.gruppe, x.punkte.map((p) => p.id)])).toEqual([["dringend", ["b", "c"]], ["heute_morgen", []], ["spaeter", ["a"]]]);
    expect(fuerDichGruppiert(null).every((x) => x.punkte.length === 0)).toBe(true);
  });
  it("une id valide pour le check serveur", () => {
    expect(neueAnforderungId(1, () => 0.5)).toMatch(/^[A-Za-z0-9._:-]{1,80}$/);
  });
});
