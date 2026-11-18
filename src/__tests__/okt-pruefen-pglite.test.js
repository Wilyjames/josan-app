// ============================================================
//  OKT-UMSCHLÜSSELN · ÉTAPE 6 (06.11.2026) — --pruefen, LA RELECTURE APRÈS
//  L'ÉCRITURE, ET LE COMPTE QUI ÉCRIT.
//
//  Demande du coordinateur :
//   (a) un mode --pruefen, en lecture seule, lancé APRÈS --anwenden : il relit
//       la base par les voies de l'app (plan_woche_lesen, kv_tabellen_lesen,
//       le KV), compare au classeur case par case, vérifie que chaque entrée
//       mise de côté est dans backup:okt-umschluesseln:<semaine>, et qu'aucune
//       clé hors du plan n'a bougé (version d'avant contre version d'après) ;
//   (b) avant d'écrire, l'outil vérifie qu'il VOIT ce qu'il lit : une clé lue
//       absente ou vide (state:lnklaerung, backup:*) exige la preuve que le
//       compte voit toute la table ; sinon refus en dur ;
//   --anwenden reste verrouillé dans le code jusqu'au signal.
//
//  Le banc joue l'outil ENTIER (main) sur PGlite avec toutes les migrations :
//  --anwenden (déverrouillé pour le seul banc), puis --pruefen ; chaque écart
//  est posé dans une transaction annulée ensuite. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import process from "node:process";
import { Buffer } from "node:buffer";
import fs from "node:fs";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { createHash } from "node:crypto";
import * as XLSX from "xlsx";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { packWeek } from "../lib/woche.js";
import { planTabellenSchreiben } from "../../scripts/dispo/plan-tabellen.mjs";
import { main, ANWENDEN_FREIGEGEBEN, verlaufSpuren, REF_GRENZE } from "../../scripts/dispo/woche-ersetzen.mjs";
import { verlaufProbe, verlaufAnhaengen, verlaufPorte } from "../../scripts/reparatur/_rahmen.mjs";

const MASTER = "00000000-0000-4000-8000-00000000c601";
const TAG = "12.10-18.10.26";
let db, dir, xlsx;
const sql = async (_w, q) => (await db.query(q)).rows;
//  Dans une transaction de banc : chaque requête dans son savepoint (un essai à blanc annulé par exception n'avorte pas le banc).
let spN = 0;
const sqlSp = async (w, q) => {
  const sp = `op_sp_${++spN}`;
  await db.exec(`savepoint ${sp}`);
  try { const r = await sql(w, q); await db.exec(`release savepoint ${sp}`); return r; }
  catch (e) { await db.exec(`rollback to savepoint ${sp}`); await db.exec(`release savepoint ${sp}`); throw e; }
};
const roh = async (q, p) => (await db.query(q, p)).rows;

function klassor(pfad) {
  const kopf = [], leer = [], abw = [], kasten = [], p1 = [], p2 = [], p3 = [];
  for (let d = 0; d < 7; d++) {
    kopf.push(46307 + d, "", ["MO", "DI", "MI", "DO", "FR", "SA", "SO"][d], "", "Gemeldet als", "Abgerechnet als");
    leer.push("", "", "", "", "", "");
    abw.push(d === 0 ? "Mitarbeiter Abwesendheit" : "", "", "", "", "", "");
    kasten.push(...(d < 2 ? ["Probe Nord", "LN", "LO", "RE", "06:00-14:00", "Kunde Probe"] : ["", "", "", "", "", ""]));
    p1.push(...(d < 2 ? ["HIBA", "", "", "", "Zora Erfunden", "Zora Erfunden"] : ["", "", "", "", "", ""]));
    p2.push(...(d < 2 ? ["HIBA", "", "", "", "Yann Probe", "Yann Probe"] : ["", "", "", "", "", ""]));
    //  Un nom sans fiche : l'écriture lui crée sa fiche, d'identifiant TIRÉ AU HASARD.
    p3.push(...(d === 0 ? ["HIBA", "", "", "", "Kai Neuling", "Kai Neuling"] : ["", "", "", "", "", ""]));
  }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([kopf, leer, abw, kasten, p2, p1, p3]), "12.10.26-18.10.26");
  writeFileSync(pfad, XLSX.write(wb, { type: "buffer", bookType: "xlsx" }));
}
//  En base : Zora en ligne 0, Yann en ligne 1 ; le classeur les inverse.
const zelle = (n) => ({ funktion: "HIBA", gemeldet: n, abgerechnet: n, auto: "" });
const ALT = packWeek({ tag: TAG, monday: "2026-10-12", blocks: [{ addr: "", rechnr: "", titles: ["Probe Nord", "", "", "", "", "", ""],
  days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: d < 2 ? "06:00-14:00" : "", kunde: d < 2 ? "Kunde Probe" : "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: d < 2 ? `sid-${d}` : "" })),
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d < 2 ? zelle("Zora Erfunden") : zelle(""))) }, { perDay: Array.from({ length: 7 }, (_, d) => (d < 2 ? zelle("Yann Probe") : zelle(""))) }], mat: [] }] });
const START = {
  "plan:index": [TAG],
  "app:stammdaten": { mitarbeiter: [{ id: "z1", name: "Zora Erfunden" }, { id: "y1", name: "Yann Probe" }] },
  [`plan:week:${TAG}`]: ALT,
  //  L'heure réelle de Zora (ligne 0) ; une heure posée sur une case qui n'a
  //  pas de Schicht ni avant ni après (jour 4) : elle part de côté.
  "state:ist": { [`${TAG}_0_0_0`]: { von: "06:00", bis: "15:00" }, [`${TAG}_0_4_0`]: { von: "07:00", bis: "08:00" }, "05.10-11.10.26_0_0_0": { von: "05:00", bis: "13:00" } },
  "state:lnklaerung": [],
  "state:msgs": [{ id: "g1", text: "Einsatzplan" }],
};

async function jouer(argv, opts) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  const exit = vi.spyOn(process, "exit").mockImplementation((c) => { throw Object.assign(new Error("exit"), { code: c }); });
  let code = null;
  try { await main(argv, opts); } catch (e) { if (e && e.message === "exit") code = e.code; else throw e; }
  finally { log.mockRestore(); err.mockRestore(); exit.mockRestore(); }
  return { code, out, text: out.join("\n") };
}
/** Un écart posé le temps d'un --pruefen, puis annulé. */
async function mitAenderung(aendern, fn) {
  await db.exec("begin");
  try { await aendern(); return await fn(); } finally { await db.exec("rollback"); }
}
const wert = async (k) => { const r = (await roh("select value from public.app_state where key = $1", [k]))[0]; return r ? JSON.parse(r.value) : null; };
const setzen = async (k, v) => roh("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(v)]);

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "okt-pruefen-"));
  process.env.JOSAN_SICHERUNG_DIR = dir;
  xlsx = join(dir, "klassor.xlsx"); klassor(xlsx);
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'master@okt.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'master@okt.test', 'disposition', 'master')", [MASTER]);
  const readFrom = { chat: "kv", "lies_zeile.chat": "ein" };
  for (const d of ["ist", "lnklaerung", "msgs"]) { readFrom[`schreib_zeile.${d}`] = "ein"; readFrom[`kvs:${d}`] = "tables"; }
  await roh(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify(readFrom)]);
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify({ ist: "an", lnklaerung: "an", msgs: "an" })]);
  for (const [k, w] of Object.entries(START)) await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(w)]);
  expect((await planTabellenSchreiben(sql, null, TAG, ALT, MASTER)).ok).toBe(true);
}, 600000);
afterAll(async () => { await db?.close(); rmSync(dir, { recursive: true, force: true }); });

const ANWENDEN = () => ["--welt=staging", "--montag=12.10", `--klassor=${xlsx}`, "--anwenden", `--akteur=${MASTER}`];

describe("okt-pruefen : verrou, visibilité, relecture", { timeout: 600000 }, () => {
  let ts;
  //  06.11 : le signal est retiré (ANWENDEN_FREIGEGEBEN = false, figé par verrous-im-depot.test.js) ; skipIf garde le banc honnête si on le rouvre.
  it.skipIf(ANWENDEN_FREIGEGEBEN)("--anwenden est verrouillé dans le code : refus avant toute requête", async () => {
    const journal = [];
    const r = await jouer(ANWENDEN(), { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/--anwenden est verrouillé/);
    expect(journal).toEqual([]);
  });

  it("un compte qui ne voit pas toute la table : une clé lue vide ou absente est un refus, rien n'est écrit", async () => {
    await roh("do $$ begin if not exists (select 1 from pg_roles where rolname = 'okt_sans_bypass') then create role okt_sans_bypass nobypassrls; end if; end $$");
    await roh("grant usage on schema public to okt_sans_bypass");
    await roh("grant select, insert, update on public.app_state to okt_sans_bypass");
    await roh("grant select on public.profiles to okt_sans_bypass");
    await roh("grant select on public.app_config to okt_sans_bypass");   // hf/1129b (M5 cka4) : le droit réel du compte d'import depuis NOMS-A (IMPORT_KONFIG_SQL) ; le cas teste de nouveau une clé d'app_state invisible
    const vorher = await roh("select key, version from public.app_state order by key");
    await db.exec("alter table public.app_state enable row level security");
    await db.exec("drop policy if exists okt_alles on public.app_state");
    await db.exec("create policy okt_alles on public.app_state to okt_sans_bypass using (true) with check (true)");
    await db.exec("set role okt_sans_bypass");
    let r;
    try { r = await jouer(ANWENDEN(), { sqlTuer: sql, freigabe: true }); }
    finally { await db.exec("reset role"); await db.exec("drop policy okt_alles on public.app_state"); }
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/REFUS : .*state:lnklaerung/);
    expect(r.text).toMatch(/okt_sans_bypass/);
    expect(await roh("select key, version from public.app_state order by key")).toEqual(vorher);
  });

  //  hf/1129b (M5 cka4) : un compte SANS droit sur app_config — la lecture IMPORT_KONFIG_SQL (NOMS-A, étape ⑤)
  //  est un REFUS propre (rc 2), pas une exception ; app_state et event_log mesurés AVANT le rollback.
  it("un compte sans droit sur app_config : rc 2, « REFUS : app_config illisible », rien n'est écrit (mesuré avant le rollback)", async () => {
    const etat = async () => ({ kv: await roh("select key, version, md5(value) as h from public.app_state order by key"), ev: (await roh("select count(*)::int as n from public.event_log"))[0].n });
    const r = await mitAenderung(async () => {
      await roh("do $$ begin if not exists (select 1 from pg_roles where rolname = 'okt_ohne_konfig') then create role okt_ohne_konfig nobypassrls; end if; end $$");
      await roh("grant usage on schema public to okt_ohne_konfig");
      await roh("grant select, insert, update on public.app_state to okt_ohne_konfig");
      await roh("grant select on public.profiles to okt_ohne_konfig");
      await roh("revoke all on public.app_config from okt_ohne_konfig");
      await db.exec("alter table public.app_state enable row level security");
      await db.exec("create policy okt_ohne_konfig_alles on public.app_state to okt_ohne_konfig using (true) with check (true)");
    }, async () => {
      const vor = await etat();
      await db.exec("set role okt_ohne_konfig");
      let x;
      try { x = await jouer(ANWENDEN(), { sqlTuer: sqlSp, freigabe: true }); }
      finally { await db.exec("reset role"); }
      return { ...x, vor, nach: await etat() };
    });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/REFUS : app_config illisible pour okt_ohne_konfig/);
    expect(r.text).toMatch(/Rien n'est écrit/);
    expect(r.nach).toEqual(r.vor);
  });

  //  06.11 (relecture R6, « A » et « C ») : l'akteur NOMMÉ et la trace éprouvée AVANT toute écriture ;
  //  une trace qui manque quand même : fichier de secours, relecture et rapport, PUIS rc 1.
  //  Tour 3 (m-7) : « rien n'est écrit » se mesure DANS la transaction, AVANT le rollback (clés, versions,
  //  empreintes, event_log) — un état relu après le rollback ne prouverait rien.
  const staat = async () => ({ kv: await roh("select key, version, md5(value) as h from public.app_state order by key"), ev: (await roh("select count(*)::int as n from public.event_log"))[0].n });
  const unberuehrt = (aendern, argv, opts) => mitAenderung(aendern, async () => {
    const vor = await staat();
    const r = await jouer(argv, opts);
    return { ...r, vor, nach: await staat() };
  });
  const evAktion = async () => Object.fromEntries((await roh("select aktion, count(*)::int as n from public.event_log where aktion in ('mitarbeiter_angelegt', 'plan_woche_ersetzt', 'plan_positionen_umgeschluesselt') group by aktion")).map((z) => [z.aktion, z.n]));
  const neuGeplant = (text) => Number(/FICHES MITARBEITER À CRÉER \((\d+)\)/.exec(text)[1]);

  it("A · sans --akteur, ou un compte de test : rc 2, rien n'est écrit (mesuré avant le rollback)", async () => {
    const ohne = await unberuehrt(async () => {}, ANWENDEN().filter((a) => !a.startsWith("--akteur=")), { sqlTuer: sqlSp, freigabe: true });
    expect(ohne.code).toBe(2);
    expect(ohne.text).toMatch(/--akteur=<uuid> est obligatoire pour écrire/);
    expect(ohne.nach).toEqual(ohne.vor);
    const test = await unberuehrt(() => roh("update public.profiles set email = 'x@josan-test.invalid' where id = $1", [MASTER]), ANWENDEN(), { sqlTuer: sqlSp, freigabe: true });
    expect(test.code).toBe(2);
    expect(test.text).toMatch(/compte de test/);
    expect(test.nach).toEqual(test.vor);
  });

  it("A · la porte refuserait une trace (essai à blanc) : rc 2, AUCUNE photo, rien n'est écrit (mesuré avant le rollback)", async () => {
    const faux = async (w, q) => (/^do \$verlauf_probe\$/.test(q.trim()) ? (() => { throw new Error("verlauf_anhaengen : entrée trop longue"); })() : sqlSp(w, q));
    const r = await unberuehrt(async () => {}, ANWENDEN(), { sqlTuer: faux, freigabe: true });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/REFUS : la trace « .* » serait refusée par la porte du Verlauf .*Rien n'est écrit, aucune photo n'est posée/s);
    expect(r.nach).toEqual(r.vor);
    expect(r.nach.kv.filter((z) => z.key.startsWith("backup:woche-ersetzen:"))).toEqual(r.vor.kv.filter((z) => z.key.startsWith("backup:woche-ersetzen:")));
  });

  it("tour 3 (m-5) · sans JOSAN_SICHERUNG_DIR : rc 2 AVANT toute écriture (ni sauvegarde, ni photo)", async () => {
    const vorDir = process.env.JOSAN_SICHERUNG_DIR;
    const dateienVor = fs.readdirSync(dir).sort();
    delete process.env.JOSAN_SICHERUNG_DIR;
    try {
      const r = await unberuehrt(async () => {}, ANWENDEN(), { sqlTuer: sqlSp, freigabe: true });
      expect(r.code).toBe(2);
      expect(r.text).toMatch(/REFUS : JOSAN_SICHERUNG_DIR n'est pas posé/);
      expect(r.nach).toEqual(r.vor);
    } finally { process.env.JOSAN_SICHERUNG_DIR = vorDir; }
    expect(fs.readdirSync(dir).sort()).toEqual(dateienVor);
  });

  //  tour 4 (n-2, X5) : un dossier DANS le dépôt est refusé AVANT toute écriture (pas rattrapé plus tard par sicherungZiel, après les écritures).
  it("tour 4 (X5) · JOSAN_SICHERUNG_DIR dans le dépôt : rc 2 AVANT toute écriture (ni sauvegarde, ni photo)", async () => {
    const vorDir = process.env.JOSAN_SICHERUNG_DIR;
    const dateienVor = fs.readdirSync(dir).sort();
    process.env.JOSAN_SICHERUNG_DIR = join(process.cwd(), "scripts", "josan-sicherungen-banc");
    try {
      const r = await unberuehrt(async () => {}, ANWENDEN(), { sqlTuer: sqlSp, freigabe: true });
      expect(r.code).toBe(2);
      expect(r.text).toMatch(/REFUS : JOSAN_SICHERUNG_DIR désigne un dossier DANS le dépôt/);
      expect(r.nach).toEqual(r.vor);
    } finally { process.env.JOSAN_SICHERUNG_DIR = vorDir; }
    expect(fs.existsSync(join(process.cwd(), "scripts", "josan-sicherungen-banc"))).toBe(false);
    expect(fs.readdirSync(dir).sort()).toEqual(dateienVor);
  });

  it("A · 17 familles + 6 chat:konv (ref de 572 signes avant) : ref borné, la liste complète dans details ; la porte accepte ; le hash ne dépend pas de l'ordre (A5)", async () => {
    const familien = [...Array.from({ length: 17 }, (_, i) => `state:familie_${String(i).padStart(2, "0")}_positionen`),
      ...Array.from({ length: 6 }, (_, i) => `chat:konv:b_28-09-04-10-26_baustelle-mit-langem-namen-${i}_b${i}`)];
    const basis = { neueFiches: [], tag: TAG, klassor: "/x/klassor.xlsx", ausKlassor: { blatt: "KW 41" }, vorher: { kaesten: 2, schichten: 4 }, nachher: { kaesten: 2, schichten: 5 },
      photoKey: "backup:woche-ersetzen:x", recal: { familien: [], beiseiteNeu: false } };
    const spuren = verlaufSpuren({ ...basis, geplant: familien });
    const u = spuren.find((e) => e.aktion === "plan_positionen_umgeschluesselt");
    expect(JSON.stringify({ tags: [TAG], schluessel: familien }).length).toBeGreaterThan(REF_GRENZE);
    expect(u.ref).toEqual({ tags: [TAG], familien: 23, hash: expect.stringMatching(/^[0-9a-f]{12}$/) });
    expect(u.details.schluessel).toEqual([...familien].sort());
    //  A5 : le hash est celui de la liste TRIÉE, quel que soit l'ordre d'entrée, et se recalcule depuis details.
    const andersrum = verlaufSpuren({ ...basis, geplant: [...familien].reverse() }).find((e) => e.aktion === "plan_positionen_umgeschluesselt");
    expect(andersrum.ref.hash).toBe(u.ref.hash);
    expect(u.ref.hash).toBe(createHash("sha256").update(u.details.schluessel.join("\n")).digest("hex").slice(0, 12));
    const r = await mitAenderung(async () => {}, async () => {
      const porte = verlaufPorte(sqlSp, null);
      const p = await verlaufProbe(porte, MASTER, spuren);
      for (const e of spuren) await verlaufAnhaengen(porte, MASTER, e);
      return { p, n: (await roh("select count(*)::int as n from public.event_log where aktion = 'plan_positionen_umgeschluesselt'"))[0].n };
    });
    expect(r.p).toEqual({ ok: true });
    expect(r.n).toBe(1);
  });

  it("A · la trace manque APRÈS les écritures : secours HORS du dépôt (A7), SANS nom (m-5), relecture et rapport faits, PUIS rc 1", async () => {
    const faux = async (w, q) => (/^with c as materialized .* select public\.verlauf_anhaengen/s.test(q.trim()) ? [{ r: { neu: 0, bereits: 0 } }] : sqlSp(w, q));
    const r = await mitAenderung(async () => {}, () => jouer(ANWENDEN(), { sqlTuer: faux, freigabe: true }));
    expect(r.code, r.text).toBe(1);
    const notfall = /est gardée dans (\S+) :/.exec(r.text);
    expect(notfall).not.toBeNull();
    //  A7 : dans JOSAN_SICHERUNG_DIR, jamais dans le dépôt (ni le cwd).
    expect(notfall[1].startsWith(dir + sep)).toBe(true);
    expect(notfall[1].startsWith(process.cwd() + sep)).toBe(false);
    expect(notfall[1]).toMatch(/VERLAUF-SECOURS-staging-[0-9T-]+Z\.json$/);
    const roh1 = fs.readFileSync(notfall[1], "utf8");
    const n = JSON.parse(roh1);
    expect(n.spuren.map((e) => e.aktion)).toContain("plan_woche_ersetzt");
    expect(n.akteur).toBe(MASTER);
    //  m-5 : aucun nom, ni dans le fichier ni sur stderr ; la fiche créée par son id.
    const angelegt = n.spuren.filter((e) => e.aktion === "mitarbeiter_angelegt");
    expect(angelegt.length).toBe(neuGeplant(r.text));
    for (const e of angelegt) { expect(e.nachher).toBeNull(); expect(e.namenAus).toEqual({ quelle: "app:stammdaten", fiche: e.details.id, felder: ["nachher"] }); }
    for (const name of ["Kai Neuling", "Zora Erfunden", "Yann Probe"]) {
      expect(roh1).not.toContain(name);
      expect(r.out.filter((l) => l.startsWith("ERR ")).join("\n")).not.toContain(name);
    }
    expect(r.text).toMatch(/R6 recopiera depuis ce fichier : node scripts\/reparatur\/r6-verlauf-nachtragen\.mjs --welt=staging --aus-secours=/);
    expect(r.text).toMatch(/relu en base : version/);
    expect(r.text).toMatch(/Fait\. Rapport : /);
    expect(r.text.indexOf("Fait. Rapport")).toBeLessThan(r.text.lastIndexOf("ÉCHEC : la semaine est écrite, relue et rapportée"));
  });

  //  Tour 3 (MAJ-1) : APRÈS la photo, une écriture qui échoue (CAS en collision) ne sort plus avant les traces.
  const collision = (key) => async (w, q) => {
    if (new RegExp(`^update public\\.app_state set value = .* where key = '${key.replace(/[.]/g, "\\.")}' and version = \\d+ returning key$`, "s").test(q.trim())) {
      await sqlSp(w, `update public.app_state set version = version + 1 where key = '${key}'`);   // l'app écrit entre la vérification et le CAS
    }
    return sqlSp(w, q);
  };
  it("MAJ-1 · W5 : l'app écrit state:ist entre la vérification et le CAS → les traces de ce qui EST écrit (fiches comprises), relecture, rapport, PUIS rc 1", async () => {
    const r = await mitAenderung(async () => {}, async () => {
      const res = await jouer(ANWENDEN(), { sqlTuer: collision("state:ist"), freigabe: true });
      return { ...res, ev: await evAktion() };
    });
    expect(r.code, r.text).toBe(1);
    expect(r.text).toMatch(/ÉCHEC sur state:ist : COLLISION/);
    expect(r.ev.mitarbeiter_angelegt).toBe(neuGeplant(r.text));
    expect(r.ev.plan_woche_ersetzt).toBe(1);
    expect(r.text).toMatch(/relu en base : version/);
    const rapport = /Fait\. Rapport : (\S+)/.exec(r.text);
    expect(rapport).not.toBeNull();
    const rp = JSON.parse(fs.readFileSync(rapport[1], "utf8"));
    expect(rp.abbruch).toMatch(/COLLISION/);
    expect(rp.geschrieben).toMatchObject({ fiches: true, woche: true });
    expect(rp.spuren.map((e) => e.aktion)).toContain("mitarbeiter_angelegt");
    expect(r.text.indexOf("Fait. Rapport")).toBeLessThan(r.text.lastIndexOf("ÉCHEC : l'écriture s'est arrêtée après la photo"));
    expect(r.text).toMatch(/Traces de ce qui est écrit : \d+ posée\(s\)/);
  });

  it("MAJ-1 · le CAS de la semaine échoue APRÈS la création des fiches → mitarbeiter_angelegt posées, pas de plan_woche_ersetzt, relecture, rapport, PUIS rc 1", async () => {
    const r = await mitAenderung(async () => {}, async () => {
      const res = await jouer(ANWENDEN(), { sqlTuer: collision(`plan:week:${TAG}`), freigabe: true });
      return { ...res, ev: await evAktion() };
    });
    expect(r.code, r.text).toBe(1);
    expect(r.text).toMatch(/ÉCHEC sur plan:week:12\.10-18\.10\.26 : COLLISION.* fiche\(s\) SONT créées/);
    expect(r.ev.mitarbeiter_angelegt).toBe(neuGeplant(r.text));
    expect(r.ev.plan_woche_ersetzt).toBeUndefined();
    expect(r.ev.plan_positionen_umgeschluesselt).toBeUndefined();
    expect(r.text).toMatch(/relu en base : version/);
    expect(r.text).toMatch(/Fait\. Rapport : /);
    expect(r.text).toMatch(/ÉCHEC : l'écriture s'est arrêtée après la photo .*Écrit : fiches oui, semaine non, recalées 0\//);
  });

  it("MAJ-1 · collision ET trace refusée : le fichier de secours (traces de ce qui est écrit), relecture, rapport, PUIS rc 1", async () => {
    const faux = async (w, q) => (/^with c as materialized .* select public\.verlauf_anhaengen/s.test(q.trim()) ? [{ r: { neu: 0, bereits: 0 } }] : collision("state:ist")(w, q));
    const r = await mitAenderung(async () => {}, () => jouer(ANWENDEN(), { sqlTuer: faux, freigabe: true }));
    expect(r.code, r.text).toBe(1);
    const notfall = /est gardée dans (\S+) :/.exec(r.text);
    expect(notfall).not.toBeNull();
    const n = JSON.parse(fs.readFileSync(notfall[1], "utf8"));
    expect(n.spuren.filter((e) => e.aktion === "mitarbeiter_angelegt").length).toBe(neuGeplant(r.text));
    expect(n.spuren.map((e) => e.aktion)).toContain("plan_woche_ersetzt");
    expect(r.text).toMatch(/Fait\. Rapport : /);
    expect(r.text).toMatch(/Traces de ce qui est écrit : au fichier de secours/);
  });

  //  tour 4 (n-4b) : la relecture finale échoue APRÈS les écritures et les traces : pas de « Rien n'est écrit », le rapport, rc 1.
  it("n-4b · la relecture de la semaine tombe APRÈS les écritures et les traces : message juste, rapport (relFehler), rc 1", async () => {
    let gepostet = false;
    const faux = async (w, q) => {
      const t = q.trim();
      if (/^with c as materialized .* select public\.verlauf_anhaengen/s.test(t)) { const r = await sqlSp(w, q); gepostet = true; return r; }
      if (gepostet && t.includes(`where key = 'plan:week:${TAG}'`) && /^select value, version from/.test(t)) throw new Error("réseau coupé (banc)");
      return sqlSp(w, q);
    };
    const r = await mitAenderung(async () => {}, async () => {
      const res = await jouer(ANWENDEN(), { sqlTuer: faux, freigabe: true });
      return { ...res, ev: await evAktion() };
    });
    expect(r.code, r.text).toBe(1);
    expect(r.text).not.toMatch(/Rien n'est écrit/);
    expect(r.ev.plan_woche_ersetzt).toBe(1);
    expect(r.text).toMatch(/ATTENTION : la relecture de plan:week:12\.10-18\.10\.26 a échoué APRÈS les écritures \(réseau coupé \(banc\)\)/);
    const rapport = /Fait\. Rapport : (\S+)/.exec(r.text);
    expect(rapport).not.toBeNull();
    const rp = JSON.parse(fs.readFileSync(rapport[1], "utf8"));
    expect(rp.relFehler).toMatch(/réseau coupé/);
    expect(rp.kontrolle).toBe(null);
    expect(r.text).toMatch(/ÉCHEC : la semaine EST écrite et ses \d+ trace\(s\) sont posées au Verlauf, mais la relecture a échoué \(réseau coupé \(banc\)\)\. Rapport : \S+\. Relecture : node scripts\/dispo\/woche-ersetzen\.mjs --welt=staging --pruefen=\S+ --akteur=/);
  });

  it("--anwenden (déverrouillé pour le banc) avec un compte qui voit tout : écrit, photo posée", async () => {
    const r = await jouer(ANWENDEN(), { sqlTuer: sql, freigabe: true });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/visibilité : rôle .* voit toute la table/);
    expect(r.text).toMatch(/« Kai Neuling » \(id/);
    ts = /Photo backup:woche-ersetzen:(\S+) écrite/.exec(r.text)[1];
    expect((await wert("state:ist"))[`${TAG}_0_0_1`]).toEqual({ von: "06:00", bis: "15:00" });
    expect((await wert(`backup:okt-umschluesseln:${TAG}`)).eintraege.length).toBeGreaterThan(0);
    //  06.11 (R6) : les traces PAR LA PORTE (verlauf_anhaengen → event_log, que l'app lit), au nom du profil master ;
    //  le texte de state:eventlog n'est PAS réécrit.
    const ev = await roh("select aktion, akteur::text as akteur from public.event_log where aktion in ('mitarbeiter_angelegt', 'plan_woche_ersetzt', 'plan_positionen_umgeschluesselt') order by am, aktion");
    expect([...new Set(ev.map((e) => e.aktion))].sort()).toEqual(["mitarbeiter_angelegt", "plan_positionen_umgeschluesselt", "plan_woche_ersetzt"]);
    expect(ev.filter((e) => e.aktion === "plan_woche_ersetzt")).toHaveLength(1);
    //  Une trace « mitarbeiter_angelegt » PAR fiche créée (le plan les compte).
    const neu = Number(/FICHES MITARBEITER À CRÉER \((\d+)\)/.exec(r.text)[1]);
    expect(neu).toBeGreaterThan(0);
    expect(ev.filter((e) => e.aktion === "mitarbeiter_angelegt")).toHaveLength(neu);
    expect(new Set(ev.map((e) => e.akteur))).toEqual(new Set([MASTER]));
    expect(await roh("select 1 from public.app_state where key = 'state:eventlog'")).toEqual([]);
  });

  it("--pruefen juste après : 0 écart, et il n'écrit rien", async () => {
    const journal = [];
    const vorher = await roh("select key, version from public.app_state order by key");
    const r = await jouer(["--welt=staging", `--pruefen=${ts}`, `--klassor=${xlsx}`], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/PRÜFUNG .* : 0 écart/);
    expect(r.text).toMatch(/plan_woche_lesen/);
    expect(r.text).toMatch(/kv_tabellen_lesen : .*state:ist=tabellen/);
    expect(r.text).toMatch(/mises de côté cherchées dans backup:okt-umschluesseln:12\.10-18\.10\.26 : [1-9]/);
    expect(journal.filter((q) => /^\s*(update|insert|delete)\b/i.test(q) || /plan_woche_schreiben/.test(q))).toEqual([]);
    expect(await roh("select key, version from public.app_state order by key")).toEqual(vorher);
  });

  it("--pruefen avec un compte qui ne voit pas toute la table : refus, rien n'est comparé", async () => {
    await db.exec("create policy okt_alles on public.app_state to okt_sans_bypass using (true) with check (true)");
    await db.exec("set role okt_sans_bypass");
    let r;
    try { r = await jouer(["--welt=staging", `--pruefen=${ts}`, `--klassor=${xlsx}`], { sqlTuer: sql }); }
    finally { await db.exec("reset role"); await db.exec("drop policy okt_alles on public.app_state"); }
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/REFUS : le rôle okt_sans_bypass ne prouve pas/);
    expect(r.text).not.toMatch(/PRÜFUNG backup/);
  });

  it("--pruefen refuse --anwenden et --lesen-aus", async () => {
    expect((await jouer(["--welt=staging", `--pruefen=${ts}`, `--klassor=${xlsx}`, "--anwenden", `--akteur=${MASTER}`], { sqlTuer: sql, freigabe: true })).code).toBe(2);
    expect((await jouer(["--welt=staging", `--pruefen=${ts}`, `--klassor=${xlsx}`, "--lesen-aus=x.json"], { sqlTuer: sql })).code).toBe(2);
  });

  const pruefen = () => jouer(["--welt=staging", `--pruefen=${ts}`, `--klassor=${xlsx}`], { sqlTuer: sql });

  it("une case du KV qui diffère du classeur : listée", async () => {
    const r = await mitAenderung(async () => {
      const w = await wert(`plan:week:${TAG}`);
      const s = JSON.stringify(w).replace("Kunde Probe", "Kunde Falsch");
      await setzen(`plan:week:${TAG}`, JSON.parse(s));
    }, pruefen);
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/plan:week:12\.10-18\.10\.26 \(KV\).*kunde/);
  });

  it("les tables qui diffèrent du KV : listées (plan_woche_lesen)", async () => {
    const r = await mitAenderung(async () => { expect((await planTabellenSchreiben(sql, null, TAG, ALT, MASTER)).ok).toBe(true); }, pruefen);
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/\(plan_woche_lesen\)/);
  });

  it("un magasin recalé revenu à l'ancienne position : listé, par le KV et par kv_tabellen_lesen", async () => {
    const r = await mitAenderung(async () => {
      const ist = await wert("state:ist");
      ist[`${TAG}_0_0_0`] = ist[`${TAG}_0_0_1`]; delete ist[`${TAG}_0_0_1`];
      await setzen("state:ist", ist);
    }, pruefen);
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/state:ist \(KV\)/);
    expect(r.text).toMatch(/state:ist \(kv_tabellen_lesen\)/);
  });

  it("une entrée mise de côté absente de backup:okt-umschluesseln : listée", async () => {
    const r = await mitAenderung(async () => {
      const b = await wert(`backup:okt-umschluesseln:${TAG}`);
      await setzen(`backup:okt-umschluesseln:${TAG}`, { ...b, eintraege: [] });
    }, pruefen);
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/mise de côté absente de backup:okt-umschluesseln:12\.10-18\.10\.26 : state:ist/);
  });

  it("un magasin recalé réécrit à l'identique depuis : sa version le dit", async () => {
    const r = await mitAenderung(async () => { await setzen("state:ist", await wert("state:ist")); }, pruefen);
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/state:ist : version 3, attendue 2/);
  });

  it("une clé lue hors du plan qui a bougé : listée (version d'avant contre version d'après)", async () => {
    const r = await mitAenderung(async () => { await setzen("state:msgs", [{ id: "g1", text: "Einsatzplan" }, { id: "g2", text: "neu" }]); }, pruefen);
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/state:msgs : hors du plan, a bougé \(version 1 → 2\)/);
  });

  it("un classeur qui n'est pas celui de l'écriture : refus", async () => {
    const autre = join(dir, "autre.xlsx"); klassor(autre); fs.appendFileSync(autre, Buffer.from([0]));
    const r = await jouer(["--welt=staging", `--pruefen=${ts}`, `--klassor=${autre}`], { sqlTuer: sql });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/n'est pas celui de l'écriture/);
  });
});
