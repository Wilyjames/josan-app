// ============================================================
//  M2.s-paie · S-PAIE-03 (11.11.2026) — BANC .ROUGE (faute chez un autre
//  propriétaire : la machinerie générale d'app_state → M2.s-index).
//
//  Écrire UNE demande changée dans state:antraege (6 000 demandes ≈ 1 Mo),
//  session Dispo, par la vraie porte : deux déclencheurs généraux portent
//  l'essentiel du coût — trg_19_app_state_listen_wache et
//  trg_17_app_state_feldprojektion. Mesuré (PGlite) : 97 ms avec tous les
//  déclencheurs, 22 ms sans aucun ; −43 ms sans trg_19, −31 ms sans trg_17.
//  C'est la FORME qui est prouvée (un travail proportionnel à la liste entière
//  pour une ligne changée), pas les millisecondes du staging.
//
//  Ne joue que sur demande : S_PAIE_ROUGE=1.
//  ATTENDU APRÈS CORRECTION : les deux déclencheurs ensemble coûtent moins du
//  quart de l'écriture.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";

const AN = process.env.S_PAIE_ROUGE === "1";
const N_MA = 300, N = 6000;
const WAECHTER = ["trg_19_app_state_listen_wache", "trg_17_app_state_feldprojektion"];
let db;

describe.skipIf(!AN)("S-PAIE-03 .rouge — state:antraege : une ligne changée, toute la liste rejugée", () => {
  beforeAll(async () => {
    db = await basisAufbauen();
    const mas = Array.from({ length: N_MA }, (_, i) => ({ id: `ma-${i}`, name: `Vor${i} Nach${i}` }));
    await db.exec("set session_replication_role = replica");
    await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ mitarbeiter: mas })]);
    await db.exec("set session_replication_role = origin");
  }, 240000);
  afterAll(async () => { if (db) await db.close(); });

  it("les deux gardiens généraux coûtent moins du quart de l'écriture", async () => {
    const liste = Array.from({ length: N }, (_, i) => ({ id: `a${i}`, maId: `ma-${i % N_MA}`, name: `Vor${i % N_MA} Nach${i % N_MA}`, typ: ["urlaub", "krank", "vorschuss", "frei"][i % 4], von: "2026-09-01", bis: "2026-09-03", status: "eingereicht", betrag: 100, ts: 1760000000000 + i }));
    const zeit = async (aus) => {
      let best = Infinity;
      for (let i = 0; i < 4; i++) {
        await db.exec("set session_replication_role = replica");
        await db.query("insert into public.app_state (key, value, version) values ('state:antraege', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(liste)]);
        await db.exec("set session_replication_role = origin");
        const neu = liste.map((e, j) => (j === 5 ? { ...e, status: "genehmigt" } : e));
        await db.exec("begin");
        for (const t of aus) await db.exec(`alter table public.app_state disable trigger "${t}"`);
        const t0 = performance.now();
        const n = await als(db, "master", async () => (await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:antraege' returning version", [JSON.stringify(neu)])).rows.length);
        const ms = performance.now() - t0;
        await db.exec("rollback");
        expect(n).toBe(1);
        if (i > 0) best = Math.min(best, ms);   // le premier tour chauffe les caches
      }
      return best;
    };
    const alle = await zeit([]);
    const ohne = await zeit(WAECHTER);
    console.log(`S-PAIE-03 ms (PGlite) : tous ${alle.toFixed(0)} · sans les deux gardiens ${ohne.toFixed(0)}`);
    // ROUGE aujourd'hui : les deux gardiens ≈ 70 % de l'écriture
    expect(alle - ohne).toBeLessThan(alle / 4);
  }, 300000);
});
