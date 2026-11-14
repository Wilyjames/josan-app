// ============================================================
//  M2.t-serveur · b1-kosten-perf ⑥ (12.11.2026) — L'INDEX DES CELLULES DE PLAN NE CHANGE AUCUN OCTET.
//  Migration 20261113432580 (ex 20261112431160), interrupteur read_from["ma_wochen_index"]="an" (AUS par défaut) : app_state_ma_wochen_kurz lit les cellules d'une semaine
//  dans app_state_ma_zellen quand sa version = celle de la ligne ; sinon le chemin du 08.11 (20261108251000).
//  Ce banc compare, sur un monde varié (dans / hors de la fenêtre, maId absente, maId avec espaces, nom en
//  2e colonne, nom avec double espace ou tabulation, Blocks sans tableau, semaine illisible, Sakra) :
//    la sortie d'aujourd'hui (définition de 20261108251000 rejouée dans une transaction annulée)
//    = la sortie avec l'index, pour app_state_eigen_viele_lesen (3 comptes) et wochen_kurz (ids / noms piégés) ;
//  puis après une écriture du plan (déclencheur), une suppression, et un index périmé (repli).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, U, STAMMDATEN } from "../w4/_ma-schreiben.js";

const z2 = (n) => String(n).padStart(2, "0");
const montag = (w) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + 7 * w); return d; };
const tagVon = (mon) => { const e = new Date(mon); e.setDate(e.getDate() + 6);
  return `${z2(mon.getDate())}.${z2(mon.getMonth() + 1)}-${z2(e.getDate())}.${z2(e.getMonth() + 1)}.${String(e.getFullYear()).slice(2)}`; };
const KEYS = ["state:ist", "state:conf", "state:conf2", "state:verf", "state:wa", "state:qualis", "state:durchfuehrung"];
const ALT = (() => {
  const s = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261108251000_perf_b1_eigen_viele_namensschluessel.sql"), "utf8");
  return s.slice(s.indexOf("create or replace function public.app_state_ma_wochen_kurz("), s.indexOf("revoke all on function public.app_state_ma_wochen_kurz"));
})();
let db, tags = [];
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const viele = (wer) => als(wer, async () => JSON.stringify((await q("select public.app_state_eigen_viele_lesen($1::text[]) j", [KEYS]))[0].j));
const kurz = async (id, name) => JSON.stringify((await q("select public.app_state_ma_wochen_kurz('', $1::text[], $2, $3) j", [tags, id, name]))[0].j);
const FAELLE = [["bert-b", "bert brandt"], ["anna-a", "anna arndt"], [null, "anna arndt"], ["anna-a", null], ["x\"y", "bert brandt"], ["bert-b", "jörg müller"], ["p-3", "person 03"]];
/** La sortie d'AUJOURD'HUI : la définition du 08.11 rejouée, mesurée, puis annulée. */
async function heute(fn) {
  await db.exec("begin");
  try { await db.exec(ALT); return await fn(); } finally { await db.exec("rollback"); }
}
async function messen() {
  const r = {};
  for (const w of ["anna", "bert", "dispo"]) r[`viele:${w}`] = await viele(w);
  for (const [id, n] of FAELLE) r[`kurz:${id}|${n}`] = await kurz(id, n);
  return r;
}

const schalter = (an) => q(an
  ? "insert into public.app_config (key, value) values ('read_from', '{\"ma_wochen_index\":\"an\"}') on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value"
  : "update public.app_config set value = value - 'ma_wochen_index' where key = 'read_from'");
const zaehlen = async () => (await q("select (select count(*) from public.app_state_ma_zellen_stand)::int s, (select count(*) from public.app_state_ma_zellen)::int z").catch(() => [{ s: -1, z: -1 }]))[0];
const M = {};

beforeAll(async () => {
  db = await baseAufbauen();
  await setzen(db, "app:stammdaten", STAMMDATEN);
  M.ausLeer = await zaehlen();   // AUS (défaut) : rien d'indexé
  await setzen(db, "plan:week:01.01-07.01.20", { tag: "01.01-07.01.20", blocks: [] });
  M.ausNachSchreiben = await zaehlen();   // AUS : le déclencheur n'écrit rien
  await q("delete from public.app_state where key = 'plan:week:01.01-07.01.20'");
  await schalter(true);
  const zelle = (fn, name, id) => [fn, name, "", "", id];
  const ist = {}, conf2 = {}, durch = {};
  for (let w = -16; w < 5; w += 1) {
    const mon = montag(w); const tag = tagVon(mon); tags.push(tag);
    const leute = (b, pi, d) => {
      const k = (b + pi + d + w + 40) % 8;
      return [zelle(pi === 0 ? "SAKRA" : "100", "Bert Brandt", "bert-b"), zelle("100", "Anna  Arndt", ""), zelle("SAKRA", "anna\tarndt", ""),
        zelle("100", "BERT BRANDT", " bert-b "), ["100", "Alias", "Bert Brandt", "", "", "bert-b", "SAKRA"], zelle("100", `Person ${z2(k)}`, `p-${k}`),
        zelle("100", "Jörg Müller", ""), zelle("100", "", "")][k];
    };
    const blocks = Array.from({ length: 6 }, (_, b) => (b === 5 ? { a: "B5", p: "kein-array" } : { a: `B${b}`, t: Array(7).fill(`B${b}`),
      p: Array.from({ length: 4 }, (_, pi) => Array.from({ length: 7 }, (_, d) => (d < 5 ? leute(b, pi, d) : ["", "", "", "", ""]))) }));
    if (w === -2) await setzen(db, `plan:week:${tag}`, { tag, blocks: "pas un tableau" });
    else await setzen(db, `plan:week:${tag}`, { tag, monday: `${mon.toISOString().slice(0, 10)}T00:00:00.000Z`, blocks });
    for (let b = 0; b < 5; b += 1) for (let d = 0; d < 5; d += 1) ist[`${tag}_${b}_${d}_${(b + d) % 4}`] = { von: "07:00", bis: "15:30", st: "ok", ...(b % 2 ? { maId: "bert-b" } : {}) };
    for (const n of ["bert brandt", "anna arndt", "person 03", "jörg müller"]) {
      conf2[`${tag}_${n}`] = { ts: 1, schichten: { "b0:t1:p0": { st: "ok" }, "b2:t3:p1": { st: "ok" } } };
      durch[`${tag}_${n}`] = { ts: 1, schichten: { "b1:t2:p2": { st: "durchgefuehrt" } } };
    }
  }
  await q("update public.app_state set value = '{kaputt' where key = $1", [`plan:week:${tags[3]}`]);
  await setzen(db, "state:ist", ist); await setzen(db, "state:conf2", conf2); await setzen(db, "state:durchfuehrung", durch);
  await setzen(db, "plan:index", tags);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("b1 ⑥ · index des cellules de plan", () => {
  it("l'index existe et couvre chaque semaine de plan à sa version", async () => {
    const n = await q(`select (select count(*) from public.app_state a where position('plan:week:' in a.key) > 0)::int alle,
        (select count(*) from public.app_state a join public.app_state_ma_zellen_stand s on s.key = a.key and s.version = a.version
          where position('plan:week:' in a.key) > 0)::int indexiert`).catch(() => [{ alle: -1, indexiert: -2 }]);
    expect(n[0].indexiert).toBe(n[0].alle);
    expect(n[0].alle).toBe(tags.length);
  });
  it("sortie identique à celle d'aujourd'hui, octet pour octet (3 comptes, 7 cas de wochen_kurz)", async () => {
    const neu = await messen();
    const alt = await heute(messen);
    expect(Object.keys(neu).length).toBe(3 + FAELLE.length);
    for (const k of Object.keys(alt)) expect(neu[k], k).toBe(alt[k]);
    expect(JSON.parse(neu["viele:bert"])["state:ist"]).toBeTruthy();
    const k = Object.values(JSON.parse(neu["kurz:bert-b|bert brandt"]));
    expect(k.filter((w) => Object.keys(w.e).length > 0).length, "semaines avec SES cellules").toBeGreaterThan(10);
    expect(k.filter((w) => Object.keys(w.s).length > 0 && Object.keys(w.t).length > 0).length, "Sakra + collègues").toBeGreaterThan(5);
  });
  it("après une écriture du plan (déclencheur) : index à la nouvelle version, sortie identique", async () => {
    const k = `plan:week:${tags[17]}`;
    const v = JSON.parse((await q("select value from public.app_state where key = $1", [k]))[0].value);
    v.blocks[0].p[1][2] = ["SAKRA", "Bert Brandt", "", "", "bert-b"];
    v.blocks[1].p[0][0] = ["100", "Anna Arndt", "", "", "anna-a"];
    await setzen(db, k, v);
    const st = await q("select (select version from public.app_state where key = $1) a, (select version from public.app_state_ma_zellen_stand where key = $1) s", [k]);
    expect(st[0].s).toBe(st[0].a);
    const neu = await messen();
    expect(neu).toEqual(await heute(messen));
  });
  it("index périmé (autre version) ou semaine supprimée : repli sur le chemin d'avant, sortie identique", async () => {
    await q("update public.app_state_ma_zellen_stand set version = version - 1 where key = $1", [`plan:week:${tags[15]}`]);
    await q("delete from public.app_state where key = $1", [`plan:week:${tags[14]}`]);
    expect((await q("select count(*)::int n from public.app_state_ma_zellen_stand where key = $1", [`plan:week:${tags[14]}`]))[0].n).toBe(0);
    expect((await q("select count(*)::int n from public.app_state_ma_zellen where key = $1", [`plan:week:${tags[14]}`]))[0].n).toBe(0);
    const neu = await messen();
    expect(neu).toEqual(await heute(messen));
  });
  it("les deux tables neuves : RLS active sans policy — un compte connecté n'y lit rien et n'y écrit rien", async () => {
    const rls = await q(`select c.relname t, c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.tablename = c.relname) pol
      from pg_class c where c.relnamespace = 'public'::regnamespace and c.relname in ('app_state_ma_zellen', 'app_state_ma_zellen_stand') order by 1`);
    expect(rls).toEqual([{ t: "app_state_ma_zellen", rls: true, pol: 0 }, { t: "app_state_ma_zellen_stand", rls: true, pol: 0 }]);
    for (const t of ["app_state_ma_zellen", "app_state_ma_zellen_stand"]) {
      const n = await als("bert", async () => (await q(`select count(*)::int n from public.${t}`).catch(() => [{ n: 0 }]))[0].n);
      expect(n, `${t} lu`).toBe(0);
      const w = await als("bert", async () => q(t.endsWith("_stand") ? `insert into public.${t} (key, version) values ('plan:week:x', 1)` : `insert into public.${t} (key) values ('plan:week:x')`).then(() => "ok", (e) => e.code));
      expect(w, `${t} écrit`).toBe("42501");
    }
  });
  it("AUS (défaut) : le déclencheur n'écrit rien", () => {
    expect(M.ausLeer).toEqual({ s: 0, z: 0 });
    expect(M.ausNachSchreiben).toEqual({ s: 0, z: 0 });
  });
  it("AUS de nouveau après EIN : chemin d'avant, sortie identique, l'écriture n'indexe plus", async () => {
    await schalter(false);
    const k = `plan:week:${tags[18]}`;
    const vor = (await q("select version from public.app_state_ma_zellen_stand where key = $1", [k]))[0]?.version;
    const v = JSON.parse((await q("select value from public.app_state where key = $1", [k]))[0].value);
    v.blocks[2].p[0][1] = ["100", "Bert Brandt", "", "", "bert-b"];
    await setzen(db, k, v);
    expect((await q("select version from public.app_state_ma_zellen_stand where key = $1", [k]))[0]?.version).toBe(vor);
    expect(await messen()).toEqual(await heute(messen));
    await schalter(true);
  });
  it("les écritures du plan passent EIN comme AUS : plan_woche_schreiben (tables) et la copie REST de plan:week:* (déclencheur)", async () => {
    const tag = tags[19]; const k = `plan:week:${tag}`;
    const woche = JSON.parse((await q("select value from public.app_state where key = $1", [k]))[0].value);
    let gelesen = null;
    const schreiben = async (an, zelle) => {
      await schalter(an);
      woche.blocks[0].p[3][4] = zelle;
      const rpc = await als("dispo", () => q("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) r", [tag, JSON.stringify(woche), gelesen && JSON.stringify(gelesen)])).then((x) => x[0].r, (e) => ({ fehler: e.code || e.message }));
      if (rpc?.gelesen) gelesen = rpc.gelesen;   // la lecture rendue par l'écriture précédente (CAS)
      // la copie KV du client (kvKopie) : une écriture REST de la ligne, par le compte Dispo, RLS active
      const rest = await als("dispo", () => q("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1 returning version", [k, JSON.stringify(woche)]))
        .then((x) => (x.length === 1 ? "ok" : `lignes ${x.length}`), (e) => e.code || e.message);
      const row = (await q("select value, version from public.app_state where key = $1", [k]))[0];
      const st = (await q("select version from public.app_state_ma_zellen_stand where key = $1", [k]))[0]?.version ?? null;
      return { rpcOk: rpc?.ok === true, rest, wert: JSON.parse(row.value).blocks[0].p[3][4], version: row.version, st };
    };
    const aus = await schreiben(false, ["100", "Person 07", "", "", "p-7"]);
    const ein = await schreiben(true, ["SAKRA", "Bert Brandt", "", "", "bert-b"]);
    expect({ rpc: aus.rpcOk, rest: aus.rest }, "AUS").toEqual({ rpc: true, rest: "ok" });
    expect({ rpc: ein.rpcOk, rest: ein.rest }, "EIN").toEqual({ rpc: true, rest: "ok" });
    expect(aus.wert).toEqual(["100", "Person 07", "", "", "p-7"]);
    expect(ein.wert).toEqual(["SAKRA", "Bert Brandt", "", "", "bert-b"]);
    expect(aus.st).not.toBe(aus.version);   // AUS : pas d'index à cette version
    expect(ein.st).toBe(ein.version);       // EIN : index à la nouvelle version
    expect(await messen()).toEqual(await heute(messen));
  });
  it("un échec de l'index ne fait JAMAIS tomber une écriture du plan (index retiré, chemin d'avant)", async () => {
    const k = `plan:week:${tags[20]}`;
    await db.exec("begin");
    try {
      await db.exec("alter function public.app_state_ma_woche_zellen(jsonb) rename to app_state_ma_woche_zellen_weg");
      const v = JSON.parse((await q("select value from public.app_state where key = $1", [k]))[0].value);
      v.blocks[0].p[0][0] = ["100", "Anna Arndt", "", "", "anna-a"];
      await q("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(v)]);
      const row = (await q("select value from public.app_state where key = $1", [k]))[0];
      expect(JSON.parse(row.value).blocks[0].p[0][0]).toEqual(["100", "Anna Arndt", "", "", "anna-a"]);
      expect((await q("select count(*)::int n from public.app_state_ma_zellen_stand where key = $1", [k]))[0].n).toBe(0);
    } finally { await db.exec("rollback"); }
  });
});
