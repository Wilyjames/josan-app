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
import { join, sep } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { packWeek, unpackWeek } from "../lib/woche.js";
import { planTabellenSchreiben } from "../../scripts/dispo/plan-tabellen.mjs";
import { main, LEEREN_FREIGEGEBEN, sicherungSchreiben, strukturFakten } from "../../scripts/dispo/woche-leeren.mjs";
import { wocheLeeren } from "../lib/dispo/wocheLeeren.js";
import { main as ersetzenMain } from "../../scripts/dispo/woche-ersetzen.mjs";
import { unbesetzteSchichten } from "../modules/durchfuehrung/kontrolle.js";
import { schichtenAusWochen } from "../modules/ln/postfachRadar.js";

const MASTER = "00000000-0000-4000-8000-00000000c801";
const A = "31.08-06.09.26", B = "07.09-13.09.26", C = "21.09-27.09.26";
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
/** Un Kasten actif les jours `tage`, une personne. Une sid sur CHAQUE jour, comme en prod
 *  (packWeek les a figées) ; `nurAktiv` : sid seulement sur les jours actifs (forme ancienne). */
const kasten = (titel, tage, n, sidP, { nurAktiv = false } = {}) => ({ addr: "", rechnr: "", titles: [titel, "", "", "", "", "", ""],
  days: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { ...leer(), uhrzeit: "07:00-15:00", kunde: `Kunde ${titel}`, sid: `${sidP}-${d}` } : { ...leer(), sid: nurAktiv ? "" : `${sidP}-${d}` })),
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => zelle(tage.includes(d) ? n : "")) }],
  mat: [{ name: "Kehrmaschine", tag: "0" }, { name: "Schild", tag: "6" }, { name: "Bauzaun", tag: "" }] });
const WA = packWeek({ tag: A, monday: "2026-08-31", blocks: [kasten("Probe Nord", [0, 6], "Zora Erfunden", "n"), kasten("Probe Sued", [1, 2], "Yann Probe", "s"), kasten("Nur Montag", [0], "Yann Probe", "m")] });
const WB = packWeek({ tag: B, monday: "2026-09-07", blocks: [kasten("Probe West", [0, 1, 2, 3, 4], "Zora Erfunden", "w"), kasten("Probe Ost", [5, 6], "Yann Probe", "o")] });
//  La forme de la prod du 07.09 : des personnes au lundi, AUCUNE Schicht, une sid sur chaque jour.
const WC = (() => { const k = kasten("Probe Sued", [], "", "c"); k.days = k.days.map((D, d) => ({ ...D, sid: `c-${d}` }));
  k.pers[0].perDay[0] = zelle("Yann Probe"); k.mat = []; return packWeek({ tag: C, monday: "2026-09-21", blocks: [k] }); })();
const START = {
  //  « 07.09.25-… » : une étiquette d'une autre année qui commence par « 07.09 » (--montag se lit avec son tiret).
  "plan:index": ["24.08-30.08.26", A, B, "07.09.25-13.09.25", C],
  [`plan:week:${C}`]: WC,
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
//  06.11 (relecture adverse) : les ids RESTENT dans la comparaison — le retour doit retrouver les mêmes lignes.
const tabellen = async (tag) => roh(`select b.block_index, to_jsonb(b) - 'created_at' - 'updated_at' as b
  from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 order by b.block_index`, [tag]);
/** Les ids des lignes de la semaine : Kästen, Schichten, lignes de personnel. */
const ids = async (tag) => ({
  bloecke: (await roh("select b.id from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 order by b.id", [tag])).map((x) => x.id),
  schichten: (await roh("select s.id from public.schichten s join public.plan_wochen w on w.id = s.woche_id where w.tag = $1 order by s.id", [tag])).map((x) => x.id),
  zeilen: (await roh("select z.id from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id join public.plan_wochen w on w.id = s.woche_id where w.tag = $1 order by z.id", [tag])).map((x) => x.id),
});
/** Le nombre de lignes de CHAQUE table de public : une ligne supprimée n'importe où se voit. */
async function zaehlen() {
  const tabs = (await roh("select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by table_name")).map((x) => x.table_name);
  const out = {};
  for (const t of tabs) out[t] = Number((await roh(`select count(*)::int as n from public."${t}"`))[0].n);
  return out;
}
/** Une table n'a perdu aucune ligne (elle peut en gagner : backup, Verlauf, audit). */
const keineWeniger = (vor, nach) => Object.keys(vor).filter((t) => (nach[t] ?? 0) < vor[t]);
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
  expect((await planTabellenSchreiben(sql, null, A, WA, MASTER)).ok).toBe(true);
  expect((await planTabellenSchreiben(sql, null, B, WB, MASTER)).ok).toBe(true);
  expect((await planTabellenSchreiben(sql, null, C, WC, MASTER)).ok).toBe(true);
}, 600000);
afterAll(async () => { await db?.close(); rmSync(dir, { recursive: true, force: true }); });

describe("woche-leeren : vider le plan seulement", { timeout: 600000 }, () => {
  it.skipIf(LEEREN_FREIGEGEBEN)("--anwenden est verrouillé dans le code : refus avant toute requête", async () => {
    const journal = [];
    const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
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
    const r = await leeren(["--welt=staging", "--montag=14.09", "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code).toBe(0);
    expect(r.text).toMatch(/SEMAINE ABSENTE/);
    expect(await roh("select key from public.app_state where key like 'plan:week:14.09%' or key like 'backup:%'")).toEqual([]);
  });

  it("semaine entière (07.09) : chaque Kasten reste, vidé SUR PLACE ; aucune ligne supprimée dans aucune table ; mêmes ids ; aucune Baustelle ; Verlauf ; --pruefen 0 ; retour aux mêmes ids", async () => {
    await inTx(async () => {
      const vorher = await stand(), tabVorher = await tabellen(B), idsVorher = await ids(B), nVorher = await zaehlen();
      expect(idsVorher.schichten.length).toBeGreaterThan(0);
      expect(idsVorher.zeilen.length).toBeGreaterThan(0);
      const plan = await leeren(["--welt=staging", "--montag=07.09"]);
      expect(plan.text).toMatch(/tables : 0 ligne\(s\) supprimée\(s\) \(Kästen 2 → 2.*· 0 Baustelle\(s\) créée\(s\)/);
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`]);
      expect(r.text).not.toMatch(/ATTENTION|REFUS|ÉCHEC/);
      expect(r.code).toBe(0);
      const w = unpackWeek(await wert(`plan:week:${B}`));
      expect(w.blocks).toHaveLength(2);
      expect(w.blocks.every((b) => b.days.every((D) => !D.uhrzeit && !D.kunde) && b.pers.every((p) => p.perDay.every((c) => !c.gemeldet)))).toBe(true);
      expect(keineWeniger(nVorher, await zaehlen())).toEqual([]);
      expect(await ids(B)).toEqual(idsVorher);
      const nach1 = await zaehlen();
      expect(nach1.baustellen).toBe(nVorher.baustellen);
      //  Papierkorb : chaque jour vidé non planifié garde sa sid, aucun Kasten n'est « disparu » : 0 dépôt, annoncé et réel.
      expect(plan.text).toMatch(/Papierkorb : 0 dépôt\(s\) prévu\(s\)/);
      expect(nach1.papierkorb - nVorher.papierkorb).toBe(0);
      //  Les Schichten restent, sans affectation (belegt = false).
      expect((await roh("select count(*)::int as n from public.schichten s join public.plan_wochen w on w.id = s.woche_id where w.tag = $1 and s.belegt", [B]))[0].n).toBe(0);
      //  Rien d'autre n'a bougé : versions et valeurs, à part la semaine vidée.
      const nach = await stand();
      expect(nach.filter((x) => x.key !== `plan:week:${B}`)).toEqual(vorher.filter((x) => x.key !== `plan:week:${B}`));
      //  06.11 (R6) : la trace PAR LA PORTE (verlauf_anhaengen → event_log, que l'app lit) ; le texte de state:eventlog n'est PAS réécrit.
      expect((await roh("select aktion from public.event_log where aktion = 'woche_geleert'")).map((e) => e.aktion)).toEqual(["woche_geleert"]);
      expect(await wert("state:eventlog")).toEqual([]);
      const ts = photoTs(r.text);
      const p = await leeren(["--welt=staging", `--pruefen=${ts}`]);
      expect(p.text).toMatch(/0 écart/);
      expect(p.code).toBe(0);
      const z = await ersetzen(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`]);
      expect(z.text).not.toMatch(/ATTENTION|REFUS|ÉCHEC/);
      expect(z.code).toBe(0);
      expect((await stand()).map(({ key, value }) => [key, JSON.parse(value)])).toEqual(vorher.map(({ key, value }) => [key, JSON.parse(value)]));
      expect((await tabellen(B)).map((x) => x.b.id)).toEqual(tabVorher.map((x) => x.b.id));
      expect(await ids(B)).toEqual(idsVorher);
      expect(keineWeniger(nVorher, await zaehlen())).toEqual([]);
      expect((await zaehlen()).baustellen).toBe(nVorher.baustellen);
    });
  });

  it("une partie (31.08, --tage=1..6) : le lundi intact case par case, aucun Kasten ne change de rang, tables = KV, retour identique", async () => {
    await inTx(async () => {
      const vorher = await stand(), tabVorher = await tabellen(A), idsVorher = await ids(A), nVorher = await zaehlen();
      const r = await leeren(["--welt=staging", "--montag=31.08", "--tage=1,2,3,4,5,6", "--anwenden", `--akteur=${MASTER}`]);
      //  « Probe Sued » n'existait que mar-mer : ses sids des jours non planifiés restent, rien n'est déposé ; aucune ligne supprimée, mêmes ids.
      expect(r.text).toMatch(/tables : 0 ligne\(s\) supprimée\(s\) \(Kästen 3 → 3.*0 Baustelle\(s\) créée\(s\)/);
      expect(r.text).toMatch(/Papierkorb : 0 dépôt\(s\) prévu\(s\)/);
      expect(keineWeniger(nVorher, await zaehlen())).toEqual([]);
      expect(await ids(A)).toEqual(idsVorher);
      expect((await zaehlen()).papierkorb - nVorher.papierkorb).toBe(0);
      expect((await zaehlen()).baustellen).toBe(nVorher.baustellen);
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
      const z = await ersetzen(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`]);
      expect(z.code).toBe(0);
      expect((await stand()).map(({ key, value }) => [key, JSON.parse(value)])).toEqual(vorher.map(({ key, value }) => [key, JSON.parse(value)]));
      expect(await tabellen(A)).toEqual(tabVorher);
      expect(await ids(A)).toEqual(idsVorher);
    });
  });

  it("l'essai à blanc refusé par la base : rien n'est écrit, aucune photo", async () => {
    await inTx(async () => {
      await db.exec(`create function pg_temp.wl_nein() returns trigger language plpgsql as $f$ begin
        if new.key like 'plan:week:%' then raise exception using errcode = 'check_violation', message = 'banc : refus inventé'; end if; return new; end $f$`);
      await db.exec("create trigger trg_00_wl_nein before update on public.app_state for each row execute function pg_temp.wl_nein()");
      const vorher = await stand(), tab = await tabellen(B);
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`]);
      expect(r.code).toBe(2);
      expect(r.text).toMatch(/REFUS : l'essai à blanc est refusé par la base : .*banc : refus inventé/);
      expect(await stand()).toEqual(vorher);
      expect(await tabellen(B)).toEqual(tab);
      expect(await roh("select key from public.app_state where key like 'backup:%'")).toEqual([]);
    });
  });

  it("--pruefen voit un jour hors --tage qui a bougé, et des tables qui ne suivent pas", async () => {
    await inTx(async () => {
      const r = await leeren(["--welt=staging", "--montag=31.08", "--tage=1,2,3,4,5,6", "--anwenden", `--akteur=${MASTER}`]);
      expect(r.code).toBe(0);
      const ts = photoTs(r.text);
      const w = unpackWeek(await wert(`plan:week:${A}`));
      w.blocks[0].days[0].kunde = "Kunde Falsch";
      await roh("update public.app_state set value = $1 where key = $2", [JSON.stringify(packWeek(w)), `plan:week:${A}`]);
      expect((await planTabellenSchreiben(sqlSp, null, A, WA, MASTER)).ok).toBe(true);
      const p = await leeren(["--welt=staging", `--pruefen=${ts}`]);
      expect(p.code).toBe(1);
      expect(p.text).toMatch(/\(KV\) hors --tage : Kasten 0 jour 0 a changé/);
      expect(p.text).toMatch(/\(plan_woche_lesen\)/);
    });
  });

  it("--pruefen voit une seconde écriture de la semaine, même à l'identique (sa version le dit)", async () => {
    await inTx(async () => {
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`]);
      expect(r.code).toBe(0);
      await roh("update public.app_state set version = version + 1 where key = $1", [`plan:week:${B}`]);
      const p = await leeren(["--welt=staging", `--pruefen=${photoTs(r.text)}`]);
      expect(p.code).toBe(1);
      expect(p.text).toMatch(/plan:week:07\.09-13\.09\.26 : version 3, attendue 2/);
    });
  });

  //  06.11 (relecture adverse) : les mutants N9-N15 qui survivaient.
  it("N9 · une forme qui toucherait un jour gardé, une clé du Kasten ou retirerait un Kasten : REFUS avec le premier chemin, rien n'est écrit", async () => {
    await inTx(async () => {
      const vorher = await stand();
      const r1 = await leeren(["--welt=staging", "--montag=31.08", "--tage=1,2,3,4,5,6", "--anwenden", `--akteur=${MASTER}`], { ...OPTS, leerenTuer: (w, t) => { const n = wocheLeeren(w, t); n.blocks[0].d[0][1] = "Kunde Falsch"; return n; } });
      expect(r1.code).toBe(2);
      expect(r1.text).toMatch(/REFUS : la forme vidée change la forme stockée hors des jours vidés ; premier écart : blocks\[0\]\.d\[0\]\[1\]/);
      const r2 = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`], { ...OPTS, leerenTuer: (w, t) => ({ ...wocheLeeren(w, t), blocks: [] }) });
      expect(r2.code).toBe(2);
      expect(r2.text).toMatch(/premier écart : blocks \(2 → 0 Kästen\)/);
      expect(await stand()).toEqual(vorher);
      expect(await roh("select key from public.app_state where key like 'backup:%'")).toEqual([]);
    });
  });

  it("N10 · le compare-and-swap est RELU : une écriture qui ne s'est pas faite est un ÉCHEC, les tables ne sont pas touchées", async () => {
    await inTx(async () => {
      const tab = await tabellen(B);
      const faux = async (w, q) => (/^update public\.app_state set value/.test(q.trim()) && q.includes(`'plan:week:${B}'`) && !/^do /.test(q.trim()) ? [{ key: `plan:week:${B}` }] : sqlSp(w, q));
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`], { sqlTuer: faux, freigabe: true });
      expect(r.code).toBe(1);
      expect(r.text).toMatch(/ÉCHEC : plan:week:07\.09-13\.09\.26 ne se relit pas comme écrite/);
      expect(await tabellen(B)).toEqual(tab);
    });
  });

  it("R6 · la trace au Verlauf (verlauf_anhaengen) ne se pose pas : ÉCHEC rc 1, la semaine EST vidée et c'est dit avec la relecture", async () => {
    await inTx(async () => {
      const faux = async (w, q) => (/select public\.verlauf_anhaengen/.test(q) ? [{ r: { neu: 0, bereits: 0 } }] : sqlSp(w, q));
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`], { sqlTuer: faux, freigabe: true });
      expect(r.code).toBe(1);
      expect(r.text).toMatch(/ÉCHEC : la trace « woche_geleert » au Verlauf manque .*La semaine EST vidée ; photo backup:woche-ersetzen:\S+\. Relecture : node scripts\/dispo\/woche-leeren\.mjs --welt=staging --pruefen=/);
      //  tour 3 (m-6) : le même fichier de secours que woche-ersetzen, hors du dépôt, recopié par R6 --aus-secours.
      const notfall = /est gardée dans (\S+) :/.exec(r.text);
      expect(notfall).not.toBeNull();
      expect(notfall[1].startsWith(dir + sep)).toBe(true);
      expect(notfall[1]).toMatch(/VERLAUF-SECOURS-staging-[0-9T-]+Z\.json$/);
      const n = JSON.parse(fs.readFileSync(notfall[1], "utf8"));
      expect(n.spuren.map((e) => e.aktion)).toEqual(["woche_geleert"]);
      expect(n.spuren[0].details).toMatch(/photo backup:woche-ersetzen:/);
      expect(n.akteur).toBe(MASTER);
      expect(r.text).toMatch(/R6 recopiera depuis ce fichier : node scripts\/reparatur\/r6-verlauf-nachtragen\.mjs --welt=staging --aus-secours=/);
      expect(r.text).toMatch(/ÉCHEC : la semaine EST vidée, mais sa trace au Verlauf manque/);
    });
  });

  it("tour 3 (m-5) · sans JOSAN_SICHERUNG_DIR : rc 2 avant toute écriture", async () => {
    const vorDir = process.env.JOSAN_SICHERUNG_DIR;
    const dateienVor = fs.readdirSync(dir).sort();
    delete process.env.JOSAN_SICHERUNG_DIR;
    try {
      await inTx(async () => {
        const vorher = await roh("select key, version from public.app_state order by key");
        const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`], { sqlTuer: sqlSp, freigabe: true });
        expect(r.code).toBe(2);
        expect(r.text).toMatch(/REFUS : JOSAN_SICHERUNG_DIR n'est pas posé/);
        expect(await roh("select key, version from public.app_state order by key")).toEqual(vorher);
      });
    } finally { process.env.JOSAN_SICHERUNG_DIR = vorDir; }
    expect(fs.readdirSync(dir).sort()).toEqual(dateienVor);
  });

  it("C · sans --akteur, ou un compte de test : rc 2, rien n'est écrit (plus de « premier master »)", async () => {
    await inTx(async () => {
      const vorher = await stand();
      const ohne = await leeren(["--welt=staging", "--montag=07.09", "--anwenden"], { sqlTuer: sqlSp, freigabe: true });
      expect(ohne.code).toBe(2);
      expect(ohne.text).toMatch(/--akteur=<uuid> est obligatoire/);
      expect(await stand()).toEqual(vorher);
      await roh("update public.profiles set email = 'x@josan-test.invalid' where id = $1", [MASTER]);
      const vorher2 = await stand();   //  (le changement d'e-mail du banc suit dans state:dispoprofiles, par déclencheur)
      const test = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`], { sqlTuer: sqlSp, freigabe: true });
      expect(test.code).toBe(2);
      expect(test.text).toMatch(/compte de test/);
      expect(await stand()).toEqual(vorher2);
    });
  });

  it("B · les tables échouent : PAS de « woche_geleert » ; la trace dit l'échec (woche_geleert_tabellen_nicht), rc 1", async () => {
    await inTx(async () => {
      const faux = async (w, q) => (/^with c as materialized .* select public\.plan_woche_schreiben/s.test(q.trim()) ? [{ r: { ok: false, code: "banc_tabellen_aus" } }] : sqlSp(w, q));
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`], { sqlTuer: faux, freigabe: true });
      expect(r.code).toBe(1);
      expect(r.text).toMatch(/les tables de .* ne sont PAS écrites \(banc_tabellen_aus\)/);
      expect(r.text).toMatch(/La trace posée au Verlauf le dit \(woche_geleert_tabellen_nicht\)/);
      const ev = await roh("select aktion from public.event_log where aktion like 'woche_geleert%'");
      expect(ev.map((e) => e.aktion)).toEqual(["woche_geleert_tabellen_nicht"]);
    });
  });

  it("A · la porte refuserait la trace (essai à blanc) : rc 2, aucune photo, rien n'est écrit", async () => {
    await inTx(async () => {
      const vorher = await stand();
      const faux = async (w, q) => (/^do \$verlauf_probe\$/.test(q.trim()) ? (() => { throw new Error("verlauf_anhaengen : entrée trop longue"); })() : sqlSp(w, q));
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`], { sqlTuer: faux, freigabe: true });
      expect(r.code).toBe(2);
      expect(r.text).toMatch(/REFUS : la trace « woche_geleert » serait refusée par la porte du Verlauf/);
      expect(r.text).not.toMatch(/Photo backup/);
      expect(await stand()).toEqual(vorher);
    });
  });

  it("B3 · la porte refuserait la trace d'ÉCHEC (woche_geleert_tabellen_nicht) seulement : rc 2, aucune photo, rien n'est écrit — les DEUX traces sont éprouvées", async () => {
    await inTx(async () => {
      const vorher = await stand();
      const ev = (await roh("select count(*)::int as n from public.event_log"))[0].n;
      const faux = async (w, q) => (/^do \$verlauf_probe\$/.test(q.trim()) && q.includes("woche_geleert_tabellen_nicht") ? (() => { throw new Error("verlauf_anhaengen : entrée trop longue"); })() : sqlSp(w, q));
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`], { sqlTuer: faux, freigabe: true });
      expect(r.code).toBe(2);
      expect(r.text).toMatch(/REFUS : la trace « woche_geleert_tabellen_nicht » serait refusée par la porte du Verlauf/);
      expect(r.text).not.toMatch(/Photo backup/);
      expect(await stand()).toEqual(vorher);
      expect((await roh("select count(*)::int as n from public.event_log"))[0].n).toBe(ev);
    });
  });

  it("N11 · la photo est RELUE : une photo qui ne s'est pas posée arrête tout avant l'écriture", async () => {
    await inTx(async () => {
      const vorher = await stand();
      const faux = async (w, q) => (/^insert into public\.app_state/.test(q.trim()) && q.includes("'backup:woche-ersetzen:") ? [{ key: "x" }] : sqlSp(w, q));
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`], { sqlTuer: faux, freigabe: true });
      expect(r.code).toBe(1);
      expect(r.text).toMatch(/REFUS : la photo backup:woche-ersetzen:\S+ ne se relit pas\. AUCUNE écriture/);
      expect(await stand()).toEqual(vorher);
    });
  });

  it("N13 · --montag se lit AVEC son tiret : « 07.09 » ne prend pas « 07.09.25-13.09.25 »", async () => {
    const r = await leeren(["--welt=staging", "--montag=07.09"]);
    expect(r.code).toBe(0);
    expect(r.text).toMatch(/VIDER plan:week:07\.09-13\.09\.26 /);
  });

  it("N14 · --pruefen compare la forme STOCKÉE : un champ brut en trop est un écart", async () => {
    await inTx(async () => {
      const r = await leeren(["--welt=staging", "--montag=31.08", "--tage=1,2,3,4,5,6", "--anwenden", `--akteur=${MASTER}`]);
      expect(r.code).toBe(0);
      const w = await wert(`plan:week:${A}`); w.blocks[1].zz = 1;
      await roh("update public.app_state set value = $1 where key = $2", [JSON.stringify(w), `plan:week:${A}`]);
      const p = await leeren(["--welt=staging", `--pruefen=${photoTs(r.text)}`]);
      expect(p.code).toBe(1);
      expect(p.text).toMatch(/\(KV, forme stockée\) : premier écart à blocks\[1\]\.zz/);
    });
  });

  it("N15 · la sauvegarde fichier est RELUE : illisible ou différente, refus", () => {
    const f = join(dir, "n15.json");
    expect(() => sicherungSchreiben(f, { a: 1 }, { lesen: () => "{}" })).toThrow(/ne se relit pas à l'identique/);
    expect(() => sicherungSchreiben(f, { a: 1 }, { lesen: () => { throw new Error("EIO"); } })).toThrow(/ne se relit pas \(EIO\)/);
    expect(() => sicherungSchreiben(f, { a: 1 })).not.toThrow();
  });

  it("les faits du plan : lignes supprimées, Baustelles créées, dépôts au Papierkorb", () => {
    //  Option B : la semaine entière, ses 2 Kästen sans adresse ni jour gardé — leur titre passe dans `a`, même Baustelle.
    expect(strukturFakten(WB, wocheLeeren(WB))).toEqual({ kaestenVorher: 2, kaestenNachher: 2, geloescht: 0, neueBaustellen: 0, adressen: 2, papierkorb: 0 });
    expect(strukturFakten(WB, { ...WB, blocks: [WB.blocks[0]] }).geloescht).toBe(1);
    const k = JSON.parse(JSON.stringify(WB)); k.blocks[1].p.pop();
    expect(strukturFakten(WB, k).geloescht).toBe(1);
    const z = JSON.parse(JSON.stringify(WB)); z.blocks[0].p[0][2] = null;
    expect(strukturFakten(WB, z).geloescht).toBe(1);
    const t = JSON.parse(JSON.stringify(WB)); t.blocks[1].t[0] = "Andere";
    expect(strukturFakten(WB, t).neueBaustellen).toBe(1);
    const a = JSON.parse(JSON.stringify(WB)); a.blocks[0].a = "Neue Adresse";
    expect(strukturFakten(WB, a).neueBaustellen).toBe(1);
    expect(strukturFakten(WA, wocheLeeren(WA, [1, 2, 3, 4, 5, 6])).papierkorb).toBe(0);
    const alt = packWeek({ tag: B, monday: "2026-09-07", blocks: [kasten("Probe West", [0, 1], "Zora Erfunden", "w", { nurAktiv: true })] });
    expect(strukturFakten(alt, wocheLeeren(alt)).papierkorb).toBe(1);
    //  Un jour planifié qui GARDERAIT sa sid en revenant vide : un dépôt « tag » (la forme vidée ne le fait pas).
    const g = wocheLeeren(WB, [0]); g.blocks[0].d[0] = [...Array(13).fill(""), "w-0"];
    expect(strukturFakten(WB, g).papierkorb).toBe(1);
    expect(strukturFakten(WC, wocheLeeren(WC)).papierkorb).toBe(0);
  });

  it("G5 · une forme qui ferait SUPPRIMER une ligne de personnel d'un jour vidé (case non tableau) : REFUS par les faits, rien n'est écrit", async () => {
    await inTx(async () => {
      const vorher = await stand();
      const r = await leeren(["--welt=staging", "--montag=31.08", "--tage=1,2,3,4,5,6", "--anwenden", `--akteur=${MASTER}`], { ...OPTS, leerenTuer: (w, t) => { const n = wocheLeeren(w, t); n.blocks[1].p[0][1] = null; return n; } });
      expect(r.code).toBe(2);
      expect(r.text).toMatch(/REFUS : la forme vidée ferait supprimer 1 ligne\(s\)/);
      expect(await stand()).toEqual(vorher);
    });
  });

  it("la forme de la prod du 07.09 (personnes sans Schicht, sid sur chaque jour) : 0 dépôt annoncé, 0 dépôt réel, mêmes ids, retour identique", async () => {
    await inTx(async () => {
      const nVorher = await zaehlen(), idsVorher = await ids(C), vorher = await stand();
      const r = await leeren(["--welt=staging", "--montag=21.09", "--anwenden", `--akteur=${MASTER}`]);
      expect(r.text).not.toMatch(/ATTENTION|REFUS|ÉCHEC/);
      expect(r.code).toBe(0);
      expect(r.text).toMatch(/Papierkorb : 0 dépôt/);
      const nNach = await zaehlen();
      expect(nNach.papierkorb).toBe(nVorher.papierkorb);
      expect(keineWeniger(nVorher, nNach)).toEqual([]);
      expect(await ids(C)).toEqual(idsVorher);
      expect(unpackWeek(await wert(`plan:week:${C}`)).blocks[0].pers[0].perDay[0].gemeldet).toBe("");
      const z = await ersetzen(["--welt=staging", `--wiederherstellen=${photoTs(r.text)}`, "--anwenden", `--akteur=${MASTER}`]);
      expect(z.code).toBe(0);
      expect((await stand()).map(({ key, value }) => [key, JSON.parse(value)])).toEqual(vorher.map(({ key, value }) => [key, JSON.parse(value)]));
      expect(await ids(C)).toEqual(idsVorher);
      expect((await zaehlen()).papierkorb).toBe(nVorher.papierkorb);
    });
  });

  it("point 3 · une semaine dont le serveur déposerait au Papierkorb (sids seulement sur les jours planifiés) : REFUS, rien n'est écrit", async () => {
    await inTx(async () => {
      const alt = packWeek({ tag: B, monday: "2026-09-07", blocks: [kasten("Probe West", [0, 1], "Zora Erfunden", "w", { nurAktiv: true })] });
      await roh("update public.app_state set value = $1 where key = $2", [JSON.stringify(alt), `plan:week:${B}`]);
      const vorher = await stand();
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`]);
      expect(r.code).toBe(2);
      expect(r.text).toMatch(/REFUS : le serveur déposerait 1 élément\(s\) au Papierkorb/);
      expect(await stand()).toEqual(vorher);
    });
  });

  it("point 1 · une Schicht d'un jour GARDÉ dans son état d'avant le 04.11 (von non dérivé) : l'essai à blanc voit que le noyau la réécrirait, REFUS avec le premier écart, rien n'est écrit", async () => {
    await inTx(async () => {
      await roh("update public.schichten set von = null where source_key = $1", [`plan:${A}:b0:t0`]);
      const vorTab = await roh("select to_jsonb(s) as j from public.schichten s where source_key = $1", [`plan:${A}:b0:t0`]);
      const vorher = await stand();
      const plan = await leeren(["--welt=staging", "--montag=31.08", "--tage=1,2,3,4,5,6", "--probe", `--akteur=${MASTER}`]);
      expect(plan.code).toBe(2);
      expect(plan.text).toMatch(/REFUS : tables hors jours : le noyau réécrirait un jour gardé ; premier écart : schichten plan:31\.08-06\.09\.26:b0:t0 · .*von/);
      const r = await leeren(["--welt=staging", "--montag=31.08", "--tage=1,2,3,4,5,6", "--anwenden", `--akteur=${MASTER}`]);
      expect(r.code).toBe(2);
      expect(await stand()).toEqual(vorher);
      expect(await roh("select to_jsonb(s) as j from public.schichten s where source_key = $1", [`plan:${A}:b0:t0`])).toEqual(vorTab);
      expect(await roh("select key from public.app_state where key like 'backup:%'")).toEqual([]);
    });
  });

  it("point 1 · sans dérive, --probe le dit : « tables hors jours : identiques », et rien n'est écrit", async () => {
    const vorher = await stand(), tab = await tabellen(A);
    const r = await leeren(["--welt=staging", "--montag=31.08", "--tage=1,2,3,4,5,6", "--probe", `--akteur=${MASTER}`]);
    expect(r.code).toBe(0);
    expect(r.text).toMatch(/tables hors jours : identiques \(to_jsonb/);
    expect(await stand()).toEqual(vorher);
    expect(await tabellen(A)).toEqual(tab);
  });

  it("--pruefen compare aussi les tables des jours gardés à la photo (to_jsonb)", async () => {
    await inTx(async () => {
      const r = await leeren(["--welt=staging", "--montag=31.08", "--tage=1,2,3,4,5,6", "--anwenden", `--akteur=${MASTER}`]);
      expect(r.code).toBe(0);
      await roh("update public.schichten set kunde = 'Kunde Falsch' where source_key = $1", [`plan:${A}:b0:t0`]);
      const p = await leeren(["--welt=staging", `--pruefen=${photoTs(r.text)}`]);
      expect(p.code).toBe(1);
      expect(p.text).toMatch(/tables hors jours : premier écart à schichten\.plan:31\.08-06\.09\.26:b0:t0\.kunde/);
    });
  });

  it("R5 · une forme qui changerait la Baustelle d'un Kasten (premier titre retiré) : REFUS par les faits", async () => {
    await inTx(async () => {
      const vorher = await stand();
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`], { ...OPTS, leerenTuer: (w, t) => { const n = wocheLeeren(w, t); n.blocks[0].t[0] = ""; n.blocks[0].a = ""; return n; } });
      expect(r.code).toBe(2);
      expect(r.text).toMatch(/REFUS : la forme vidée ferait supprimer 0 ligne\(s\) ou créer 1 Baustelle\(s\)/);
      expect(await stand()).toEqual(vorher);
    });
  });

  //  tour 4 (n-1, sonde W6) : un CAS RÉUSSI dont la relecture échoue — l'app réécrit la clé juste
  //  après, ou le réseau tombe. La semaine EST vidée : on ne sort pas avant la trace.
  const casPuisApp = (wurf) => async (w, q) => {
    const t = q.trim();
    if (/^update public\.app_state set value/.test(t) && t.includes(`'plan:week:${B}'`) && !/^do /.test(t)) {
      const r = await sqlSp(w, q);
      await sqlSp(w, `update public.app_state set version = version + 1 where key = 'plan:week:${B}'`);
      casPuisApp.fait = true;
      return r;
    }
    if (wurf && casPuisApp.fait && /^select value, version from public\.app_state where key = 'plan:week:/.test(t)) throw new Error("réseau coupé (banc)");
    return sqlSp(w, q);
  };
  for (const [nom, wurf, motif] of [["l'app réécrit la clé avant la relecture", false, /ne se relit pas comme écrite \(version \d+, attendue \d+\)/],
    ["la relecture tombe (réseau)", true, /relecture de plan:week:07\.09-13\.09\.26 impossible \(réseau coupé \(banc\)\)/]]) {
    it(`n-1 · CAS réussi, ${nom} : trace « tabellen_nicht », tables intactes, rc 1, « le KV EST vidé »`, async () => {
      await inTx(async () => {
        casPuisApp.fait = false;
        const tab = await tabellen(B);
        const vorKv = await wert(`plan:week:${B}`);
        const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`], { sqlTuer: casPuisApp(wurf), freigabe: true });
        expect(r.code).toBe(1);
        expect(r.text).toMatch(motif);
        expect(r.text).toMatch(/ÉCHEC : .*Le KV EST vidé \(le compare-and-swap a répondu « écrit »\), les tables ne sont PAS touchées ; la trace posée au Verlauf le dit \(woche_geleert_tabellen_nicht\)\. Photo backup:woche-ersetzen:\S+\. Retour possible : /);
        expect(r.text).not.toMatch(/Rien n'est écrit/);
        expect(await wert(`plan:week:${B}`)).not.toEqual(vorKv);
        expect(await tabellen(B)).toEqual(tab);
        const ev = await roh("select aktion, payload from public.event_log where aktion like 'woche_geleert%'");
        expect(ev.map((e) => e.aktion)).toEqual(["woche_geleert_tabellen_nicht"]);
        expect(JSON.stringify(ev[0].payload)).toMatch(/relecture du KV non conforme/);
      });
    });
  }

  it("n-1 · CAS réussi, relecture non conforme ET trace refusée : le secours est écrit, rc 1", async () => {
    await inTx(async () => {
      casPuisApp.fait = false;
      const f = casPuisApp(false);
      const faux = async (w, q) => (/select public\.verlauf_anhaengen/.test(q) && casPuisApp.fait ? [{ r: { neu: 0, bereits: 0 } }] : f(w, q));
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`], { sqlTuer: faux, freigabe: true });
      expect(r.code).toBe(1);
      const notfall = /est gardée dans (\S+) :/.exec(r.text);
      expect(notfall).not.toBeNull();
      const n = JSON.parse(fs.readFileSync(notfall[1], "utf8"));
      expect(n.spuren.map((e) => e.aktion)).toEqual(["woche_geleert_tabellen_nicht"]);
      expect(r.text).toMatch(/ÉCHEC : la semaine EST vidée, mais sa trace au Verlauf manque/);
      //  tour 4 (n-4a) : la commande imprimée ne fige pas --erwartet sur le total — le plan à blanc dit le reste à poser.
      expect(r.text).toMatch(/essai à blanc : il dit le --erwartet exact, les traces déjà en base en moins — au plus 1 ; puis --erwartet=<n du plan> --akteur=/);
      expect(r.text).not.toMatch(/puis --erwartet=1 --akteur/);
    });
  });

  it("R6 · la relecture du compare-and-swap exige AUSSI la version suivante", async () => {
    await inTx(async () => {
      const faux = async (w, q) => {
        const t = q.trim();
        if (/^update public\.app_state set value/.test(t) && t.includes(`'plan:week:${B}'`)) return sqlSp(w, t.replace(/version = (\d+), updated_at/, (_m, v) => `version = ${Number(v) + 1}, updated_at`));
        return sqlSp(w, q);
      };
      const r = await leeren(["--welt=staging", "--montag=07.09", "--anwenden", `--akteur=${MASTER}`], { sqlTuer: faux, freigabe: true });
      expect(r.code).toBe(1);
      expect(r.text).toMatch(/ÉCHEC : plan:week:07\.09-13\.09\.26 ne se relit pas comme écrite \(version \d+, attendue \d+\)/);
    });
  });

  //  06.11 (coordinateur, option B) : le Kasten fantôme (premier titre sur un
  //  jour vidé, aucun jour gardé porteur, aucun titre gardé, aucune adresse)
  //  passe son titre dans `a`. « Nur Montag » (31.08, --tage=0) en est un ;
  //  « Probe Nord » (porte le dimanche) et « Probe Sued » (porte mar-mer) non.
  it("option B · le fantôme passe son titre dans l'adresse : baustellen inchangé (lignes et ids), Präsenz-Kontrolle et LN-Postfach ne voient plus rien, retour remet `a` et les titres, mêmes ids", async () => {
    await inTx(async () => {
      const bst = async () => roh("select to_jsonb(b) - 'created_at' - 'updated_at' as b from public.baustellen b order by b.id");
      const vorher = await stand(), tabVorher = await tabellen(A), idsVorher = await ids(A), nVorher = await zaehlen(), bstVorher = await bst();
      const plan = await leeren(["--welt=staging", "--montag=31.08", "--tage=0"]);
      expect(plan.text).toMatch(/0 Baustelle\(s\) créée\(s\).*· 1 Kasten\(s\) fantôme\(s\) dont le titre passe dans l'adresse/);
      const r = await leeren(["--welt=staging", "--montag=31.08", "--tage=0", "--anwenden", `--akteur=${MASTER}`]);
      expect(r.text).not.toMatch(/ATTENTION|REFUS|ÉCHEC/);
      expect(r.code).toBe(0);
      const neu = await wert(`plan:week:${A}`);
      expect(neu.blocks.map((b) => b.a)).toEqual(["", "", "Nur Montag"]);
      expect(neu.blocks[2].t).toEqual(["", "", "", "", "", "", ""]);
      expect(neu.blocks[0].t[0]).toBe("Probe Nord");
      expect(neu.blocks[1].t[0]).toBe("Probe Sued");
      //  Même Baustelle : la table baustellen est identique (lignes, ids, noms, adresses).
      expect(await bst()).toEqual(bstVorher);
      const tab = await tabellen(A);
      expect(tab.map((x) => x.b.baustelle_id)).toEqual(tabVorher.map((x) => x.b.baustelle_id));
      expect(tab.map((x) => x.b.adresse)).toEqual([null, null, "Nur Montag"]);
      expect(await ids(A)).toEqual(idsVorher);
      expect(keineWeniger(nVorher, await zaehlen())).toEqual([]);
      expect((await zaehlen()).papierkorb).toBe(nVorher.papierkorb);
      //  Les lecteurs du titre comme Schicht : plus rien au lundi pour le fantôme.
      const ist = (w) => unbesetzteSchichten(unpackWeek(w)).filter((x) => x.bi === 2).map((x) => x.tag);
      const post = (w) => schichtenAusWochen([unpackWeek(w)]).filter((x) => x.baustelleKey === `${A}|2`).map((x) => x.schluessel);
      expect(post(WA)).toEqual([`${A}|2|0`]);
      expect(post(neu)).toEqual([]);
      expect(ist(neu)).toEqual([]);
      const ts = photoTs(r.text);
      const p = await leeren(["--welt=staging", `--pruefen=${ts}`]);
      expect(p.text).toMatch(/0 écart/);
      expect(p.code).toBe(0);
      const z = await ersetzen(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden", `--akteur=${MASTER}`]);
      expect(z.text).not.toMatch(/ATTENTION|REFUS|ÉCHEC/);
      expect(z.code).toBe(0);
      const zurueck = await wert(`plan:week:${A}`);
      expect(zurueck.blocks[2].a).toBe("");
      expect(zurueck.blocks[2].t).toEqual(WA.blocks[2].t);
      expect((await stand()).map(({ key, value }) => [key, JSON.parse(value)])).toEqual(vorher.map(({ key, value }) => [key, JSON.parse(value)]));
      expect(await tabellen(A)).toEqual(tabVorher);
      expect(await ids(A)).toEqual(idsVorher);
      expect(await bst()).toEqual(bstVorher);
    });
  });
});
