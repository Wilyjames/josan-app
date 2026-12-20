// ============================================================
//  C8 K6 (REPRISE, 17.12.2026) — signaux ↔ catalogue, dans les deux sens (scripts/signale-1216/abdeckung-pruefen.mjs).
//   ① chaque signal (client) et chaque ligne du plan serveur (20261216300000) mène à un pas existant du catalogue posé ;
//   ② chaque Ablauf déclenchable est cité par un signal ou classé avec sa raison ; les trous réels sont nommés ;
//   ③ le rapport généré est à jour.
// ============================================================
import fs from "node:fs"; import { signalePlanNachDeltas } from "../../../../scripts/adapt-jumeau-1216/deltas-1218.mjs";
import { execFileSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { pruefen } from "../../../../scripts/signale-1216/abdeckung-pruefen.mjs";
import { zeilen } from "../../../../scripts/adapt-jumeau-1216/katalog-sql.mjs";
import { motorId } from "../../../lib/zwilling/motorId1217.js";

const KLASSEN = JSON.parse(fs.readFileSync("scripts/signale-1216/abdeckung-1217.json", "utf8"));

describe("K6 : signaux ↔ catalogue", () => {
  it("① chaque signal mène à un pas existant (ou dit pourquoi) ; ② chaque Ablauf déclenchable est cité ou classé", () => {
    const r = pruefen();
    expect(r.fehler).toEqual([]);
    expect(r.signale.filter((s) => s.stand === "fehlt")).toEqual([]);
    expect(r.offen.length).toBe(Object.keys(KLASSEN.ablaeufe).length);
  });
  it("① le plan du serveur (300000, base neuve) : chaque renvoi est un pas du catalogue (ids moteur, comme 200800)", () => {
    const sql = signalePlanNachDeltas(fs.readFileSync("supabase/migrations/20261216300000_signale_v2.sql", "utf8"));   // ROUGES 1218 : 300000 posée + les deltas (deltas-1218.mjs)
    const s = new Set(zeilen().map((r) => `${r.ablauf_id}#${r.nr}`));
    const refs = [...sql.matchAll(/^\s*\('[a-z0-9_-]+', '[a-z0-9_-]+', array\[[^\]]*\]::text\[\], '[a-z]+', '([^']+)'/gm)].map((m) => m[1]).filter((x) => x !== "*");
    expect(refs.length).toBeGreaterThan(90);
    const mS = (x) => { const [a, n] = x.split("#"); return `${motorId(a)}#${n}`; };
    expect(refs.filter((x) => !s.has(mS(x)))).toEqual([]);
  });
  it("② les trous réels sont nommés (décision : il faut un émetteur dans le code)", () => {
    const l = Object.entries(KLASSEN.ablaeufe).filter(([, [k]]) => k === "luecke").map(([id]) => id).sort();
    expect(l).toEqual([]);   // C8 K7 : d4 cité par le signal assistent_relais (la cloche existait) ; d1 « gesperrt » (décision de la coordination)
    expect(KLASSEN.ablaeufe.d1_app_arbzg_ausnahme[0]).toBe("gesperrt");
  });
  it("③ le rapport généré est à jour", () => {
    expect(execFileSync("node", ["scripts/signale-1216/abdeckung-pruefen.mjs", "--check"]).toString()).toContain("aucun écart");
  });
});
