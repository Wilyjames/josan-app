// ============================================================
//  R6 (06.11.2026, demande du coordinateur) — LES TRACES PERDUES : écrites
//  dans le TEXTE de state:eventlog, absentes de event_log (que l'app lit,
//  read_from.verlauf = tables). R6 les recopie par verlauf_anhaengen,
//  idempotente par l'id ; rien n'est retiré de state:eventlog. L'outil ENTIER
//  sur PGlite, toutes migrations. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { main } from "../../scripts/reparatur/r6-verlauf-nachtragen.mjs";
import { nurLesend } from "../../scripts/reparatur/_rahmen.mjs";
import { r6Plan } from "../lib/reparatur/r6Verlauf.js";
import { secoursEintrag } from "../../scripts/lib/verlaufSecours.mjs";

const MASTER = "00000000-0000-4000-8000-00000000d601";
const AK = `--akteur=${MASTER}`;
let db;
const sql = async (_w, q) => (await db.query(q)).rows;
const roh = async (q, p) => (await db.query(q, p)).rows;
//  Dans une transaction de banc : chaque requête dans son savepoint (l'essai à blanc de la porte, annulé par exception, n'avorte pas le banc).
let spN = 0;
const sqlSp = async (w, q) => {
  const sp = `r6_sp_${++spN}`;
  await db.exec(`savepoint ${sp}`);
  try { const r = await sql(w, q); await db.exec(`release savepoint ${sp}`); return r; }
  catch (e) { await db.exec(`rollback to savepoint ${sp}`); await db.exec(`release savepoint ${sp}`); throw e; }
};
async function jouer(argv, opts) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  let code;
  try { code = await main(argv, opts); } finally { log.mockRestore(); err.mockRestore(); }
  return { code, text: out.join("\n") };
}
async function mitAenderung(aendern, fn) { await db.exec("begin"); try { await aendern(); return await fn(); } finally { await db.exec("rollback"); } }

const vor = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString();
const spur = (id, aktion, extra = {}) => ({ id, ts: vor(2), domaene: "plan", aktion, akteur: "Probe Werkzeug", rolle: "Werkzeug · probe", ref: { tags: ["01.09-07.09.26"] }, details: "Probe Inhalt", demo: false, ...extra });
//  t1 : déjà dans event_log (jamais recopiée) ; t2 woche_geleert, t3 plan_woche_ersetzt : absentes ;
//  t4 : dans une tranche du jour ; t2 aussi dans la tranche (même contenu : une copie) ; t6 : 60 jours (am = maintenant, ts gardé) ;
//  « x! » : id refusée par la porte, de côté.
const T1 = spur("probe-t1-0001", "notifications_gesendet", { domaene: "notifications" });
const T2 = spur("probe-t2-0002", "woche_geleert"), T3 = spur("probe-t3-0003", "plan_woche_ersetzt", { ref: { tags: ["05.10-11.10.26"], datei: "probe.xlsx" } });
const T4 = spur("probe-t4-0004", "mitarbeiter_angelegt", { domaene: "stammdaten", ref: "f-probe" }), T6 = spur("probe-t6-0006", "plan_positionen_umgeschluesselt", { ts: vor(24 * 60) });
const KAPUTT = spur("x!", "woche_geleert");
const LOG = [T1, T2, T3, T6, KAPUTT];
const TRANCHE = [T2, T4];
const KLAR = ["Probe Werkzeug", "Probe Inhalt", "probe.xlsx", "f-probe"];
const evZahl = async () => (await roh("select count(*)::int as n from public.event_log"))[0].n;
const blob = async (k) => (await roh("select value, version from public.app_state where key = $1", [k]))[0];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'm@r6.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'm@r6.test', 'disposition', 'master', true)", [MASTER]);
  await roh("insert into public.app_state (key, value, version) values ('state:eventlog', $1, 70) on conflict (key) do update set value = excluded.value, version = 70", [JSON.stringify(LOG)]);
  await roh("insert into public.app_state (key, value, version) values ('state:eventlog_tag_2026-11-05', $1, 3) on conflict (key) do update set value = excluded.value, version = 3", [JSON.stringify(TRANCHE)]);
  await roh("insert into public.app_state (key, value, version) values ('state:eventlog_stand', '{\"n\": 7}', 9) on conflict (key) do update set value = excluded.value");
  //  t1 est déjà au Verlauf (comme l'app l'y aurait posée).
  await roh("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
  await roh("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify([T1])]);
  await roh("select set_config('request.jwt.claims', '', false)");
}, 600000);
let tmp;
afterAll(async () => { await db?.close(); if (tmp) rmSync(tmp, { recursive: true, force: true }); });

describe("R6 · les traces du journal en texte absentes de event_log, recopiées par la porte", { timeout: 600000 }, () => {
  let ts;
  it("pur : une id dans deux clés (même contenu) une seule copie ; deux contenus : refus nommé ; refusée par la porte : de côté ; plus de 35 jours : dit", () => {
    const ok = { id_ok: true, aktion_ok: true, zu_lang: false };
    const p = r6Plan([{ key: "a", e: T2, ...ok }, { key: "b", e: { ...T2 }, ...ok }, { key: "a", e: T6, ...ok }, { key: "a", e: KAPUTT, ...ok, id_ok: false }, { key: "a", e: T3, ...ok, zu_lang: true }]);
    expect(p.zu.map((x) => [x.id, x.keys, x.alt])).toEqual([[T6.id, ["a"], true], [T2.id, ["a", "b"], false]]);
    expect(p.beiseite.map((b) => b.grund)).toEqual([expect.stringMatching(/id absente ou refusée/), expect.stringMatching(/trop longue/)]);
    expect(r6Plan([{ key: "a", e: T2, ...ok, zu_gross: true }]).beiseite[0].grund).toMatch(/appel de plus de 512 Kio/);
    const f = r6Plan([{ key: "a", e: T2, ...ok }, { key: "b", e: { ...T2, details: "anders" }, ...ok }]);
    expect(f.fehler).toEqual([expect.stringMatching(/probe-t2-0002 : même id, deux contenus différents \(a et b\)/)]);
    expect(f.zu).toEqual([]);
  });

  it("le plan (essai à blanc, par défaut) : 4 à recopier, x! de côté, t1 non ; lectures seules ; aucun contenu imprimé ; rien n'est écrit", async () => {
    const journal = [], n0 = await evZahl(), l0 = await blob("state:eventlog");
    const r = await jouer(["--welt=staging"], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/SANS trace dans event_log : 6/);
    expect(r.text).toMatch(/\+ +1 × woche_geleert/);
    expect(r.text).toMatch(/\+ +1 × plan_woche_ersetzt/);
    expect(r.text).toMatch(/\+ +1 × mitarbeiter_angelegt/);
    expect(r.text).toMatch(/\+ +1 × plan_positionen_umgeschluesselt/);
    expect(r.text).not.toMatch(/notifications_gesendet/);
    expect(r.text).toMatch(/dans state:eventlog : 3/);
    expect(r.text).toMatch(/dans state:eventlog_tag_2026-11-05 : 1/);
    expect(r.text).toMatch(/1 entrée\(s\) de plus de 35 jours : la porte les date de maintenant/);
    expect(r.text).toMatch(/! de côté x! \(woche_geleert, state:eventlog\) : id absente ou refusée/);
    expect(r.text).toMatch(/4 trace\(s\) à recopier dans event_log ; 1 de côté\. Rien n'a été écrit/);
    for (const k of KLAR) expect(r.text).not.toContain(k);
    expect(journal.every((q) => nurLesend(q))).toBe(true);
    expect(await evZahl()).toBe(n0);
    expect(await blob("state:eventlog")).toEqual(l0);
  });

  it("verrouillé dans le code (refus avant toute requête) ; --akteur et --erwartet obligatoires et exacts", async () => {
    const journal = [];
    const r = await jouer(["--welt=staging", "--erwartet=4", "--anwenden", AK], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/REPARATUR_FREIGEGEBEN = false/);
    expect(journal).toEqual([]);
    expect((await jouer(["--welt=staging", "--erwartet=4", "--anwenden"], { sqlTuer: sql, freigabe: true })).text).toMatch(/--akteur=<uuid> est obligatoire/);
    expect((await jouer(["--welt=staging", "--anwenden", AK], { sqlTuer: sql, freigabe: true })).text).toMatch(/--erwartet=<n> est obligatoire pour écrire \(4 trace/);
    const faux = await jouer(["--welt=staging", "--erwartet=3"], { sqlTuer: sql });
    expect(faux.code).toBe(2);
    expect(faux.text).toMatch(/4 trace\(s\) à recopier, --erwartet=3/);
    //  M3 : trop grand, refusé aussi ; m-3 : un entier strict (chiffres seulement).
    expect((await jouer(["--welt=staging", "--erwartet=5"], { sqlTuer: sql })).text).toMatch(/4 trace\(s\) à recopier, --erwartet=5/);
    for (const x of ["4.0", "0x4", " 4", "4e0"]) {
      const r = await jouer(["--welt=staging", `--erwartet=${x}`], { sqlTuer: sql });
      expect(r.code, x).toBe(2);
      expect(r.text).toMatch(/n'est pas un entier/);
    }
  });

  it("une id à deux contenus (texte et tranche) : refus nommé, rien n'est écrit", async () => {
    const n0 = await evZahl();
    const r = await mitAenderung(() => roh("update public.app_state set value = $1 where key = 'state:eventlog_tag_2026-11-05'", [JSON.stringify([{ ...T2, details: "anders" }, T4])]),
      () => jouer(["--welt=staging", "--erwartet=4", "--anwenden", AK], { sqlTuer: sql, freigabe: true }));
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/! probe-t2-0002 : même id, deux contenus différents/);
    expect(await evZahl()).toBe(n0);
  });

  it("m-1/m-2 : une entrée de plus de 512 Kio mise de côté et nommée, la suite continue ; une entrée non-objet nommée ; une déjà présente à contenu différent nommée, non recopiée", async () => {
    const LOURD = spur("probe-t7-0007", "woche_geleert", { dateien: [{ name: "x", data: "a".repeat(600 * 1024) }] });
    const r = await mitAenderung(async () => {
      await roh("update public.app_state set value = $1 where key = 'state:eventlog'", [JSON.stringify([{ ...T1, details: "anders" }, T2, LOURD, T3, T6, KAPUTT, 42])]);
    }, async () => ({ ...(await jouer(["--welt=staging", "--erwartet=4", "--anwenden", AK], { sqlTuer: sql, freigabe: true })),
      ev: (await roh("select payload ->> 'id' as id from public.event_log where idempotenz_key like 'verlauf:probe-%' order by 1")).map((x) => x.id) }));
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/! de côté probe-t7-0007 \(woche_geleert, state:eventlog\) : appel de plus de 512 Kio/);
    expect(r.text).toMatch(/! de côté dans state:eventlog : 1 entrée\(s\) qui ne sont pas des objets/);
    expect(r.text).toMatch(/! déjà présentes, contenu différent : 1 entrée\(s\), 1 id\(s\) — non recopiées/);
    expect(r.text).toMatch(/! déjà présente, contenu différent probe-t1-0001 \(notifications_gesendet, state:eventlog\) : contenu — non recopiée/);
    expect(r.ev).toEqual([T1.id, T2.id, T3.id, T4.id, T6.id]);
    for (const k of KLAR) expect(r.text).not.toContain(k);
  });

  it("M7 : la porte dit « neu » mais la ligne event_log ne se relit pas : ÉCHEC rc 1", async () => {
    const tuer = async (w, q) => (/select public\.verlauf_anhaengen/.test(q) ? [{ r: { neu: 1, bereits: 0 } }] : sql(w, q));
    const r = await mitAenderung(async () => {}, () => jouer(["--welt=staging", "--erwartet=4", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ÉCHEC : la trace « .* » au Verlauf manque \(la ligne event_log ne se relit pas\)/);
  });

  it("nurLesend : verlauf_anhaengen n'est PAS une lecture (la preuve « lectures seules » de l'essai à blanc)", () => {
    expect(nurLesend("select public.verlauf_anhaengen('[]'::jsonb) as r")).toBe(false);
    expect(nurLesend("with c as materialized (select 1) select public.verlauf_anhaengen('[]'::jsonb) from c")).toBe(false);
    expect(nurLesend("select key from public.app_state")).toBe(true);
    //  tour 3 (m-8) : l'identifiant entre guillemets aussi.
    expect(nurLesend('select public."verlauf_anhaengen"(\'[]\'::jsonb) as r')).toBe(false);
    expect(nurLesend('select * from public."verlauf_anhaengen" (\'[]\'::jsonb)')).toBe(false);
  });

  it("tour 3 (m-1) · au bord : une entrée de 524 285 octets stockée pèse 524 300 à l'envoi (demo:false) — mise de côté, et la porte la refuserait bien", async () => {
    //  Sans « demo » stocké (comme une trace écrite par un outil) : verlaufAnhaengen ajoute demo:false à l'envoi.
    const mit = (n) => { const e = spur("probe-t8-0008", "woche_geleert", { dateien: [{ name: "x", data: "a".repeat(n) }] }); delete e.demo; return e; };
    const mass = async (e) => (await roh("select octet_length(jsonb_build_array($1::jsonb)::text)::int as n", [JSON.stringify(e)]))[0].n;
    let n = 524000;
    n += 524285 - (await mass(mit(n)));
    const RAND = mit(n);
    expect(await mass(RAND)).toBe(524285);
    expect((await roh("select octet_length(jsonb_build_array('{\"demo\":false}'::jsonb || $1::jsonb)::text)::int as n", [JSON.stringify(RAND)]))[0].n).toBeGreaterThan(524288);
    const r = await mitAenderung(async () => {
      await roh("update public.app_state set value = $1 where key = 'state:eventlog'", [JSON.stringify([RAND, T2])]);
    }, async () => {
      const plan = await jouer(["--welt=staging"], { sqlTuer: sql });
      await roh("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
      let porte = null;
      try { await roh("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify([{ demo: false, ...RAND }])]); } catch (e) { porte = e.message; }
      return { ...plan, porte };
    });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/! de côté probe-t8-0008 \(woche_geleert, state:eventlog\) : appel de plus de 512 Kio/);
    expect(r.porte).toMatch(/512|trop|lourd|gross|appel/i);
  });

  it("tour 3 (m-2) · une entrée à details: null, identique à sa ligne event_log (posée par la porte) : PAS « contenu différent »", async () => {
    const NUL = spur("probe-t9-0009", "woche_geleert", { details: null });
    const r = await mitAenderung(async () => {
      await roh("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
      await roh("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify([NUL])]);
      await roh("select set_config('request.jwt.claims', '', true)");
      await roh("update public.app_state set value = $1 where key = 'state:eventlog'", [JSON.stringify([NUL, T2])]);
    }, () => jouer(["--welt=staging"], { sqlTuer: sql }));
    expect(r.code, r.text).toBe(0);
    expect(r.text).not.toMatch(/contenu différent/);
    expect(r.text).toMatch(/SANS trace dans event_log : 3 /);   // t2 (texte et tranche) et t4 ; t9 est en base
  });

  //  Tour 3 (m-5) : le fichier de secours (woche-ersetzen / woche-leeren), recopié par R6 --aus-secours.
  const ANG = spur("probe-s1-0001", "mitarbeiter_angelegt", { domaene: "stammdaten", ref: "f-sec1", vorher: null, nachher: "Sabine Secours", details: { id: "f-sec1" } });
  const PW = spur("probe-s2-0002", "plan_woche_ersetzt");
  const secours = (extra = {}) => {
    tmp = tmp || mkdtempSync(join(tmpdir(), "r6-secours-"));
    const f = join(tmp, `VERLAUF-SECOURS-staging-${Math.random().toString(36).slice(2)}.json`);
    writeFileSync(f, JSON.stringify({ welt: "staging", werkzeug: "woche-ersetzen", akteur: MASTER, photo: "backup:woche-ersetzen:probe", spuren: [secoursEintrag(ANG), PW], ...extra }));
    return f;
  };
  const fiche = () => roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ mitarbeiter: [{ id: "f-sec1", name: "Sabine Secours" }] })]);

  it("--aus-secours · le fichier n'a aucun nom ; le plan (essai à blanc) : 2 à recopier, rien d'imprimé de nominatif, rien n'est écrit", async () => {
    const f = secours();
    expect(fs.readFileSync(f, "utf8")).not.toContain("Sabine Secours");
    const r = await mitAenderung(fiche, async () => {
      const n0 = await evZahl();
      const res = await jouer(["--welt=staging", `--aus-secours=${f}`], { sqlTuer: sql });
      return { ...res, d: (await evZahl()) - n0 };
    });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/à recopier 2, déjà en base 0, de côté 0/);
    expect(r.text).toMatch(/\+ probe-s1-0001 mitarbeiter_angelegt/);
    expect(r.text).toMatch(/Rien n'a été écrit \(essai à blanc\)\. Ajouter --erwartet=2 --akteur=00000000-0000-4000-8000-00000000d601 --anwenden/);
    expect(r.text).not.toContain("Sabine Secours");
    expect(r.d).toBe(0);
  });

  it("--aus-secours --anwenden : le nom relu dans app:stammdaten (jamais imprimé), au nom de l'akteur du fichier ; rejoué : déjà en base, +0 ; --pruefen : 0 écart", async () => {
    const f = secours();
    const r = await mitAenderung(fiche, async () => {
      const n0 = await evZahl();
      const eins = await jouer(["--welt=staging", `--aus-secours=${f}`, "--erwartet=2", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      const n1 = await evZahl();
      const zwei = await jouer(["--welt=staging", `--aus-secours=${f}`, "--erwartet=0", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      const ts = /Relecture : node scripts\/reparatur\/r6-verlauf-nachtragen\.mjs --welt=staging --pruefen=(\S+)/.exec(eins.text)[1];
      const pruef = await jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql });
      const zeile = (await roh("select nachher, akteur::text as akteur from public.event_log where idempotenz_key = 'verlauf:probe-s1-0001'"))[0];
      return { eins, zwei, pruef, zeile, d1: n1 - n0, d2: (await evZahl()) - n1 };
    });
    expect(r.eins.code, r.eins.text).toBe(0);
    expect(r.d1).toBe(2);
    expect(r.zeile).toEqual({ nachher: "Sabine Secours", akteur: MASTER });
    expect(r.eins.text).not.toContain("Sabine Secours");
    expect(r.zwei.code, r.zwei.text).toBe(0);
    expect(r.zwei.text).toMatch(/à recopier 0, déjà en base 2/);
    expect(r.zwei.text).toMatch(/Rien à recopier/);
    expect(r.d2).toBe(0);
    expect(r.pruef.code, r.pruef.text).toBe(0);
    expect(r.pruef.text).toMatch(/: 0 écart\(s\) \(2 trace\(s\) recopiée\(s\)\)/);
    expect(r.pruef.text).not.toMatch(/ne sont plus dans leur clé/);
  });

  it("--aus-secours : refus nommés — autre monde, autre akteur, --erwartet faux ; fiche absente : de côté ; verrouillé ; rien n'est écrit", async () => {
    const f = secours();
    const r = await mitAenderung(async () => {}, async () => {
      const n0 = await evZahl();
      const ohneFiche = await jouer(["--welt=staging", `--aus-secours=${f}`], { sqlTuer: sql });
      await fiche();
      const welt = await jouer(["--welt=prod", `--aus-secours=${f}`], { sqlTuer: sql });
      const anders = await jouer(["--welt=staging", `--aus-secours=${f}`, "--erwartet=2", "--anwenden", "--akteur=00000000-0000-4000-8000-0000000000aa"], { sqlTuer: sql, freigabe: true });
      const falsch = await jouer(["--welt=staging", `--aus-secours=${f}`, "--erwartet=3", "--anwenden", AK], { sqlTuer: sql, freigabe: true });
      const zu = await jouer(["--welt=staging", `--aus-secours=${f}`, "--erwartet=2", "--anwenden", AK], { sqlTuer: sql });
      return { ohneFiche, welt, anders, falsch, zu, d: (await evZahl()) - n0 };
    });
    expect(r.ohneFiche.text).toMatch(/! de côté probe-s1-0001 \(mitarbeiter_angelegt\) : fiche f-sec1 absente de app:stammdaten/);
    expect(r.ohneFiche.text).toMatch(/à recopier 1, déjà en base 0, de côté 1/);
    expect(r.welt.code).toBe(2);
    expect(r.welt.text).toMatch(/REFUS : le fichier de secours est du monde « staging », --welt=prod/);
    expect(r.anders.code).toBe(2);
    expect(r.anders.text).toMatch(/REFUS : la trace porte l'akteur de l'écriture/);
    expect(r.falsch.code).toBe(2);
    expect(r.falsch.text).toMatch(/REFUS : 2 trace\(s\) à recopier, --erwartet=3/);
    expect(r.zu.code).toBe(2);
    expect(r.zu.text).toMatch(/verrouillé dans le code/);
    expect(r.d).toBe(0);
  });

  //  tour 4 (n-3) : le fichier n'est pas cru sur parole.
  it("tour 4 (n-3) · un secours sans akteur, ou avec un namenAus.felder hors liste : REFUS rc 2, rien n'est écrit", async () => {
    const ohne = secours({ akteur: undefined });
    const leer = secours({ akteur: "" });
    const felder = secours({ spuren: [{ ...secoursEintrag(ANG), namenAus: { quelle: "app:stammdaten", fiche: "f-sec1", felder: ["id"] } }, PW] });
    const zuviel = secours({ spuren: [{ ...secoursEintrag(ANG), namenAus: { quelle: "app:stammdaten", fiche: "f-sec1", felder: ["nachher", "ref"] } }, PW] });
    const fremd = secours({ spuren: [secoursEintrag(ANG), { ...PW, namenAus: { quelle: "app:stammdaten", fiche: "f-sec1", felder: ["nachher"] } }] });
    const leerF = secours({ spuren: [{ ...secoursEintrag(ANG), namenAus: { quelle: "app:stammdaten", fiche: "f-sec1", felder: [] } }, PW] });
    const keinArray = secours({ spuren: [{ ...secoursEintrag(ANG), namenAus: { quelle: "app:stammdaten", fiche: "f-sec1", felder: "nachher" } }, PW] });
    const r = await mitAenderung(fiche, async () => {
      const n0 = await evZahl();
      const o = [];
      for (const f of [ohne, leer]) for (const argv of [[], ["--erwartet=2", "--anwenden", AK]]) o.push(["akteur", await jouer(["--welt=staging", `--aus-secours=${f}`, ...argv], { sqlTuer: sqlSp, freigabe: true })]);
      for (const f of [felder, zuviel, fremd, leerF, keinArray]) o.push(["felder", await jouer(["--welt=staging", `--aus-secours=${f}`, "--erwartet=2", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true })]);
      const photos = await roh("select count(*)::int as n from public.app_state where key like 'backup:daten-reparatur:r6:%'");
      return { o, d: (await evZahl()) - n0, photos: photos[0].n };
    });
    for (const [art, x] of r.o) {
      expect(x.code, x.text).toBe(2);
      expect(x.text).toMatch(art === "akteur" ? /REFUS : le fichier de secours ne nomme pas l'akteur de l'écriture \(uuid\) : refuser plutôt que deviner/ : /namenAus\.felder hors de la liste de l'outil .*fichier retouché/);
    }
    expect(r.d).toBe(0);
    expect(r.photos).toBe(0);
  });

  //  tour 4 (n-2, X1/X3) : le chemin d'écriture --aus-secours éprouve la porte et le profil.
  it("tour 4 (X1) · --aus-secours : la porte refuserait la trace (essai à blanc) : REFUS rc 2, aucune photo, rien n'est écrit", async () => {
    const f = secours();
    const tuer = async (w, q) => (/^do \$verlauf_probe\$/.test(q.trim()) ? (() => { throw new Error("banc : la porte refuse"); })() : sqlSp(w, q));
    const r = await mitAenderung(fiche, async () => {
      const n0 = await evZahl();
      const x = await jouer(["--welt=staging", `--aus-secours=${f}`, "--erwartet=2", "--anwenden", AK], { sqlTuer: tuer, freigabe: true });
      const photos = await roh("select count(*)::int as n from public.app_state where key like 'backup:daten-reparatur:r6:%'");
      return { ...x, d: (await evZahl()) - n0, photos: photos[0].n };
    });
    expect(r.code, r.text).toBe(2);
    expect(r.text).toMatch(/REFUS : la trace « mitarbeiter_angelegt » serait refusée par la porte du Verlauf \(essai à blanc annulé\) : banc : la porte refuse/);
    expect(r.d).toBe(0);
    expect(r.photos).toBe(0);
  });

  it("tour 4 (X3) · --aus-secours : un profil inactif, ou un compte de test sans --testkonto-erlaubt : REFUS rc 2, rien n'est écrit", async () => {
    const f = secours();
    const r = await mitAenderung(fiche, async () => {
      //  « rien n'est écrit » se mesure autour de l'OUTIL seul : la mise à jour du profil par le banc a ses propres traces.
      await roh("update public.profiles set aktiv = false where id = $1", [MASTER]);
      let n0 = await evZahl();
      const inaktiv = await jouer(["--welt=staging", `--aus-secours=${f}`, "--erwartet=2", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      let d = (await evZahl()) - n0;
      await roh("update public.profiles set aktiv = true, email = 'probe@josan-test.invalid' where id = $1", [MASTER]);
      n0 = await evZahl();
      const test = await jouer(["--welt=staging", `--aus-secours=${f}`, "--erwartet=2", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      d += (await evZahl()) - n0;
      const photos = await roh("select count(*)::int as n from public.app_state where key like 'backup:daten-reparatur:r6:%'");
      return { inaktiv, test, d, photos: photos[0].n };
    });
    expect(r.inaktiv.code, r.inaktiv.text).toBe(2);
    expect(r.inaktiv.text).toMatch(/REFUS : le profil 00000000-0000-4000-8000-00000000d601 n'est pas actif/);
    expect(r.test.code, r.test.text).toBe(2);
    expect(r.test.text).toMatch(/est un compte de test \(@josan-test\.invalid\)/);
    expect(r.d).toBe(0);
    expect(r.photos).toBe(0);
  });

  it("la porte ne pose pas une trace : ÉCHEC rc 1, ce qui est recopié est dit", async () => {
    let n = 0;
    const tuer = async (w, q) => (/select public\.verlauf_anhaengen/.test(q) && ++n === 2 ? [{ r: { neu: 0, bereits: 0 } }] : sql(w, q));
    const r = await mitAenderung(async () => {}, () => jouer(["--welt=staging", "--erwartet=4", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ÉCHEC : la trace « .* » au Verlauf manque .*Recopiées : 1\/4\. Photo backup:daten-reparatur:r6:/);
  });

  it("une trace posée par quelqu'un d'autre entre le plan et l'écriture : pas recopiée (idempotent), dite", async () => {
    let fait = false;
    const tuer = async (w, q) => {
      if (!fait && /select public\.verlauf_anhaengen/.test(q)) {
        fait = true;
        await roh("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
        await roh("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify([T6])]);
      }
      return sql(w, q);
    };
    const r = await mitAenderung(async () => {}, async () => ({ ...(await jouer(["--welt=staging", "--erwartet=4", "--anwenden", AK], { sqlTuer: tuer, freigabe: true })),
      n: (await roh("select count(*)::int as n from public.event_log where idempotenz_key = $1", [`verlauf:${T6.id}`]))[0].n }));
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/Fait : 3 trace\(s\) recopiée\(s\), 1 déjà présente\(s\) entre-temps/);
    expect(r.n).toBe(1);
  });

  it("--anwenden (déverrouillé pour le banc) : 4 traces dans event_log, au nom de --akteur ; l'akteur et le ts d'origine gardés ; state:eventlog INTACT ; t1 jamais doublée", async () => {
    const l0 = await blob("state:eventlog"), t0 = await blob("state:eventlog_tag_2026-11-05");
    const journal = [];
    const r = await jouer(["--welt=staging", "--erwartet=4", "--anwenden", AK], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); }, freigabe: true });
    //  M5 : la photo est posée (et relue) AVANT la première trace.
    const iPhoto = journal.findIndex((q) => /backup:daten-reparatur:r6:/.test(q) && /insert into public\.app_state/i.test(q));
    const iSpur = journal.findIndex((q) => /select public\.verlauf_anhaengen/.test(q));
    expect(iPhoto).toBeGreaterThan(-1);
    expect(iPhoto).toBeLessThan(iSpur);
    expect(r.code, r.text).toBe(0);
    for (const k of KLAR) expect(r.text).not.toContain(k);
    ts = /--pruefen=(\S+)/.exec(r.text)[1];
    expect(r.text).toMatch(/Fait : 4 trace\(s\) recopiée\(s\) ; state:eventlog n'est pas touché/);
    const ev = await roh("select payload ->> 'id' as id, aktion, akteur::text as akteur, payload ->> 'akteur_client' as ak_client, payload ->> 'ts_client' as ts_client, am from public.event_log where idempotenz_key like 'verlauf:probe-%' order by payload ->> 'id'");
    expect(ev.map((e) => [e.id, e.aktion])).toEqual([[T1.id, T1.aktion], [T2.id, "woche_geleert"], [T3.id, "plan_woche_ersetzt"], [T4.id, "mitarbeiter_angelegt"], [T6.id, "plan_positionen_umgeschluesselt"]]);
    for (const e of ev.slice(1)) expect([e.akteur, e.ak_client]).toEqual([MASTER, "Probe Werkzeug"]);
    //  Récente : am = son ts ; 60 jours : am = maintenant, le ts d'origine dans payload.ts_client.
    expect(new Date(ev[1].am).toISOString()).toBe(T2.ts);
    expect(ev[4].ts_client).toBe(T6.ts);
    expect(Date.now() - new Date(ev[4].am).getTime()).toBeLessThan(3600 * 1000);
    expect(await blob("state:eventlog")).toEqual(l0);
    expect(await blob("state:eventlog_tag_2026-11-05")).toEqual(t0);
    const photo = JSON.parse((await roh("select value from public.app_state where key = $1", [`backup:daten-reparatur:r6:${ts}`]))[0].value);
    expect(photo).toMatchObject({ werkzeug: "r6-verlauf-nachtragen", von: MASTER });
    expect(photo.eintraege.map((x) => x.id).sort()).toEqual([T2.id, T3.id, T4.id, T6.id].sort());
    expect(photo.eintraege.find((x) => x.id === T2.id).keys).toEqual(["state:eventlog", "state:eventlog_tag_2026-11-05"]);
  });

  it("--pruefen : 0 écart ; une trace retirée de event_log : listée", async () => {
    const ok = await jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql });
    expect(ok.code, ok.text).toBe(0);
    expect(ok.text).toMatch(/: 0 écart\(s\) \(4 trace/);
    const weg = await mitAenderung(async () => {
      await db.exec("set local session_replication_role = replica");
      await roh("delete from public.event_log where idempotenz_key = $1", [`verlauf:${T3.id}`]);
    }, () => jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql }));
    expect(weg.code).toBe(1);
    expect(weg.text).toMatch(/probe-t3-0003 \(plan_woche_ersetzt\) : 0 ligne\(s\) event_log, attendue 1/);
  });

  it("rejoué : plus rien à recopier (x! reste de côté)", async () => {
    const r = await jouer(["--welt=staging", "--erwartet=0", "--anwenden", AK], { sqlTuer: sql, freigabe: true });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/SANS trace dans event_log : 1/);
    expect(r.text).toMatch(/Rien à recopier/);
  });
});
