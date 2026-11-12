// ============================================================
//  R8 (06.11.2026) — ARCHIVER LES COMPTES TEST DE LA PROD, SANS JAMAIS
//  SUPPRIMER. L'outil ENTIER sur PGlite, toutes migrations, DONNÉES FICTIVES.
//
//  Ce que le banc établit :
//   · le plan ne touche que les comptes @josan-test.invalid actifs, ni les
//     communs master/chefin, ni un compte lié à une fiche, ni un compte réel ;
//   · l'écriture est verrouillée, exige --erwartet et --akteur (réel) ;
//   · archiver = aktiv = false + trace « zugang_deaktiviert » ; aucune ligne
//     supprimée ; la relecture et le retour arrière se jouent ;
//   · CE QU'UN COMPTE ARCHIVÉ NE PEUT PLUS FAIRE, par le code de l'app :
//     rollen_von → '{}' (toute policy à rôle), aucune cloche, l'écran dit
//     « kein_zugang ».
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { main, R8_ABFRAGEN } from "../../scripts/reparatur/r8-testkonten.mjs";
import { nurLesend } from "../../scripts/reparatur/_rahmen.mjs";
import { r8Plan } from "../lib/reparatur/r8Testkonten.js";
import { authAnzeige } from "../lib/profil-laden.js";

const MASTER = "00000000-0000-4000-8000-00000000e801";
const id = (n) => `8${String(n).padStart(7, "0")}-0000-4000-8000-000000000801`;
const T = (s) => `${s}@josan-test.invalid`;
//  1 MA test (lot) · 2 Dispo test (lot) · 3 master commun · 4 chefin commune (droles) · 5 test déjà inactif
//  6 test lié à une fiche · 7 compte RÉEL actif · 8 Lohn test (lot)
const P = [
  { n: 1, mail: T("ma1"), role: "mitarbeiter", drole: null, droles: null, aktiv: true },
  { n: 2, mail: T("dispo2"), role: "disposition", drole: "disponent", droles: null, aktiv: true },
  { n: 3, mail: T("master"), role: "disposition", drole: "master", droles: null, aktiv: true },
  { n: 4, mail: T("chefin"), role: "disposition", drole: "disponent", droles: ["disponent", "chefin"], aktiv: true },
  { n: 5, mail: T("alt5"), role: "disposition", drole: "disponent", droles: null, aktiv: false },
  { n: 6, mail: T("ma6"), role: "mitarbeiter", drole: null, droles: null, aktiv: true, ma: "R8-FICHE" },
  { n: 7, mail: "echt7@probe.invalid", role: "disposition", drole: "disponent", droles: null, aktiv: true },
  { n: 8, mail: T("dispo8"), role: "disposition", drole: "lohn", droles: null, aktiv: true },
  { n: 9, mail: "echt9@probe.invalid", role: "disposition", drole: "disponent", droles: null, aktiv: false },
];
const LOT = [1, 2, 8].map(id);
let db, dir;
const AK = `--akteur=${MASTER}`;
const sql = async (_w, q) => (await db.query(q)).rows;
const roh = async (q, p) => (await db.query(q, p)).rows;
//  Chaque requête dans son savepoint (comme R6) : l'essai à blanc de la trace, annulé par exception, n'avorte pas la transaction du banc.
let spN = 0;
const sqlSp = async (w, q) => {
  const sp = `r8_sp_${++spN}`;
  await db.exec(`savepoint ${sp}`);
  try { const r = await sql(w, q); await db.exec(`release savepoint ${sp}`); return r; }
  catch (e) { await db.exec(`rollback to savepoint ${sp}`); await db.exec(`release savepoint ${sp}`); throw e; }
};
async function jouer(argv, opts) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  let code;
  try { code = await main(argv, { sqlTuer: sql, ...opts }); } finally { log.mockRestore(); err.mockRestore(); }
  return { code, text: out.join("\n") };
}
const aktiv = async () => Object.fromEntries((await roh("select id::text as id, aktiv from public.profiles where id::text like '8%' order by id")).map((z) => [z.id, z.aktiv]));
const anzahlProfile = async () => Number((await roh("select count(*) as n from public.profiles"))[0].n);
const spuren = async (aktion) => (await roh("select payload from public.event_log where aktion = $1", [aktion])).length;
async function inTx(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "rep-r8-"));
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'proprietaire@probe.invalid')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'proprietaire@probe.invalid', 'disposition', 'master', true)", [MASTER]);
  await roh("insert into public.mitarbeiter (name, source_key) values ('Probe Fiche', 'R8-FICHE')");
  for (const p of P) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id(p.n), p.mail]);
    await roh("insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values ($1, $2, $3, $4, $5, $6, $7)",
      [id(p.n), p.mail, p.role, p.drole, p.droles || [], p.aktiv, p.ma || null]);
  }
}, 240000);
afterAll(async () => { if (db) await db.close(); if (dir) rmSync(dir, { recursive: true, force: true }); });

describe("R8 · lectures", () => {
  it("① toutes les requêtes sont des lectures ; le comptage ne rend QUE des nombres", async () => {
    for (const [n, q] of Object.entries(R8_ABFRAGEN)) expect(nurLesend(q), n).toBe(true);
    const z = (await sql(null, R8_ABFRAGEN.zaehlen))[0];
    expect(Object.fromEntries(Object.entries(z).map(([k, v]) => [k, Number(v)]))).toEqual({
      test_aktiv: 6, test_inaktiv: 1, test_gemeinsam_aktiv: 2, test_mit_fiche_aktiv: 1, echte_aktiv: 2 });
    const r = await jouer(["--zaehlen"]);
    expect(r.code).toBe(0);
    expect(r.text).toContain(R8_ABFRAGEN.zaehlen);
  });

  it("② le plan : 3 à archiver ; communs, lié, inactif et réel exclus ; aucune écriture, aucune adresse imprimée", async () => {
    const vor = await aktiv();
    const r = await jouer(["--welt=prod", "--erwartet=3"]);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toContain("à archiver : 3");
    expect(r.text).toContain("communs master/chefin (exclus, geste de le propriétaire) : 2");
    expect(r.text).toContain("liés à une fiche (exclus, décision de le propriétaire) : 1");
    expect(r.text).not.toMatch(/@josan-test\.invalid|@probe\.invalid/);
    expect(await aktiv()).toEqual(vor);
    const plan = r8Plan({ konten: await sql(null, R8_ABFRAGEN.konten), bindungen: await sql(null, R8_ABFRAGEN.bindungen) });
    expect(plan.lot.map((k) => k.id).sort()).toEqual([...LOT].sort());
    expect(plan.gemeinsam.map((k) => k.id).sort()).toEqual([id(3), id(4)]);
    expect(plan.gebunden.map((k) => k.id)).toEqual([id(6)]);
  });

  it("③ --erwartet manquant ou faux : refus, rc 2", async () => {
    const sans = await jouer(["--welt=prod"]);
    expect(sans.code).toBe(2);
    expect(sans.text).toContain("--erwartet=<nombre de comptes à archiver> est obligatoire");
    expect((await jouer(["--welt=prod", "--erwartet=4"])).code).toBe(2);
    expect((await jouer(["--welt=prod", "--erwartet=4", "--anwenden", AK], { freigabe: true })).code).toBe(2);
  });

  it("④ essai à blanc depuis un fichier ; une requête absente est un refus", async () => {
    const f = join(dir, "lesen.json");
    writeFileSync(f, JSON.stringify(Object.fromEntries(await Promise.all(Object.entries(R8_ABFRAGEN).map(async ([n, q]) => [n, await sql(null, q)])))));
    const r = await jouer(["--welt=prod", "--erwartet=3", `--lesen-aus=${f}`], { sqlTuer: async () => { throw new Error("aucune base"); } });
    expect(r.code, r.text).toBe(0);
    const g = join(dir, "halb.json");
    writeFileSync(g, JSON.stringify({ zaehlen: [{}], konten: [] }));
    expect((await jouer(["--welt=prod", "--erwartet=0", `--lesen-aus=${g}`])).code).toBe(2);
    expect((await jouer(["--welt=prod", "--erwartet=3", `--lesen-aus=${f}`, "--anwenden", AK], { freigabe: true })).code).toBe(2);
    //  relecture R8 m-2 : un profil RÉEL dans la lecture des comptes test → refus de TOUT l'outil (inatteignable par le SQL, atteignable par --lesen-aus)
    const lu = JSON.parse(fs.readFileSync(f, "utf8"));
    const h = join(dir, "fremd.json");
    writeFileSync(h, JSON.stringify({ ...lu, konten: [...lu.konten, { id: id(7), email: "echt7@probe.invalid", aktiv: true, role: "disposition", drole: "disponent", droles: [] }] }));
    const fr = await jouer(["--welt=prod", "--erwartet=3", `--lesen-aus=${h}`]);
    expect(fr.code).toBe(2);
    expect(fr.text).toContain("hors @josan-test.invalid");
  });
});

describe("R8 · l'écriture", () => {
  it("⑤ verrouillée ; --akteur obligatoire et réel ; --testkonto-erlaubt refusé", async () => {
    const vor = await aktiv();
    expect((await jouer(["--welt=prod", "--erwartet=3", "--anwenden", AK])).code).toBe(2);
    expect((await jouer(["--welt=prod", "--erwartet=3", "--anwenden"], { freigabe: true })).code).toBe(2);
    expect((await jouer(["--welt=prod", "--erwartet=3", "--anwenden", `--akteur=${id(2)}`], { freigabe: true })).code).toBe(2);
    //  un compte test HORS du lot (le master commun) ne porte pas l'écriture non plus
    const t = await jouer(["--welt=prod", "--erwartet=3", "--anwenden", `--akteur=${id(3)}`], { freigabe: true });
    expect(t.code).toBe(2);
    expect(t.text).toContain("compte de test");
    expect((await jouer(["--welt=prod", "--erwartet=3", "--anwenden", `--akteur=${id(2)}`, "--testkonto-erlaubt"], { freigabe: true })).code).toBe(2);
    expect((await jouer(["--welt=prod", "--zurueck=x", AK])).code).toBe(2);
    expect(await aktiv()).toEqual(vor);
  });

  //  Relecture R8 m-1 et m-5 : chaque garde du WHERE, seule, arrête l'outil.
  it.each([
    ["l'adresse devient réelle", "update public.profiles set email = 'echt-jetzt@probe.invalid' where id = $1"],
    ["le compte devient commun (droles chefin)", "update public.profiles set droles = array['disponent', 'chefin'] where id = $1"],
    ["le compte se lie à une fiche vivante", "update public.profiles set mitarbeiter_id = 'R8-FICHE' where id = $1"],
  ])("⑥ si le monde bouge entre le plan et l'écriture (%s), l'énoncé ne touche pas le compte (garde dans le WHERE)", async (_quoi, aendern) => {
    await inTx(async () => {
      let fait = false;
      const tuer = async (w, q) => {
        if (!fait && /^update public\.profiles/.test(q)) { fait = true; await roh(aendern, [LOT[0]]); }
        return sqlSp(w, q);
      };
      const r = await jouer(["--welt=prod", "--erwartet=3", "--anwenden", AK], { freigabe: true, sqlTuer: tuer });
      expect(r.code, r.text).toBe(1);
      expect(r.text).toContain("ARRÊT");
      expect((await aktiv())[LOT[0]]).toBe(true);
    });
  });

  it("⑦ archive : aktiv = false sur le lot seul, rien de supprimé, une trace par compte ; relecture 0 ; retour arrière", async () => {
    await inTx(async () => {
      const n0 = await anzahlProfile();
      const vor = await aktiv();
      const r = await jouer(["--welt=prod", "--erwartet=3", "--anwenden", AK], { freigabe: true, sqlTuer: sqlSp });
      expect(r.code, r.text).toBe(0);
      const nach = await aktiv();
      for (const k of LOT) expect(nach[k], k).toBe(false);
      for (const n of [3, 4, 5, 6, 7]) expect(nach[id(n)], `profil ${n}`).toBe(vor[id(n)]);
      expect(await anzahlProfile()).toBe(n0);
      expect(await spuren("zugang_deaktiviert")).toBe(3);
      const ts = /--pruefen=(\S+)/.exec(r.text)[1];
      const p = await jouer(["--welt=prod", `--pruefen=${ts}`], { sqlTuer: sqlSp });
      expect(p.code, p.text).toBe(0);

      // CE QU'UN COMPTE ARCHIVÉ NE PEUT PLUS FAIRE (code de l'app, pas de l'outil)
      for (const k of LOT) expect((await roh("select public.rollen_von($1::uuid) as r", [k]))[0].r, `rollen_von ${k}`).toEqual([]);
      expect((await roh("select public.rollen_von($1::uuid) as r", [id(3)]))[0].r.length).toBeGreaterThan(0);
      //  la cloche : glocke_empfaenger (la vraie fonction) ne rend plus le compte
      const empf = async (an) => (await roh("select x::text as id from public.glocke_empfaenger($1) x", [an])).map((z) => z.id);
      expect(await empf("dispo")).not.toContain(LOT[1]);
      expect(await empf(`konto:${LOT[0]}`)).toEqual([]);
      expect(await empf("dispo")).toContain(id(7));
      expect(authAnzeige({ session: { user: { id: LOT[1] } }, zustand: "ok", profil: { aktiv: false } })).toBe("kein_zugang");

      // la relecture voit un compte rouvert à la main
      await roh("update public.profiles set aktiv = true where id = $1", [LOT[1]]);
      expect((await jouer(["--welt=prod", `--pruefen=${ts}`], { sqlTuer: sqlSp })).code).toBe(1);
      await roh("update public.profiles set aktiv = false where id = $1", [LOT[1]]);
      //  m-4 : un compte commun fermé ; un ÉCHANGE de comptes réels (même nombre, autre liste)
      await roh("update public.profiles set aktiv = false where id = $1", [id(3)]);
      const c = await jouer(["--welt=prod", `--pruefen=${ts}`], { sqlTuer: sqlSp });
      expect(c.code).toBe(1);
      expect(c.text).toContain("compte commun");
      await roh("update public.profiles set aktiv = true where id = $1", [id(3)]);
      await roh("update public.profiles set aktiv = false where id = $1", [id(7)]);
      await roh("update public.profiles set aktiv = true where id = $1", [id(9)]);
      const t = await jouer(["--welt=prod", `--pruefen=${ts}`], { sqlTuer: sqlSp });
      expect(t.code).toBe(1);
      expect(t.text).toContain("même nombre, autre liste");
      await roh("update public.profiles set aktiv = true where id = $1", [id(7)]);
      await roh("update public.profiles set aktiv = false where id = $1", [id(9)]);
      expect((await jouer(["--welt=prod", `--pruefen=${ts}`], { sqlTuer: sqlSp })).code, "tout remis : 0").toBe(0);
      //  m-4 bis : une photo d'AVANT l'empreinte (staging du 06.11) se relit par le NOMBRE
      const cle = `backup:daten-reparatur:r8:${ts}`;
      await roh("update public.app_state set value = (value::jsonb - 'echteSig')::text where key = $1", [cle]);
      await roh("update public.profiles set aktiv = false where id = $1", [id(7)]);
      const alt = await jouer(["--welt=prod", `--pruefen=${ts}`], { sqlTuer: sqlSp });
      expect(alt.code).toBe(1);
      expect(alt.text).toContain("photo d'avant l'empreinte");
      expect(alt.text).toContain("au lieu de");
      await roh("update public.profiles set aktiv = true where id = $1", [id(7)]);
      //  m-3 : un compte du lot rouvert à la main avant le retour → le retour ne le compte pas
      await roh("update public.profiles set aktiv = true where id = $1", [LOT[2]]);

      // retour arrière : les seuls comptes de la photo, une trace chacun
      const z = await jouer(["--welt=prod", `--zurueck=${ts}`, AK], { freigabe: true, sqlTuer: sqlSp });
      expect(z.code, z.text).toBe(0);
      expect(z.text).toContain("2 compte(s) à réactiver sur 3");
      const back = await aktiv();
      for (const k of LOT) expect(back[k], k).toBe(true);
      expect(back[id(5)], "le compte déjà inactif avant R8 reste inactif").toBe(false);
      expect(await spuren("zugang_aktiviert"), "une trace par compte RÉACTIVÉ, pas pour celui déjà rouvert").toBe(2);
      expect(await anzahlProfile()).toBe(n0);
    });
  });
});
