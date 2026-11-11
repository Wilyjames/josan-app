// ============================================================
//  LOT H (11.11.2026) — SENTINELLE DE « RUHE » (src/__tests__/_stille.js).
//  L'attente fixe d'une seconde des bancs à deux appareils est devenue « jusqu'au
//  silence de l'app, au plus une seconde ». Ce qui est gardé ici, par le comportement :
//    ① rien ne bouge : ruhe() rend la main vite (bien avant la seconde) ;
//    ② une minuterie de l'app à échoir dans la seconde : ruhe() ne revient qu'APRÈS qu'elle a sonné
//       et que ce qu'elle a lancé (un appel SQL) est retombé ;
//    ③ un appel SQL en cours : ruhe() ne revient pas avant sa fin ;
//    ④ une chaîne (minuterie → SQL → minuterie → SQL) est attendue jusqu'au bout ;
//    ⑤ une minuterie au-delà de la seconde n'est pas attendue (l'ancienne attente ne l'attendait pas non plus) ;
//    ⑥ jamais plus que la seconde d'avant, même si l'app ne se tait pas ;
//    ⑦ une minuterie annulée n'est plus attendue ;
//    ⑧ RUHE=fest (ou sans le compteur SQL) : l'ancienne seconde, à l'identique.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { ruhe, FENSTER_MS, STILLE_MS } from "../_stille.js";
import { PG_LAUF } from "../_pglite-modell.js";

const db = new PGlite();
afterAll(async () => { await db.close(); });
const chrono = async (fn) => { const t = performance.now(); await fn(); return performance.now() - t; };

describe("LOT H · ruhe() attend le silence de l'app, au plus la seconde d'avant", () => {
  it("① rien ne bouge : retour après le silence exigé, loin de la seconde", async () => {
    await db.query("select 1");
    const ms = await chrono(ruhe);
    expect(ms).toBeGreaterThanOrEqual(STILLE_MS);
    expect(ms).toBeLessThan(FENSTER_MS / 2);
  });

  it("② une minuterie de l'app (400 ms) qui écrit : ruhe() revient après elle ET après son écriture", async () => {
    await db.exec("create table if not exists lot_h_stille (x int)");
    let ecrit = false;
    setTimeout(() => { db.query("insert into lot_h_stille values (1)").then(() => { ecrit = true; }); }, 400);
    const ms = await chrono(ruhe);
    expect(ecrit, "ruhe() est revenue avant l'écriture de fond").toBe(true);
    expect(ms).toBeGreaterThanOrEqual(400);
    expect((await db.query("select count(*)::int n from lot_h_stille")).rows[0].n).toBe(1);
  });

  it("③ un appel SQL en cours (300 ms) : pas de retour avant sa fin", async () => {
    let fini = false;
    db.query("select pg_sleep(0.3)").then(() => { fini = true; });
    expect(PG_LAUF.laufend).toBeGreaterThan(0);
    await ruhe();
    expect(fini).toBe(true);
    expect(PG_LAUF.laufend).toBe(0);
  });

  it("④ une chaîne minuterie → SQL → minuterie → SQL est attendue jusqu'au bout", async () => {
    const pas = [];
    setTimeout(async () => {
      await db.query("select 1"); pas.push("a");
      setTimeout(async () => { await db.query("select 2"); pas.push("b"); setTimeout(() => { pas.push("c"); }, 120); }, 200);
    }, 100);
    await ruhe();
    expect(pas).toEqual(["a", "b", "c"]);
  });

  it("⑤ une minuterie au-delà de la seconde n'est pas attendue", async () => {
    let sonne = false;
    const h = setTimeout(() => { sonne = true; }, 5000);
    const ms = await chrono(ruhe);
    clearTimeout(h);
    expect(sonne).toBe(false);
    expect(ms).toBeLessThan(FENSTER_MS / 2);
  });

  it("⑥ une app qui ne se tait jamais : retour à la seconde, pas plus", async () => {
    let stop = false;
    const tic = () => { if (!stop) setTimeout(tic, 30); };
    tic();
    const ms = await chrono(ruhe);
    stop = true;
    expect(ms).toBeGreaterThanOrEqual(FENSTER_MS - 5);
    expect(ms).toBeLessThan(FENSTER_MS + 400);
  });

  it("⑦ une minuterie annulée n'est plus attendue", async () => {
    await ruhe();
    const h = setTimeout(() => {}, 800);
    clearTimeout(h);
    expect(await chrono(ruhe)).toBeLessThan(FENSTER_MS / 2);
  });

  it("⑧ RUHE=fest : l'ancienne seconde entière, même sans rien à attendre", () => {
    const code = `import { ruhe } from "./src/__tests__/_stille.js"; const t = performance.now(); await ruhe(); console.log(Math.round(performance.now() - t));`;
    const r = spawnSync(process.execPath, ["--input-type=module", "-e", code], { cwd: process.cwd(), encoding: "utf8", env: { ...process.env, RUHE: "fest" } });
    expect(r.status, r.stderr).toBe(0);
    expect(Number(r.stdout.trim())).toBeGreaterThanOrEqual(FENSTER_MS - 5);
  }, 30000);
});
