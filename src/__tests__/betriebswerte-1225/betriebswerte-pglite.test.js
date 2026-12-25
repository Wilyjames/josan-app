// REGLER-100 n° 4 (25.12.2026) — 20261224019400 et son inverse, sur l'arbre ENTIER des migrations (PGlite). DONNÉES INVENTÉES.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { BETRIEBSWERTE } from "../../lib/betriebswerte1225.js";
const N = "20261224019400_betriebswerte_1225", MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const rolle = async (k) => { await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]); await W.exec("set role authenticated"); };
const als = async (k, sql, p) => { await rolle(k); try { return (await q(sql, p))[0].r; } finally { await W.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); } };
const nein = async (k, sql, p) => { await W.exec("savepoint s"); let c = "kein Fehler"; await rolle(k); try { await q(sql, p); } catch (e) { c = e.code; } await W.exec("rollback to savepoint s; reset role"); return c; };
const LESEN = "select public.betriebswerte_lesen() r", SETZEN = "select public.betriebswert_setzen($1, $2, $3) r";
const cfg = async (k) => (await q("select value #>> '{}' v from public.app_config where key = $1", [k]))[0]?.v;
beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });
describe(N, () => {
  it("la même liste, les mêmes standards et bornes que l'app ; la pose ne change aucune valeur", async () => {
    const l = await q("select schluessel key, standard::float standard, von::float min, bis::float max from public.betriebswerte_liste()"), nach = (a) => [...a].sort((x, y) => (x.key < y.key ? -1 : 1));
    expect(nach(l)).toEqual(nach(BETRIEBSWERTE.map((x) => ({ ...x }))));
    await W.exec("begin"); const vor = await q("select key, value from public.app_config order by key"); await W.exec(MIG); expect(await q("select key, value from public.app_config order by key")).toEqual(vor); await W.exec("rollback");
  });
  it("régler, garder une trace avec la personne, rendre ; la valeur est là où le serveur la lit", async () => {
    await W.exec("begin");
    expect((await als("chefin", LESEN)).darf_regeln).toBe(true);
    expect(await als("chefin", SETZEN, ["erinnerung_stufen_intervall_h", 6, 12])).toEqual({ schluessel: "erinnerung_stufen_intervall_h", wert: 6, vorher: 12 }); expect(await cfg("erinnerung_stufen_intervall_h")).toBe("6");
    await als("chefin", SETZEN, ["erinnerung_stufen_intervall_h", 6, 6]); await als("chefin", SETZEN, ["erinnerung_stufen_intervall_h", 12, 6]);
    expect(await q("select vorher::float v, nachher::float n, von from public.betriebswerte_verlauf order by id")).toEqual([{ v: 12, n: 6, von: KONTEN.chefin.sub }, { v: 6, n: 12, von: KONTEN.chefin.sub }]);
    await W.exec("rollback");
  });
  it("refus : hors liste (paie, loi, argent, clés de l'app), hors bornes, virgule, valeur dépassée, ordre des rappels", async () => {
    await W.exec("begin");
    for (const k of ["pausenregeln", "arbzg", "zuschlaege", "marge_ziel", "read_from", null]) expect([k, await nein("chefin", SETZEN, [k, 24, null])]).toEqual([k, "22023"]);
    for (const w of [0, 169, 1.5, null]) expect([w, await nein("chefin", SETZEN, ["deadline_bestaetigung_h", w, null])]).toEqual([w, "22023"]);
    expect(await nein("chefin", SETZEN, ["deadline_bestaetigung_h", 30, 99])).toBe("PT409");
    expect(await nein("chefin", SETZEN, ["vorabfahrt_alarm_h", 48, null])).toBe("22023"); expect((await als("chefin", SETZEN, ["vorabfahrt_alarm_h", 36, 24])).wert).toBe(36);
    await W.exec("rollback");
  });
  it("les droits : le bureau lit, seul planspiel.einstellen règle ; la table est fermée ; sans compte, rien", async () => {
    await W.exec("begin");
    for (const k of Object.keys(KONTEN)) {
      const darf = (await q("select public.planspiel_darf_fuer($1, 'planspiel.einstellen') r", [KONTEN[k].sub]))[0].r;
      expect([k, await nein(k, SETZEN, ["deadline_bestaetigung_h", 30, null])]).toEqual([k, darf ? "kein Fehler" : "42501"]);
    }
    expect(await nein("chefin", "select * from public.betriebswerte_verlauf")).toBe("42501"); expect(await nein("chefin", "select public.betriebswert_jetzt('arbzg')")).toBe("42501");
    await W.exec("rollback");
  });
  it("inverse : portes fermées, valeurs gardées ; reposée deux fois, tout revient", async () => {
    await W.exec("begin"); await als("chefin", SETZEN, ["deadline_bestaetigung_h", 30, null]); await W.exec(INV); await W.exec(INV); expect(await nein("chefin", LESEN)).toBe("42883"); expect(await cfg("deadline_bestaetigung_h")).toBe("30");
    await W.exec(MIG); await W.exec(MIG); expect((await als("chefin", LESEN)).werte.find((w) => w.schluessel === "deadline_bestaetigung_h").wert).toBe(30); await W.exec("rollback");
  });
});
