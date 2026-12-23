// C2-EINSTELLEN W9 (23.12.2026) — 20261223150300 et son inverse sur l'arbre ENTIER des migrations (PGlite). DONNÉES INVENTÉES.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { PROFIL_REGELKREISE } from "../../modules/zwillingRegler/etape4/profilRegelkreis.js";
import { STARTWERTE } from "../../modules/zwillingRegler/stundenKette.js";
import { profilSollKarte, istStandard } from "../../modules/zwillingRegler/eineSeite/sollZieleRein.js";

const NAME = "20261223150300_ziele_standard_1223";
const MIG = fs.readFileSync(`supabase/migrations/${NAME}.sql`, "utf8");
const INV = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, "utf8");
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
  await W.exec("set role authenticated");
  try { return (await q(sql, p))[0].r; } finally { await W.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); }
};
const profile = () => q("select profil, ziel, wert, aktiv, geaendert_von is null standard from public.zwilling_profilziel_soll order by profil");
const gesamt = async () => (await q("select wert::float wert, einheit, aktiv, geaendert_von is null standard from public.zwilling_soll where ziel = 'gesamt'"))[0];
const journal = async () => (await q("select (select count(*)::int from public.zwilling_soll_verlauf) a, (select count(*)::int from public.zwilling_regler_verlauf) b"))[0];
const corps = async () => (await q("select md5(prosrc) m from pg_proc where oid = 'public.zwilling_profilziel_soll_lesen()'::regprocedure"))[0].m;
let hier;
beforeAll(async () => {
  W = await weltAufbauen();
  await W.exec(INV);   // l'arbre porte déjà la migration : le corps d'hier
  hier = await corps();
  await W.exec("delete from public.zwilling_soll; delete from public.zwilling_profilziel_soll; delete from public.zwilling_soll_verlauf; delete from public.zwilling_regler_verlauf");
  await q(`insert into public.app_config (key, value) values ('read_from', '{"zwilling:regler_1213":"an","zwilling:stundenkette_1213":"an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("20261223150300", () => {
  it("base vide : 95 % et un objectif mesurable pour chacun des 15 profils, au catalogue de l'app ; deux fois = une fois", async () => {
    await W.exec("begin"); await W.exec(MIG); await W.exec(MIG);
    expect(await gesamt()).toEqual({ wert: STARTWERTE[7], einheit: "anteil", aktiv: true, standard: true });
    const p = await profile();
    expect(p.map((x) => x.profil)).toEqual(Object.keys(PROFIL_REGELKREISE).sort());
    for (const x of p) {
      const ziele = PROFIL_REGELKREISE[x.profil].ziele;
      expect(x.ziel).toBe((ziele.find((z) => z.regeln.length) || ziele[0]).id); expect(x).toMatchObject({ wert: 0, aktiv: true, standard: true });
    }
    expect(await journal()).toEqual({ a: 1, b: 15 });
    await W.exec("rollback");
  });
  it("une valeur d'une personne, ou sa remise à zéro, n'est jamais touchée", async () => {
    await W.exec("begin");
    await als("chefin", "select public.zwilling_profilziel_soll_setzen('lnb', 'ln_3t', 4) r");
    await als("chefin", "select public.zwilling_profilziel_soll_setzen('qm', 'nk_5t', 2) r");
    await als("chefin", "select public.zwilling_profilziel_soll_setzen('qm', 'nk_5t', null) r");
    await q("insert into public.zwilling_soll (ziel, wert, einheit, art, geaendert_von) values ('gesamt', 0.8, 'anteil', 'ersetzt', $1)", [KONTEN.chefin.sub]);
    await W.exec(MIG);
    expect(await gesamt()).toMatchObject({ wert: 0.8, standard: false });
    const p = Object.fromEntries((await profile()).map((x) => [x.profil, x]));
    expect(p.lnb).toMatchObject({ wert: 4, aktiv: true, standard: false }); expect(p.qm).toMatchObject({ aktiv: false, standard: false }); expect(p.material.standard).toBe(true);
    await W.exec(INV); expect((await gesamt()).aktiv).toBe(true);
    await W.exec("rollback");
  });
  it("l'app lit « Standardwert » ; après le geste d'une personne, plus", async () => {
    await W.exec("begin"); await W.exec(MIG);
    const lies = async () => profilSollKarte(await als("chefin", "select public.zwilling_profilziel_soll_lesen() r"));
    expect(istStandard((await lies()).get("lnb:ln_3t"))).toBe(true);
    const soll = await als("chefin", "select public.zwilling_soll_lesen() r");
    expect(istStandard(soll.soll.find((s) => s.ziel === "gesamt"))).toBe(true);
    await als("chefin", "select public.zwilling_profilziel_soll_setzen('lnb', 'ln_3t', 1) r");
    expect((await lies()).get("lnb:ln_3t")).toMatchObject({ wert: 1 }); expect(istStandard((await lies()).get("lnb:ln_3t"))).toBe(false);
    await W.exec("rollback");
  });
  it("l'inverse : inactif, rien d'effacé, corps d'hier ; la migration revient ensuite", async () => {
    await W.exec("begin"); await W.exec(MIG); await W.exec(INV); await W.exec(INV);
    expect(await gesamt()).toMatchObject({ aktiv: false }); expect((await profile()).filter((x) => x.aktiv)).toEqual([]); expect((await profile()).length).toBe(15);
    expect(await corps()).toBe(hier);
    await W.exec(MIG); expect((await gesamt()).aktiv).toBe(true); expect((await profile()).every((x) => x.aktiv)).toBe(true);
    await W.exec("rollback");
  });
});
