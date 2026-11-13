// ============================================================
//  RÉPARATION R1 (06.11.2026) — les avis restés dans state:notifv2,
//  réinjectés dans notifications par glocke_senden. L'outil ENTIER (main)
//  sur PGlite avec toutes les migrations. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { main, R1_ABFRAGEN, EMPFAENGER_REGEL } from "../../scripts/reparatur/r1-glocken.mjs";
import { nurLesend } from "../../scripts/reparatur/_rahmen.mjs";
import { r1Plan } from "../lib/reparatur/r1Glocken.js";

const MASTER = "00000000-0000-4000-8000-00000000d101";
const KONTO = ["00000000-0000-4000-8000-00000000d111", "00000000-0000-4000-8000-00000000d112"];
let db, dir;
const AK = `--akteur=${MASTER}`;
const sql = async (_w, q) => (await db.query(q)).rows;
const roh = async (q, p) => (await db.query(q, p)).rows;
const avis = (i, ma, am = "2026-11-02T15:39:0" + i + ".000Z") => ({ id: `uk-freigabe:e${i}`, ref: `e${i}`, an: `ma:${ma}`, typ: "unterkunft_freigegeben",
  prioritaet: "info", titel: "Unterkunft freigegeben", text: `03.11.–07.11. · 4 Nächte · Haus ${i}`, unterkunftName: `Haus ${i}`, naechte: 4, ziel: { view: "unterkunft" }, created_at: am });
const NOTIFV2 = [avis(1, "ma-a"), avis(2, "ma-b"), avis(3, "ma-a"),
  { id: "nx-1", typ: "tankbeleg_fehlt", an: "dispo", titel: "Tankbeleg", created_at: "2026-11-02T15:39:00.000Z" },
  avis(4, "ma-b", "2026-10-30T08:00:00.000Z")];

async function jouer(argv, opts) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  let code;
  try { code = await main(argv, opts); } finally { log.mockRestore(); err.mockRestore(); }
  return { code, text: out.join("\n") };
}
const zeilen = async () => roh("select quelle_id, an, empfaenger_id::text as emp from public.notifications where typ = 'unterkunft_freigegeben' order by quelle_id, an");
async function mitAenderung(aendern, fn) { await db.exec("begin"); try { await aendern(); return await fn(); } finally { await db.exec("rollback"); } }

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "rep-r1-"));
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'm@r1.test'), ($2, 'a@r1.test'), ($3, 'b@r1.test')", [MASTER, ...KONTO]);
  await roh("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'm@r1.test', 'disposition', 'master', true)", [MASTER]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, aktiv) values ($1, 'a@r1.test', 'mitarbeiter', 'ma-a', true), ($2, 'b@r1.test', 'mitarbeiter', 'ma-b', true)", KONTO);
  await roh("insert into public.app_state (key, value, version) values ('state:notifv2', $1, 7)", [JSON.stringify(NOTIFV2)]);
}, 600000);
afterAll(async () => { await db?.close(); rmSync(dir, { recursive: true, force: true }); });

const ARGS = ["--welt=staging", "--am=2026-11-02", "--erwartet=3"];

describe("R1 · avis du KV réinjectés dans la table", { timeout: 600000 }, () => {
  let ts;
  it("le plan pur : sélection par typ et jour, dédoublonnage par quelle_id ou typ+ref+an+ziel", () => {
    const p = r1Plan({ notifv2: NOTIFV2, tabelle: [{ id: 9, quelle_id: null, typ: "unterkunft_freigegeben", ref: "e2", an: "ma:ma-b", ziel: '{"view": "unterkunft"}' }], am: "2026-11-02" });
    expect(p.kandidaten.map((n) => n.id)).toEqual(["uk-freigabe:e1", "uk-freigabe:e2", "uk-freigabe:e3"]);
    expect(p.vorhanden).toEqual([{ id: "uk-freigabe:e2", an: "ma:ma-b", zeilen: [9] }]);
    expect(p.lot.map((n) => n.id)).toEqual(["uk-freigabe:e1", "uk-freigabe:e3"]);
    expect(p.lot[0]).not.toHaveProperty("created_at");
  });

  it("la règle des destinataires en SQL pur = public.glocke_empfaenger (le rôle read-only ne peut pas l'exécuter)", async () => {
    await db.exec("begin");
    try {
      await roh("insert into auth.users (id, email) values ('00000000-0000-4000-8000-00000000d1a1', 'v@r1.test'), ('00000000-0000-4000-8000-00000000d1a2', 'w@r1.test'), ('00000000-0000-4000-8000-00000000d1a3', 'x@r1.test')");
      await roh(`insert into public.profiles (id, email, role, drole, droles, mitarbeiter_id, aktiv) values
        ('00000000-0000-4000-8000-00000000d1a1', 'v@r1.test', 'disposition', 'verwaltung', '{}', null, true),
        ('00000000-0000-4000-8000-00000000d1a2', 'w@r1.test', 'lohn', 'lohn', '{verwaltung}', null, true),
        ('00000000-0000-4000-8000-00000000d1a3', 'x@r1.test', 'mitarbeiter', null, '{}', 'ma-a', false)`);
      const adressen = ["ma:ma-a", "ma:ma-b", "ma:ma-z", "ma:", "ma:*", "dispo", "dispo:verwaltung", "dispo:lohn", "dispo:master", "dispo:", `konto:${MASTER}`, `konto:${KONTO[1]}`, "konto:", "x", ""];
      for (const an of adressen) {
        const echt = Number((await roh("select count(*) n from public.glocke_empfaenger($1)", [an]))[0].n);
        const regel = Number((await roh(`select count(*) n from public.profiles p where p.aktiv and ${EMPFAENGER_REGEL("$1::text")}`, [an]))[0].n);
        expect([an, regel]).toEqual([an, echt]);
      }
    } finally { await db.exec("rollback"); }
    for (const q of Object.values(R1_ABFRAGEN)) expect(q).not.toMatch(/glocke_empfaenger\s*\(/);
  });

  it("--abfragen : le fichier de requêtes, toutes en lecture seule", async () => {
    const r = await jouer(["--abfragen"]);
    expect(r.code).toBe(0);
    const f = JSON.parse(r.text.split("\n").slice(1).join("\n"));
    expect(Object.keys(f)).toEqual(Object.keys(R1_ABFRAGEN));
    for (const q of Object.values(f)) expect(nurLesend(q), q).toBe(true);
    expect(nurLesend("select public.glocke_senden('[]'::jsonb)")).toBe(false);
    expect(nurLesend("update public.notifications set titel = 'x'")).toBe(false);
  });

  it("essai à blanc : le fichier rend le même plan que la base ; une requête absente est un refus", async () => {
    const daten = {};
    for (const [k, q] of Object.entries(R1_ABFRAGEN)) daten[k] = await sql(null, q);
    const f = join(dir, "r1.json"); writeFileSync(f, JSON.stringify(daten));
    const a = await jouer([...ARGS, `--lesen-aus=${f}`]);
    const b = await jouer(ARGS, { sqlTuer: sql });
    expect(a.code, a.text).toBe(0);
    const plan = (t) => t.split("\n").filter((l) => !/^argv :|ESSAI À BLANC/.test(l));
    expect(plan(a.text)).toEqual(plan(b.text));
    expect(a.text).toMatch(/à réinjecter : 3/);
    const ohne = { ...daten }; delete ohne.empfaenger;
    const g = join(dir, "r1-trou.json"); writeFileSync(g, JSON.stringify(ohne));
    const c = await jouer([...ARGS, `--lesen-aus=${g}`]);
    expect(c.code).toBe(2);
    expect(c.text).toMatch(/« empfaenger » manque/);
    const w = await jouer([...ARGS, `--lesen-aus=${f}`, "--anwenden", AK], { freigabe: true });
    expect(w.code).toBe(2);
    expect(w.text).toMatch(/essai à blanc ; --anwenden et --pruefen y sont interdits\. Rien n'est lu ni écrit/);
  });

  it("--anwenden est verrouillé dans le code : refus avant toute requête", async () => {
    const journal = [];
    const r = await jouer([...ARGS, "--anwenden", AK], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/verrouillé/);
    expect(journal).toEqual([]);
  });

  it("--akteur : obligatoire, un uuid, un profil actif, jamais un compte de test", async () => {
    const journal = [];
    const tuer = async (w, q) => { journal.push(q); return sql(w, q); };
    const ohne = await jouer([...ARGS, "--anwenden"], { sqlTuer: tuer, freigabe: true });
    expect(ohne.code).toBe(2);
    expect(ohne.text).toMatch(/--akteur=<uuid> est obligatoire/);
    expect(journal).toEqual([]);
    expect((await jouer([...ARGS, "--anwenden", "--akteur=proprietaire"], { sqlTuer: sql, freigabe: true })).text).toMatch(/n'est pas un uuid/);
    const TEST = "00000000-0000-4000-8000-00000000d1e1", AUS = "00000000-0000-4000-8000-00000000d1e2";
    const r = await mitAenderung(async () => {
      await roh("insert into auth.users (id, email) values ($1, 'p-rolle-master@josan-test.invalid'), ($2, 'aus@r1.test')", [TEST, AUS]);
      await roh("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'p-rolle-master@josan-test.invalid', 'disposition', 'master', true), ($2, 'aus@r1.test', 'disposition', 'master', false)", [TEST, AUS]);
    }, async () => ({
      test: await jouer([...ARGS, "--anwenden", `--akteur=${TEST}`], { sqlTuer: sql, freigabe: true }),
      aus: await jouer([...ARGS, "--anwenden", `--akteur=${AUS}`], { sqlTuer: sql, freigabe: true }),
      fehlt: await jouer([...ARGS, "--anwenden", "--akteur=00000000-0000-4000-8000-00000000dead"], { sqlTuer: sql, freigabe: true }),
      testErlaubt: await jouer([...ARGS, "--anwenden", `--akteur=${TEST}`, "--testkonto-erlaubt"], { sqlTuer: sql, freigabe: true }),
      z: null }));
    expect([r.test.code, r.aus.code, r.fehlt.code]).toEqual([2, 2, 2]);
    expect(r.test.text).toMatch(/compte de test \(@josan-test\.invalid\)/);
    expect(r.aus.text).toMatch(/n'est pas actif/);
    expect(r.fehlt.text).toMatch(/aucun profil/);
    expect(r.testErlaubt.code, r.testErlaubt.text).toBe(0);
    expect(r.testErlaubt.text).toMatch(/compte de test .*admis par --testkonto-erlaubt/);
    expect((await roh("select count(*)::int n from public.app_state where key like 'backup:daten-reparatur:%'"))[0].n).toBe(0);
  });

  it("un avis déjà en table : refus, rien n'est écrit", async () => {
    const r = await mitAenderung(async () => {
      await roh("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, ziel, daten) values ($1, 'ma:ma-a', 'unterkunft_freigegeben', 'info', 'Unterkunft freigegeben', '{\"view\":\"unterkunft\"}', '{\"ref\":\"e3\"}')", [KONTO[0]]);
    }, async () => { const x = await jouer([...ARGS, "--anwenden", AK], { sqlTuer: sql, freigabe: true }); return { ...x, z: await zeilen() }; });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/uk-freigabe:e3 .*DÉJÀ EN TABLE/);
    expect(r.text).toMatch(/1 avis existent déjà en table/);
    expect(r.z).toHaveLength(1);
  });

  it("--erwartet qui ne colle pas : refus", async () => {
    const r = await jouer(["--welt=staging", "--am=2026-11-02", "--erwartet=12", "--anwenden", AK], { sqlTuer: sql, freigabe: true });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/3 avis trouvés, --erwartet=12/);
    expect(await zeilen()).toEqual([]);
  });

  it("un rôle qui ne voit pas toute la base : refus, rien n'est écrit", async () => {
    await roh("do $$ begin if not exists (select 1 from pg_roles where rolname = 'r1_sans_bypass') then create role r1_sans_bypass nobypassrls; end if; end $$");
    await roh("grant usage on schema public to r1_sans_bypass");
    await roh("grant select, insert on public.app_state to r1_sans_bypass");
    await roh("grant select on public.notifications, public.profiles to r1_sans_bypass");
    await roh("grant execute on function public.glocke_empfaenger(text) to r1_sans_bypass");
    await db.exec("alter table public.app_state enable row level security");
    await db.exec("create policy r1_alles on public.app_state to r1_sans_bypass using (true) with check (true)");
    await db.exec("set role r1_sans_bypass");
    let r;
    try { r = await jouer([...ARGS, "--anwenden", AK], { sqlTuer: sql, freigabe: true }); }
    finally { await db.exec("reset role"); await db.exec("drop policy r1_alles on public.app_state"); }
    expect(r.code, r.text).toBe(2);
    expect(r.text).toMatch(/rôle r1_sans_bypass ne prouve pas/);
    expect(await zeilen()).toEqual([]);
    expect((await roh("select count(*)::int n from public.app_state where key like 'backup:daten-reparatur:%'"))[0].n).toBe(0);
  });

  it("--anwenden (déverrouillé pour le banc) : photo, puis les 3 avis par glocke_senden ; le KV n'est pas touché", async () => {
    const r = await jouer([...ARGS, "--anwenden", AK], { sqlTuer: sql, freigabe: true });
    expect(r.code, r.text).toBe(0);
    ts = /--pruefen=(\S+)/.exec(r.text)[1];
    expect(await zeilen()).toEqual([
      { quelle_id: "uk-freigabe:e1", an: "ma:ma-a", emp: KONTO[0] },
      { quelle_id: "uk-freigabe:e2", an: "ma:ma-b", emp: KONTO[1] },
      { quelle_id: "uk-freigabe:e3", an: "ma:ma-a", emp: KONTO[0] }]);
    const kv = (await roh("select value, version from public.app_state where key = 'state:notifv2'"))[0];
    expect([JSON.parse(kv.value), Number(kv.version)]).toEqual([NOTIFV2, 7]);
    const photo = JSON.parse((await roh("select value from public.app_state where key = $1", [`backup:daten-reparatur:r1:${ts}`]))[0].value);
    expect(photo.lot.map((n) => n.id)).toEqual(["uk-freigabe:e1", "uk-freigabe:e2", "uk-freigabe:e3"]);
  });

  it("rejoué : les avis sont en table, refus (jamais de doublon)", async () => {
    const r = await jouer([...ARGS, "--anwenden", AK], { sqlTuer: sql, freigabe: true });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/3 avis existent déjà en table/);
    expect(await zeilen()).toHaveLength(3);
  });

  it("--pruefen : 0 écart ; un avis retiré ou modifié depuis : listé", async () => {
    const ok = await jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql });
    expect(ok.code, ok.text).toBe(0);
    expect(ok.text).toMatch(/: 0 écart\(s\) \(3 avis, 3 ligne/);
    const weg = await mitAenderung(() => roh("update public.notifications set zurueckgezogen_am = now() where quelle_id = 'uk-freigabe:e2'"),
      () => jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql }));
    expect(weg.code).toBe(1);
    expect(weg.text).toMatch(/uk-freigabe:e2 .*retirée/);
    const anders = await mitAenderung(() => roh("update public.notifications set text = 'x' where quelle_id = 'uk-freigabe:e1'"),
      () => jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql }));
    expect(anders.code).toBe(1);
    expect(anders.text).toMatch(/uk-freigabe:e1 .* text/);
    const fehlt = await jouer(["--welt=staging", "--pruefen=gibtsnicht"], { sqlTuer: sql });
    expect(fehlt.code).toBe(2);
  });
});
