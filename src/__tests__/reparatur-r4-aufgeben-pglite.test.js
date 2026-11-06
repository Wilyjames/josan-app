// ============================================================
//  R4, DÉCISION DU COORDINATEUR (06.11.2026) — L'ABANDON. On NE finit PAS la
//  suppression : les audits ouverts nommés reçoivent une marque
//  « abandonné » (date, profil, motif), les lignes kaskaden de leur cascade
//  une marque details.aufgegeben, et une ligne au Verlauf. AUCUNE
//  suppression, aucun DELETE, aucun chantier touché. Garde CAS, photo
//  relue, essai à blanc par défaut, --akteur, verrou. L'outil ENTIER sur
//  PGlite, toutes migrations. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { main, R4_ABFRAGEN } from "../../scripts/reparatur/r4-loeschaudit.mjs";
import { nurLesend } from "../../scripts/reparatur/_rahmen.mjs";
import { r4AufgebenPlan, r4Bericht } from "../lib/reparatur/r4Audit.js";

const MASTER = "00000000-0000-4000-8000-00000000d401";
let db, dir;
const AK = `--akteur=${MASTER}`;
const sql = async (_w, q) => (await db.query(q)).rows;
const roh = async (q, p) => (await db.query(q, p)).rows;
async function jouer(argv, opts) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  let code;
  try { code = await main(argv, opts); } finally { log.mockRestore(); err.mockRestore(); }
  return { code, text: out.join("\n") };
}
async function mitAenderung(aendern, fn) { await db.exec("begin"); try { await aendern(); return await fn(); } finally { await db.exec("rollback"); } }

const KB = "baustelle_geloescht:probe-bruchsal", KN = "baustelle_geloescht:probe-ohne", KO = "baustelle_geloescht:probe-offen", KZ = "baustelle_geloescht:probe-zu";
const KS = "baustelle_geloescht:probe-geteilt", KT = "baustelle_geloescht:probe-tabelle-offen";
const AUDIT = [
  { id: "a1", baustelle: "( PROBE ) Bruchsal", baustellen: ["( probe ) bruchsal", "( PROBE ) Bruchsal"], wer: "Erfunden", kaskade: KB, tabellenOffen: true, wiederaufnahme: false, ts: "2026-10-16T17:07:22.872Z" },
  { id: "a2", baustelle: "( probe ) bruchsal", baustellen: ["( probe ) bruchsal"], wer: "Erfunden", kaskade: KB, tabellenOffen: true, wiederaufnahme: true, wiederaufnahmeVersuche: 12, ts: "2026-10-27T09:10:39.939Z" },
  { id: "a3", baustelle: "Probe Zu", baustellen: ["Probe Zu"], wer: "Erfunden", kaskade: KZ, tabellenOffen: false, ts: "2026-10-20T08:00:00.000Z" },
  { id: "a4", baustelle: "Probe Offen", baustellen: ["Probe Offen"], wer: "Erfunden", kaskade: KO, tabellenOffen: true, ts: "2026-10-21T08:00:00.000Z" },
  { id: "a5", baustellen: [], wer: "Erfunden", kaskade: KN, tabellenOffen: true, ts: "2026-10-30T08:49:44.656Z" },
  //  a6 et a7 partagent la cascade KS ; a8 ne nomme aucune cascade ; a9 : cascade ouverte en TABLE seulement (journal fermé).
  { id: "a6", baustellen: ["Probe Geteilt"], wer: "Erfunden", kaskade: KS, tabellenOffen: true, ts: "2026-10-22T08:00:00.000Z" },
  { id: "a7", baustellen: ["Probe Geteilt"], wer: "Erfunden", kaskade: KS, tabellenOffen: true, ts: "2026-10-23T08:00:00.000Z" },
  { id: "a8", baustellen: ["Probe Ohne Kaskade"], wer: "Erfunden", tabellenOffen: true, ts: "2026-10-24T08:00:00.000Z" },
  { id: "a9", baustellen: ["Probe Tabelle Offen"], wer: "Erfunden", kaskade: KT, tabellenOffen: true, ts: "2026-10-25T08:00:00.000Z" },
];
const JOURNAL = [{ id: KO, art: "baustelle_geloescht", offen: true, versuche: 2 }, { id: KN, art: "baustelle_geloescht", offen: false, beendetAm: "2026-10-30T09:12:46.853Z" },
  { id: KT, art: "baustelle_geloescht", offen: false, beendetAm: "2026-10-25T09:00:00.000Z" }];
const GRUND = "--grund=Excel d'octobre écrit en prod : le chantier reste (décision du coordinateur)";
const ARGS = ["--aufgeben", "--welt=staging", "--audits=a1,a2,a5", GRUND];
const audit = async () => JSON.parse((await roh("select value from public.app_state where key = 'state:baustelle_delete_audit'"))[0].value);
const version = async (k) => Number((await roh("select version from public.app_state where key = $1", [k]))[0].version);
async function zaehlen() {
  const tabs = (await roh("select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by table_name")).map((x) => x.table_name);
  const out = {};
  for (const t of tabs) out[t] = Number((await roh(`select count(*)::int as n from public."${t}"`))[0].n);
  return out;
}
const keineWeniger = (vor, nach) => Object.keys(vor).filter((t) => (nach[t] ?? 0) < vor[t]);

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "rep-r4a-"));
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'm@r4a.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'm@r4a.test', 'disposition', 'master', true)", [MASTER]);
  //  Comme en prod (06.11, lu) : le miroir rest_kv_eintraege allumé et rempli (29 = 29), les lignes kv_zeilen remplies.
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"baustelle_delete_audit": "an"}'::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`);
  await roh("insert into public.app_state (key, value, version) values ('state:baustelle_delete_audit', '[]', 3) on conflict (key) do update set value = '[]', version = 3");
  await roh("update public.app_state set value = $1, version = 4 where key = 'state:baustelle_delete_audit'", [JSON.stringify(AUDIT)]);
  //  Comme en prod (29 lignes pour 29 entrées) : le miroir en lignes de l'audit est rempli.
  await roh("select public.kv_zeilen_rueckfuellen('baustelle_delete_audit', true)");
  //  …et le chemin par lignes allumé (prod et staging, 06.11 : schreib_zeile_an = true).
  await roh(`insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.baustelle_delete_audit": "ein"}'::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`);
  await roh("insert into public.app_state (key, value, version) values ('state:kaskade_journal', $1, 9) on conflict (key) do update set value = excluded.value, version = 9", [JSON.stringify(JOURNAL)]);
  await roh("insert into public.app_state (key, value, version) values ('state:eventlog', '[]', 1) on conflict (key) do update set value = '[]', version = 1");
  //  La cascade de Bruchsal : fermée en table SANS date (28 essais), comme en prod.
  await roh(`insert into public.kaskaden (kaskade_id, art, offen, versuche, beendet_am, ziele, details) values
    ($1, 'baustelle_geloescht', false, 28, null, '{probe bruchsal}', '{"x": 1}'),
    ($2, 'baustelle_geloescht', false, 2, now(), '{probe ohne}', null),
    ($3, 'baustelle_geloescht', true, 2, null, '{probe offen}', null),
    ($4, 'baustelle_geloescht', false, 1, now(), '{probe zu}', null),
    ($5, 'baustelle_geloescht', false, 1, now(), '{probe geteilt}', null),
    ($6, 'baustelle_geloescht', true, 1, null, '{probe tabelle offen}', null)`, [KB, KN, KO, KZ, KS, KT]);
  await roh("insert into public.baustellen (name) values ('( PROBE ) Bruchsal'), ('( probe ) bruchsal'), ('Probe Offen')");
}, 600000);
afterAll(async () => { await db?.close(); rmSync(dir, { recursive: true, force: true }); });

describe("R4 · l'abandon : une marque, aucune suppression", { timeout: 600000 }, () => {
  let ts;
  it("pur : nommés et ouverts → à marquer ; fermé, inconnu, cascade ouverte → refus ; déjà marqué → rien", () => {
    const k = [{ id: "kb", kaskade_id: KB, offen: false }, { id: "ko", kaskade_id: KO, offen: true }, { id: "kn", kaskade_id: KN, offen: false, aufgegeben: true }];
    const p = r4AufgebenPlan({ audit: AUDIT, journal: JOURNAL, kaskaden: k, ids: ["a1", "a2", "a5"] });
    expect(p.faelle.map((f) => [f.id, f.kaskadenZeilen])).toEqual([["a1", ["kb"]], ["a2", ["kb"]], ["a5", []]]);
    expect(p.fehler).toEqual([]);
    const f = r4AufgebenPlan({ audit: AUDIT, journal: JOURNAL, kaskaden: k, ids: ["a3", "a4", "zz"] });
    expect(f.fehler).toEqual([expect.stringMatching(/^a3 : l'audit n'est pas ouvert/), expect.stringMatching(/^a4 : la cascade .* est encore OUVERTE \(1 ligne\(s\) kaskaden, 1 entrée/), expect.stringMatching(/^zz : 0 entrée/)]);
    const s = r4AufgebenPlan({ audit: [{ ...AUDIT[0], aufgegeben: true }], journal: [], kaskaden: [], ids: ["a1"] });
    expect(s.schon).toEqual(["a1"]);
    expect(r4Bericht({ audit: [{ ...AUDIT[0], aufgegeben: true, aufgegebenGrund: "g" }, AUDIT[1]], journal: [], kaskaden: [], baustellen: [] }).offen.map((o) => o.id)).toEqual(["a2"]);
  });

  it("l'essai à blanc (par défaut) : 3 audits à marquer, chantiers NON supprimés, rien n'est écrit, `wer` jamais imprimé", async () => {
    const vor = await roh("select key, version from public.app_state order by key"), k = await roh("select to_jsonb(k) as r from public.kaskaden k order by id");
    const journal = [];
    const r = await jouer([...ARGS, "--erwartet=3"], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/✗→✓ a1 · cascade baustelle_geloescht:probe-bruchsal · chantiers \( probe \) bruchsal, \( PROBE \) Bruchsal \(NON supprimés\) · lignes kaskaden à marquer : [0-9a-f-]{36}/);
    expect(r.text).toMatch(/✗→✓ a5 · .* lignes kaskaden à marquer : [0-9a-f-]{36}/);
    expect(r.text).toMatch(/3 audit\(s\) à marquer « abandonné » ; aucune suppression\. Rien n'a été écrit \(essai à blanc\)/);
    expect(r.text).not.toMatch(/Erfunden/);
    expect(journal.every((q) => nurLesend(q))).toBe(true);
    expect(await roh("select key, version from public.app_state order by key")).toEqual(vor);
    expect(await roh("select to_jsonb(k) as r from public.kaskaden k order by id")).toEqual(k);
  });

  it("refus nommés : cascade encore ouverte, audit fermé, id inconnue ; --audits, --grund, --erwartet obligatoires et exacts", async () => {
    const o = await jouer(["--aufgeben", "--welt=staging", "--audits=a1,a4", GRUND, "--erwartet=2"], { sqlTuer: sql });
    expect(o.code).toBe(2);
    expect(o.text).toMatch(/! a4 : la cascade baustelle_geloescht:probe-offen est encore OUVERTE/);
    expect(o.text).toMatch(/REFUS : 1 audit\(s\) nommé\(s\) ne se laissent pas abandonner/);
    expect((await jouer(["--aufgeben", "--welt=staging", "--audits=a3", GRUND, "--erwartet=1"], { sqlTuer: sql })).text).toMatch(/a3 : l'audit n'est pas ouvert/);
    expect((await jouer(["--aufgeben", "--welt=staging", "--audits=zz", GRUND, "--erwartet=1"], { sqlTuer: sql })).text).toMatch(/zz : 0 entrée/);
    expect((await jouer(["--aufgeben", "--welt=staging", GRUND, "--erwartet=1"], { sqlTuer: sql })).text).toMatch(/--audits=<id,id,…> est obligatoire/);
    expect((await jouer(["--aufgeben", "--welt=staging", "--audits=a1", "--erwartet=1"], { sqlTuer: sql })).text).toMatch(/--grund=.* est obligatoire/);
    expect((await jouer(ARGS, { sqlTuer: sql })).text).toMatch(/--erwartet=<n> est obligatoire/);
    expect((await jouer([...ARGS, "--erwartet=2"], { sqlTuer: sql })).text).toMatch(/3 audit\(s\) à marquer, --erwartet=2/);
    //  Le rapport seul, sans --aufgeben, n'écrit toujours pas.
    expect((await jouer(["--welt=staging", "--anwenden"], { sqlTuer: sql, freigabe: true })).text).toMatch(/R4 ne fait que lire ; seul l'abandon/);
  });

  it("verrouillé dans le code (refus avant toute requête) ; --akteur obligatoire ; essai à blanc depuis fichier identique", async () => {
    const journal = [];
    const r = await jouer([...ARGS, "--erwartet=3", "--anwenden", AK], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/REPARATUR_FREIGEGEBEN = false/);
    expect(journal).toEqual([]);
    expect((await jouer([...ARGS, "--erwartet=3", "--anwenden"], { sqlTuer: sql, freigabe: true })).text).toMatch(/--akteur=<uuid> est obligatoire/);
    const daten = {};
    for (const [k, q] of Object.entries(R4_ABFRAGEN)) daten[k] = await sql(null, q);
    const f = join(dir, "r4a.json"); writeFileSync(f, JSON.stringify(daten));
    const a = await jouer([...ARGS, "--erwartet=3", `--lesen-aus=${f}`]);
    const b = await jouer([...ARGS, "--erwartet=3"], { sqlTuer: sql });
    const plan = (t) => t.split("\n").filter((l) => !/^argv :|ESSAI À BLANC/.test(l));
    expect(a.code).toBe(0);
    expect(plan(a.text)).toEqual(plan(b.text));
    expect((await jouer([...ARGS, "--erwartet=3", `--lesen-aus=${f}`, "--anwenden", AK], { freigabe: true })).code).toBe(2);
  });

  it("CAS par entrée (porte de l'app) : une entrée nommée a bougé entre le plan et l'écriture → arrêt, rien n'est marqué", async () => {
    const tuer = async (w, q) => {
      if (q.includes("kv_zeilen_setzen")) {
        const l = (await audit()).map((x) => (x.id === "a2" ? { ...x, wiederaufnahmeVersuche: 13 } : x));
        await roh("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
        await roh(`select public.kv_zeilen_setzen('state:baustelle_delete_audit', $1::jsonb)`, [JSON.stringify([{ teil: "", id: "a2", alt: AUDIT[1], neu: JSON.stringify(l.find((x) => x.id === "a2")) }])]);
      }
      return sql(w, q);
    };
    const r = await mitAenderung(async () => {}, () => jouer([...ARGS, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ARRÊT : state:baustelle_delete_audit : kv_zeilen_setzen refuse \(.*konflikt.*\)\. Rien n'est marqué/);
  });

  it("CAS de la ligne kaskaden : elle bouge entre la photo et sa marque → arrêt, et c'est dit (l'audit est marqué)", async () => {
    const tuer = async (w, q) => {
      if (/^update public\.kaskaden set details/.test(q.trim())) await roh("update public.kaskaden set versuche = versuche + 1 where kaskade_id = $1", [KB]);
      return sql(w, q);
    };
    const r = await mitAenderung(async () => {}, () => jouer([...ARGS, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ARRÊT : la ligne kaskaden [0-9a-f-]{36} a bougé ou est ouverte \(CAS\)\. L'audit EST marqué/);
  });

  it("le texte écrit mais une ligne kv_zeilen sans la marque : ÉCHEC (l'app lit les lignes)", async () => {
    const tuer = async (w, q) => {
      const r = await sql(w, q);
      if (q.includes("kv_zeilen_setzen")) {
        await db.exec("set local session_replication_role = replica");
        await roh("update public.kv_zeilen set daten = daten - 'aufgegeben' where schluessel = 'state:baustelle_delete_audit' and eintrag_id = 'a5'");
        await db.exec("set local session_replication_role = origin");
      }
      return r;
    };
    const r = await mitAenderung(async () => {}, () => jouer([...ARGS, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ÉCHEC : la ligne kv_zeilen de a5 ne porte pas la marque/);
  });

  it("une écriture qui ne se pose pas : ÉCHEC à la relecture", async () => {
    const tuer = async (w, q) => (q.includes("kv_zeilen_setzen") ? [{ r: { ok: true } }] : sql(w, q));
    const r = await mitAenderung(async () => {}, () => jouer([...ARGS, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ÉCHEC : state:baustelle_delete_audit ne se relit pas comme écrite \(version 4, attendue 5\)/);
  });

  //  06.11 — relecture adverse du coordinateur : les cas qui gardaient M4a et M4b, et les mineurs.
  it("M4a · une cascade ouverte en TABLE seulement (journal fermé) : refus", async () => {
    const r = await jouer(["--aufgeben", "--welt=staging", "--audits=a9", GRUND, "--erwartet=1"], { sqlTuer: sql });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/a9 : la cascade baustelle_geloescht:probe-tabelle-offen est encore OUVERTE \(1 ligne\(s\) kaskaden, 0 entrée/);
  });

  it("une cascade partagée avec un audit ouvert NON nommé : ses lignes kaskaden restent sans marque, et c'est dit ; nommés tous les deux : marquée", async () => {
    const r = await jouer(["--aufgeben", "--welt=staging", "--audits=a6", GRUND, "--erwartet=1"], { sqlTuer: sql });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/a6 · .* lignes kaskaden à marquer : aucune \(la cascade est aussi celle de l'audit ouvert NON nommé a7 : ses lignes restent sans marque\)/);
    const deux = await jouer(["--aufgeben", "--welt=staging", "--audits=a6,a7", GRUND, "--erwartet=2"], { sqlTuer: sql });
    expect(deux.text).toMatch(/a6 · .* lignes kaskaden à marquer : [0-9a-f-]{36}/);
  });

  it("un audit SANS cascade : refusé ; nommé aussi dans --ohne-kaskade : accepté, et c'est dit", async () => {
    const r = await jouer(["--aufgeben", "--welt=staging", "--audits=a8", GRUND, "--erwartet=1"], { sqlTuer: sql });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/a8 : l'audit ne nomme aucune cascade — rien à contrôler ; le nommer aussi dans --ohne-kaskade=a8/);
    const ok = await jouer(["--aufgeben", "--welt=staging", "--audits=a8", "--ohne-kaskade=a8", GRUND, "--erwartet=1"], { sqlTuer: sql });
    expect(ok.code, ok.text).toBe(0);
    expect(ok.text).toMatch(/a8 · cascade AUCUNE \(nommé dans --ohne-kaskade\)/);
  });

  it("une cascade ROUVERTE entre le plan et l'écriture (nouvelle ligne kaskaden) : arrêt, rien n'est marqué", async () => {
    let n = 0;
    const tuer = async (w, q) => {
      if (/^select kaskade_id from public\.kaskaden where offen/.test(q.trim()) && ++n === 1) await roh("insert into public.kaskaden (kaskade_id, art, offen, versuche, ziele) values ($1, 'baustelle_geloescht', true, 1, '{probe bruchsal}')", [KB]);
      return sql(w, q);
    };
    const r = await mitAenderung(async () => {}, async () => {
      const x = await jouer([...ARGS, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true });
      expect((await audit()).some((a) => a.aufgegeben)).toBe(false);
      return x;
    });
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ARRÊT : cascade rouverte depuis le plan \(baustelle_geloescht:probe-bruchsal\)\. Rien n'est marqué/);
  });

  it("M4b · la ligne kaskaden s'OUVRE entre la photo et sa marque (même updated_at) : l'UPDATE la refuse ; arrêt avec la commande de retour", async () => {
    const tuer = async (w, q) => {
      if (/^update public\.kaskaden set details/.test(q.trim())) {
        await db.exec("set local session_replication_role = replica");
        await roh("update public.kaskaden set offen = true, beendet_am = null where kaskade_id = $1", [KB]);
        await db.exec("set local session_replication_role = origin");
      }
      return sql(w, q);
    };
    const r = await mitAenderung(async () => {}, () => jouer([...ARGS, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ARRÊT : la ligne kaskaden [0-9a-f-]{36} a bougé ou est ouverte \(CAS\)\. L'audit EST marqué\. Photo backup:daten-reparatur:r4:\S+\. Retour : node scripts\/reparatur\/r4-loeschaudit\.mjs --welt=staging --zurueck=\S+ --akteur=/);
  });

  it("la trace au Verlauf manque (verlauf_anhaengen refuse) : ÉCHEC rc 1, en disant que les marques sont posées et comment revenir", async () => {
    const tuer = async (w, q) => (q.includes("verlauf_anhaengen") ? (() => { throw new Error("42501 refus simulé"); })() : sql(w, q));
    const r = await mitAenderung(async () => {}, () => jouer([...ARGS, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ÉCHEC : la trace « baustelle_loeschung_aufgegeben » au Verlauf manque \(verlauf_anhaengen : 42501 refus simulé\)\. Les marques SONT posées\. Photo .* Retour : /);
  });

  it("--anwenden (déverrouillé pour le banc) : les marques, le Verlauf ; AUCUNE ligne de moins dans AUCUNE table ; chantiers et a3 a4 intacts", async () => {
    const nVor = await zaehlen(), avant = await audit(), bst = await roh("select to_jsonb(b) as r from public.baustellen b order by id");
    const kVor = await roh("select id::text as id, to_jsonb(k) - 'updated_at' - 'details' as r, details from public.kaskaden k order by id");
    const r = await jouer([...ARGS, "--erwartet=3", "--anwenden", AK], { sqlTuer: sql, freigabe: true });
    expect(r.code, r.text).toBe(0);
    expect(r.text).not.toMatch(/Erfunden|ATTENTION/);
    ts = /--pruefen=(\S+)/.exec(r.text)[1];
    expect(r.text).toMatch(/Relecture : node scripts\/reparatur\/r4-loeschaudit\.mjs --welt=staging --pruefen=/);
    const nach = await audit();
    for (const id of ["a1", "a2", "a5"]) {
      const a = nach.find((x) => x.id === id), v = avant.find((x) => x.id === id);
      expect(a).toEqual({ ...v, aufgegeben: true, aufgegebenAm: expect.any(String), aufgegebenVon: MASTER, aufgegebenGrund: expect.stringMatching(/^Excel d'octobre/) });
      expect(a.tabellenOffen).toBe(true);
    }
    for (const id of ["a3", "a4", "a6", "a7", "a8", "a9"]) expect(nach.find((x) => x.id === id)).toEqual(avant.find((x) => x.id === id));
    expect(await version("state:baustelle_delete_audit")).toBe(5);
    //  Le miroir en lignes (kv_zeilen, domaine baustelle_delete_audit) suit la marque.
    const kz = await roh("select eintrag_id, daten from public.kv_zeilen where schluessel = 'state:baustelle_delete_audit' order by eintrag_id");
    expect(kz.map((z) => [z.eintrag_id, z.daten && z.daten.aufgegeben === true])).toEqual([["a1", true], ["a2", true], ["a3", false], ["a4", false], ["a5", true], ["a6", false], ["a7", false], ["a8", false], ["a9", false]]);
    //  Les lignes kaskaden : la marque dans details pour Bruchsal et « ohne » ; rien d'autre ne bouge.
    const kNach = await roh("select id::text as id, kaskade_id, to_jsonb(k) - 'updated_at' - 'details' as r, details from public.kaskaden k order by id");
    for (const k of kNach) {
      const v = kVor.find((x) => x.id === k.id);
      expect(k.r).toEqual(v.r);
      if ([KB, KN].includes(k.kaskade_id)) expect(k.details).toEqual({ ...(v.details || {}), aufgegeben: { am: expect.any(String), von: MASTER, grund: expect.stringMatching(/^Excel/) } });
      else expect(k.details).toEqual(v.details);
    }
    expect(keineWeniger(nVor, await zaehlen())).toEqual([]);
    expect(await roh("select to_jsonb(b) as r from public.baustellen b order by id")).toEqual(bst);
    //  La trace : dans event_log, par verlauf_anhaengen, au nom du profil --akteur ; le texte de state:eventlog n'est PAS réécrit.
    const ev = await roh("select akteur::text as akteur, ref_text, grund from public.event_log where aktion = 'baustelle_loeschung_aufgegeben'");
    expect(ev).toHaveLength(1);
    expect(ev[0].akteur).toBe(MASTER);
    expect(JSON.parse(ev[0].ref_text).audits).toEqual(["a1", "a2", "a5"]);
    expect(await version("state:eventlog")).toBe(1);
    //  Le miroir rest_kv_eintraege suit la marque.
    const sp = await roh("select eintrag_id, daten from public.rest_kv_eintraege where quelle = 'state:baustelle_delete_audit' order by eintrag_id");
    expect(sp.filter((z) => z.daten.aufgegeben === true).map((z) => z.eintrag_id)).toEqual(["a1", "a2", "a5"]);
    //  Le rapport ne les compte plus comme ouverts.
    const b = await jouer(["--welt=staging"], { sqlTuer: sql });
    expect(b.text).toMatch(/AUDITS OUVERTS \(tabellenOffen\) : 5 · ABANDONNÉS \(marqués\) : 3/);
  });

  it("--pruefen : 0 écart (la relecture imprimée se joue) ; une colonne kaskaden ou un chantier qui bouge : listé", async () => {
    const ok = await jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql });
    expect(ok.code, ok.text).toBe(0);
    expect(ok.text).toMatch(/\(abandon\) : 0 écart\(s\) \(3 audit\(s\), 2 ligne\(s\) kaskaden\)/);
    const k = await mitAenderung(() => roh("update public.kaskaden set versuche = versuche + 1 where kaskade_id = $1", [KB]), () => jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql }));
    expect(k.code).toBe(1);
    expect(k.text).toMatch(/kaskaden [0-9a-f-]{36} : une colonne hors details a bougé/);
    const b = await mitAenderung(async () => { await db.exec("set local session_replication_role = replica"); await roh("delete from public.baustellen where name = '( PROBE ) Bruchsal'"); }, () => jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql }));
    expect(b.code).toBe(1);
    expect(b.text).toMatch(/chantier « \( probe \) bruchsal » : 2 ligne\(s\) en table à l'abandon, 1 maintenant/);
    const a = await mitAenderung(async () => {
      const l = (await audit()).map((x) => (x.id === "a2" ? { ...x, aufgegebenGrund: "autre" } : x));
      await roh("update public.app_state set value = $1 where key = 'state:baustelle_delete_audit'", [JSON.stringify(l)]);
    }, () => jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql }));
    expect(a.code).toBe(1);
    expect(a.text).toMatch(/a2 : l'entrée n'est pas celle d'avant \+ la marque/);
    const z = await mitAenderung(async () => {
      await db.exec("set local session_replication_role = replica");
      await roh("update public.kv_zeilen set daten = daten - 'aufgegeben' where schluessel = 'state:baustelle_delete_audit' and eintrag_id = 'a5'");
    }, () => jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql }));
    expect(z.code).toBe(1);
    expect(z.text).toMatch(/a5 : la ligne kv_zeilen ne suit pas/);
  });

  it("--pruefen : une ligne kv_zeilen ou du miroir ABSENTE est un écart", async () => {
    const z = await mitAenderung(async () => {
      await db.exec("set local session_replication_role = replica");
      await roh("delete from public.kv_zeilen where schluessel = 'state:baustelle_delete_audit' and eintrag_id = 'a1'");
      await roh("delete from public.rest_kv_eintraege where quelle = 'state:baustelle_delete_audit' and eintrag_id = 'a2'");
    }, () => jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql }));
    expect(z.code).toBe(1);
    expect(z.text).toMatch(/a1 : aucune ligne kv_zeilen/);
    expect(z.text).toMatch(/a2 : aucune ligne du miroir rest_kv_eintraege/);
  });

  it("rejoué : déjà abandonnés, rien à marquer", async () => {
    const r = await jouer([...ARGS, "--erwartet=0"], { sqlTuer: sql });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/= a1 : déjà abandonné/);
  });

  it("le retour ne touche pas ce qui a bougé depuis (details d'une ligne kaskaden changé) : rc 1, nommé", async () => {
    const r = await mitAenderung(() => roh("update public.kaskaden set details = details || '{\"y\": 2}'::jsonb where kaskade_id = $1", [KB]),
      async () => {
        const x = await jouer(["--welt=staging", `--zurueck=${ts}`, "--anwenden", AK], { sqlTuer: sql, freigabe: true });
        expect((await roh("select details from public.kaskaden where kaskade_id = $1", [KB]))[0].details).toMatchObject({ x: 1, y: 2, aufgegeben: expect.any(Object) });
        return x;
      });
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/NON touchés, ils ont bougé depuis : kaskaden [0-9a-f-]{36}/);
  });

  it("le RETOUR (--zurueck) : verrouillé ; puis les audits et les lignes kaskaden reprennent leur forme d'avant, trace au Verlauf ; le plan les propose de nouveau", async () => {
    expect((await jouer(["--welt=staging", `--zurueck=${ts}`, "--anwenden", AK], { sqlTuer: sql })).text).toMatch(/REPARATUR_FREIGEGEBEN = false/);
    expect((await jouer(["--welt=staging", `--zurueck=${ts}`, AK], { sqlTuer: sql, freigabe: true })).text).toMatch(/--zurueck écrit : il demande --akteur=<uuid> --anwenden/);
    const r = await jouer(["--welt=staging", `--zurueck=${ts}`, "--anwenden", AK], { sqlTuer: sql, freigabe: true });
    expect(r.code, r.text).toBe(0);
    const nach = await audit();
    for (const a of AUDIT) expect(nach.find((x) => x.id === a.id)).toEqual(a);
    const kz = await roh("select eintrag_id, daten from public.kv_zeilen where schluessel = 'state:baustelle_delete_audit' order by eintrag_id");
    expect(kz.every((z) => !z.daten.aufgegeben)).toBe(true);
    const k = await roh("select kaskade_id, details from public.kaskaden order by kaskade_id");
    expect(k.find((x) => x.kaskade_id === KB).details).toEqual({ x: 1 });
    expect(k.find((x) => x.kaskade_id === KN).details).toBe(null);
    expect((await roh("select count(*)::int as n from public.event_log where aktion = 'baustelle_loeschung_aufgegeben_zurueck'"))[0].n).toBe(1);
    expect((await jouer([...ARGS, "--erwartet=3"], { sqlTuer: sql })).code).toBe(0);
  });
});
