// ============================================================
//  SEPTEMBRE VIDÉ (06.11.2026) — woche-leeren.mjs JOUÉ ENTIER SUR PGlite AVEC
//  TOUTES LES MIGRATIONS. Ce que le coordinateur exige au minimum :
//   · les jours hors --tage restent intacts (et aucun Kasten ne change de rang) ;
//   · les clés dépendantes (ist, conf2, ln, warueck…) ne sont pas touchées ;
//   · le retour (woche-ersetzen --wiederherstellen) remet tout à l'identique ;
//   · tables et KV restent cohérents ;
//  plus : le verrou, le plan qui n'écrit rien, la semaine absente jamais
//  créée, l'essai à blanc qui arrête tout, --pruefen qui voit un écart.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { packWeek, unpackWeek } from "../lib/woche.js";
import { planTabellenSchreiben } from "../../scripts/dispo/plan-tabellen.mjs";
import { main, LEEREN_FREIGEGEBEN } from "../../scripts/dispo/woche-leeren.mjs";
import { main as ersetzenMain } from "../../scripts/dispo/woche-ersetzen.mjs";

const MASTER = "00000000-0000-4000-8000-00000000c801";
const A = "31.08-06.09.26", B = "07.09-13.09.26";
let db, dir;
const sql = async (_w, q) => (await db.query(q)).rows;
const roh = async (q, p) => (await db.query(q, p)).rows;
let spN = 0, inTransaktion = false;
const sqlSp = async (w, q) => {
  if (!inTransaktion) return sql(w, q);
  const sp = `wl_sp_${++spN}`;
  await db.exec(`savepoint ${sp}`);
  try { const r = await sql(w, q); await db.exec(`release savepoint ${sp}`); return r; }
  catch (e) { await db.exec(`rollback to savepoint ${sp}`); await db.exec(`release savepoint ${sp}`); throw e; }
};

const leer = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
const zelle = (n) => ({ funktion: n ? "HIBA" : "", gemeldet: n || "", abgerechnet: n || "", auto: "" });
/** Un Kasten actif les jours `tage`, une personne. */
const kasten = (titel, tage, n, sidP) => ({ addr: "", rechnr: "", titles: [titel, "", "", "", "", "", ""],
  days: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { ...leer(), uhrzeit: "07:00-15:00", kunde: `Kunde ${titel}`, sid: `${sidP}-${d}` } : leer())),
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => zelle(tage.includes(d) ? n : "")) }],
  mat: [{ name: "Kehrmaschine", tag: "0" }, { name: "Schild", tag: "6" }, { name: "Bauzaun", tag: "" }] });
const WA = packWeek({ tag: A, monday: "2026-08-31", blocks: [kasten("Probe Nord", [0, 6], "Zora Erfunden", "n"), kasten("Probe Sued", [1, 2], "Yann Probe", "s"), kasten("Nur Montag", [0], "Yann Probe", "m")] });
const WB = packWeek({ tag: B, monday: "2026-09-07", blocks: [kasten("Probe West", [0, 1, 2, 3, 4], "Zora Erfunden", "w"), kasten("Probe Ost", [5, 6], "Yann Probe", "o")] });
const START = {
  "plan:index": ["24.08-30.08.26", A, B],
  [`plan:week:${A}`]: WA,
  [`plan:week:${B}`]: WB,
  "state:ist": { [`${A}_0_0_0`]: { von: "07:00", bis: "15:00" }, [`${A}_1_1_0`]: { von: "07:00", bis: "16:00" }, [`${B}_0_0_0`]: { von: "06:00", bis: "14:00" } },
  "state:conf2": { [`${A}_Zora Erfunden`]: { ok: true, ref: "b0:t6:p0" } },
  "state:warueck": { [`${B}_1_5`]: { zurueck: true } },
  "state:ln": { [`${A}|1|1`]: { nr: "LN-1" } },
  "state:eventlog": [],
};

async function jouer(fn, argv, opts) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  const exit = vi.spyOn(process, "exit").mockImplementation((c) => { throw Object.assign(new Error("exit"), { code: c }); });
  let code;
  try { code = await fn(argv, opts); } catch (e) { if (e && e.message === "exit") code = e.code; else throw e; }
  finally { log.mockRestore(); err.mockRestore(); exit.mockRestore(); }
  return { code, out, text: out.join("\n") };
}
const leeren = (argv, opts = OPTS) => jouer(main, argv, opts);
const ersetzen = (argv, opts = OPTS) => jouer(ersetzenMain, argv, opts);
async function inTx(fn) { await db.exec("begin"); inTransaktion = true; try { return await fn(); } finally { inTransaktion = false; await db.exec("rollback"); } }
const wert = async (k) => { const r = (await roh("select value from public.app_state where key = $1", [k]))[0]; return r ? JSON.parse(r.value) : null; };
const stand = async () => roh("select key, version, value from public.app_state where key not like 'backup:%' and key not in ('state:eventlog', 'state:eventlog_stand') order by key");
const tabellen = async (tag) => roh(`select b.block_index, to_jsonb(b) - 'id' - 'woche_id' - 'created_at' - 'updated_at' as b
  from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 order by b.block_index`, [tag]);
const photoTs = (text) => { const m = /Photo backup:woche-ersetzen:(\S+) écrite/.exec(text); return m ? m[1] : null; };
const OPTS = { sqlTuer: sqlSp, freigabe: true };
const tagVon = (gepackt, bi, d) => { const b = unpackWeek(gepackt).blocks[bi]; return { titel: b.titles[d], tag: b.days[d], pers: b.pers.map((p) => p.perDay[d]) }; };

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "woche-leeren-"));
  process.env.JOSAN_SICHERUNG_DIR = dir;
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'master@leeren.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'master@leeren.test', 'disposition', 'master')", [MASTER]);
  for (const [k, w] of Object.entries(START)) await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(w)]);
  expect((await planTabellenSchreiben(sql, null, A, WA)).ok).toBe(true);
  expect((await planTabellenSchreiben(sql, null, B, WB)).ok).toBe(true);
}, 600000);
afterAll(async () => { await db?.close(); rmSync(dir, { recursive: true, force: true }); });

describe("woche-leeren : vider le plan seulement", { timeout: 600000 }, () => {
  it.skipIf(LEEREN_FREIGEGEBEN)("--anwenden est verrouillé dans le code : refus avant toute requête", async () => {
    const journal = [];
    const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden"], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/LEEREN_FREIGEGEBEN = false/);
    expect(journal).toEqual([]);
  });

  it("--welt est obligatoire ; le plan imprime l'argv, le dimanche vidé, les clés qui restent, et n'écrit rien", async () => {
    expect((await leeren(["--montag=31.08"])).code).toBe(2);
    const vorher = await stand();
    const r = await leeren(["--welt=staging", "--montag=31.08", "--tage=1,2,3,4,5,6"]);
    expect(r.code).toBe(0);
    expect(r.out[0]).toBe("argv : --welt=staging --montag=31.08 --tage=1,2,3,4,5,6");
    expect(r.text).toMatch(/= lundi .*Schichten 2 → 2 .*hors --tage/);
    expect(r.text).toMatch(/× dimanche .*Schichten 1 → 0/);
    expect(r.text).toMatch(/CE QUE PORTE LE DIMANCHE.*\n.*Kasten 0 « Probe Nord » 07:00-15:00 · 1 affectation/);
    expect(r.text).toMatch(/state:ist : 1 entrée\(s\) des jours vidés RESTENT/);
    expect(r.text).toMatch(/Rien n'a été écrit/);
    expect(await stand()).toEqual(vorher);
  });

  it("une semaine absente n'est pas créée : c'est dit", async () => {
    const r = await leeren(["--welt=staging", "--montag=14.09", "--anwenden"]);
    expect(r.code).toBe(0);
    expect(r.text).toMatch(/SEMAINE ABSENTE/);
    expect(await roh("select key from public.app_state where key like 'plan:week:14.09%' or key like 'backup:%'")).toEqual([]);
  });

  it("semaine entière (07.09) : la semaine sans Kasten, KV et tables ; clés dépendantes intactes ; Verlauf ; --pruefen 0 ; retour identique", async () => {
    await inTx(async () => {
      const vorher = await stand(), tabVorher = await tabellen(B);
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden"]);
      expect(r.text).not.toMatch(/ATTENTION|REFUS|ÉCHEC/);
      expect(r.code).toBe(0);
      expect(unpackWeek(await wert(`plan:week:${B}`)).blocks).toEqual([]);
      expect(await tabellen(B)).toEqual([]);
      //  Rien d'autre n'a bougé : versions et valeurs, à part la semaine vidée.
      const nach = await stand();
      expect(nach.filter((x) => x.key !== `plan:week:${B}`)).toEqual(vorher.filter((x) => x.key !== `plan:week:${B}`));
      expect((await wert("state:eventlog")).map((e) => e.aktion)).toEqual(["woche_geleert"]);
      const ts = photoTs(r.text);
      const p = await leeren(["--welt=staging", `--pruefen=${ts}`]);
      expect(p.text).toMatch(/0 écart/);
      expect(p.code).toBe(0);
      const z = await ersetzen(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden"]);
      expect(z.text).not.toMatch(/ATTENTION|REFUS|ÉCHEC/);
      expect(z.code).toBe(0);
      expect((await stand()).map(({ key, value }) => [key, JSON.parse(value)])).toEqual(vorher.map(({ key, value }) => [key, JSON.parse(value)]));
      expect(await tabellen(B)).toEqual(tabVorher);
    });
  });

  it("une partie (31.08, --tage=1..6) : le lundi intact case par case, aucun Kasten ne change de rang, tables = KV, retour identique", async () => {
    await inTx(async () => {
      const vorher = await stand(), tabVorher = await tabellen(A);
      const r = await leeren(["--welt=staging", "--montag=31.08", "--tage=1,2,3,4,5,6", "--anwenden"]);
      expect(r.text).not.toMatch(/ATTENTION|REFUS|ÉCHEC/);
      expect(r.code).toBe(0);
      const neu = await wert(`plan:week:${A}`);
      expect(unpackWeek(neu).blocks).toHaveLength(3);
      for (const bi of [0, 1, 2]) expect(tagVon(neu, bi, 0)).toEqual(tagVon(WA, bi, 0));
      for (const bi of [0, 1, 2]) for (const d of [1, 2, 3, 4, 5, 6]) {
        const x = tagVon(neu, bi, d);
        expect([x.titel, x.tag.uhrzeit, x.tag.kunde, ...x.pers.map((c) => c.gemeldet)].join("")).toBe("");
      }
      //  Le matériel du lundi reste, celui du dimanche part.
      //  Le matériel sans jour reste avec son Kasten (il n'appartient à aucun jour vidé).
      expect(unpackWeek(neu).blocks[0].mat.map((m) => m.name)).toEqual(["Kehrmaschine", "Bauzaun"]);
      expect((await stand()).filter((x) => x.key !== `plan:week:${A}`)).toEqual(vorher.filter((x) => x.key !== `plan:week:${A}`));
      const tab = await tabellen(A);
      expect(tab).toHaveLength(3);
      expect(tab).not.toEqual(tabVorher);
      const ts = photoTs(r.text);
      const p = await leeren(["--welt=staging", `--pruefen=${ts}`]);
      expect(p.text).toMatch(/0 écart/);
      expect(p.code).toBe(0);
      const z = await ersetzen(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden"]);
      expect(z.code).toBe(0);
      expect((await stand()).map(({ key, value }) => [key, JSON.parse(value)])).toEqual(vorher.map(({ key, value }) => [key, JSON.parse(value)]));
      expect(await tabellen(A)).toEqual(tabVorher);
    });
  });

  it("l'essai à blanc refusé par la base : rien n'est écrit, aucune photo", async () => {
    await inTx(async () => {
      await db.exec(`create function pg_temp.wl_nein() returns trigger language plpgsql as $f$ begin
        if new.key like 'plan:week:%' then raise exception using errcode = 'check_violation', message = 'banc : refus inventé'; end if; return new; end $f$`);
      await db.exec("create trigger trg_00_wl_nein before update on public.app_state for each row execute function pg_temp.wl_nein()");
      const vorher = await stand(), tab = await tabellen(B);
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden"]);
      expect(r.code).toBe(2);
      expect(r.text).toMatch(/REFUS : l'essai à blanc est refusé par la base : .*banc : refus inventé/);
      expect(await stand()).toEqual(vorher);
      expect(await tabellen(B)).toEqual(tab);
      expect(await roh("select key from public.app_state where key like 'backup:%'")).toEqual([]);
    });
  });

  it("--pruefen voit un jour hors --tage qui a bougé, et des tables qui ne suivent pas", async () => {
    await inTx(async () => {
      const r = await leeren(["--welt=staging", "--montag=31.08", "--tage=1,2,3,4,5,6", "--anwenden"]);
      expect(r.code).toBe(0);
      const ts = photoTs(r.text);
      const w = unpackWeek(await wert(`plan:week:${A}`));
      w.blocks[0].days[0].kunde = "Kunde Falsch";
      await roh("update public.app_state set value = $1 where key = $2", [JSON.stringify(packWeek(w)), `plan:week:${A}`]);
      expect((await planTabellenSchreiben(sqlSp, null, A, WA)).ok).toBe(true);
      const p = await leeren(["--welt=staging", `--pruefen=${ts}`]);
      expect(p.code).toBe(1);
      expect(p.text).toMatch(/\(KV\) hors --tage : Kasten 0 jour 0 a changé/);
      expect(p.text).toMatch(/\(plan_woche_lesen\)/);
    });
  });

  it("--pruefen voit une seconde écriture de la semaine, même à l'identique (sa version le dit)", async () => {
    await inTx(async () => {
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden"]);
      expect(r.code).toBe(0);
      await roh("update public.app_state set version = version + 1 where key = $1", [`plan:week:${B}`]);
      const p = await leeren(["--welt=staging", `--pruefen=${photoTs(r.text)}`]);
      expect(p.code).toBe(1);
      expect(p.text).toMatch(/plan:week:07\.09-13\.09\.26 : version 3, attendue 2/);
    });
  });
});
