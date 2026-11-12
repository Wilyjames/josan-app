// ============================================================
//  G41 · DÉCISION DE LE PROPRIÉTAIRE (09.11.2026, audit Business) : « plan:week:*
//  exige plan.write ; journaux en ajout seul ».
//  Migration : 20261109110100_g41_planwoche_recht_journale_anhaengen.sql.
//
//  ① plan:week:* : écrit qui porte plan.write ou un droit nommé de cellule ;
//    qm, statistiker, projektmanager, unterkunft, fahrgemeinschaft NE l'écrivent
//    plus (c'était le défaut G41). Le Mitarbeiter garde son repli.
//  ② state:admin_reset_audit : ajout seul ; ni réécriture, ni troncature, ni
//    effacement ; le service serveur n'est pas jugé.
//  ③ state:kaskade_journal : une cascade ouverte ne disparaît pas ; se fermer
//    en place passe ; l'archive des fermées ne se vide pas.
//  Mutant : sans la migration G41 → ROUGE (① qm écrit, ② la troncature passe).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { ALLE_PROFILE } from "../../lib/roles.js";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const uid = (i) => `00000000-0000-4000-8000-0000041a${String(i).padStart(4, "0")}`;
const MA = uid(99);
const WOCHE = "plan:week:2026-11-09";
const OHNE_PLANRECHT = ["fahrgemeinschaft", "projektmanager", "qm", "statistiker", "unterkunft"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  const claims = JSON.stringify({ sub, user_role: "dispo", role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const wer = (p) => uid(ALLE_PROFILE.indexOf(p));
const setzen = (sub, key, wert) => als(sub, () =>
  q("update public.app_state set value = $2, updated_at = now() where key = $1 returning key", [key, JSON.stringify(wert)]));
const versuch = async (fn) => { try { await fn(); return "ok"; } catch (e) { return String(e.message || e); } };
const lesen = async (key) => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const konten = ALLE_PROFILE.map((p, i) => [uid(i), `${p}41@test`, "dispo", p]);
  konten.push([MA, "ma41@test", "mitarbeiter", null]);
  for (const [id, email, role, drole] of konten) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, email]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)", [id, email, role, drole]);
  }
  await db.query("update public.app_state_matrix_schalter set scharf = true");
  // G41 ne dépend PAS du levier S1 (schreiben_scharf, 20261103180290) : sa lecture
  // en prod manque (G4). Le banc le coupe pour montrer que G41 ferme seul.
  await db.query("update public.app_state_matrix_schalter set schreiben_scharf = false");
  for (const k of [WOCHE, "state:admin_reset_audit", "state:kaskade_journal"])
    await db.query("insert into public.app_state (key, value) values ($1, '[]') on conflict (key) do nothing", [k]);
}, 300000);

describe("G41 ① · plan:week:* exige un droit d'écriture du Plan", () => {
  it("les cinq profils sans droit du Plan n'écrivent plus une semaine", async () => {
    const ist = [];
    for (const p of ALLE_PROFILE)
      if ((await setzen(wer(p), WOCHE, { blocks: [] })).length === 0) ist.push(p);
    expect(ist.sort()).toEqual(OHNE_PLANRECHT);
  });
  it("Plan, Lohn (Durchführung), Verwaltung, LNB gardent leurs gestes mesurés", async () => {
    for (const p of ["master", "chefin", "einsatzleiter", "lohn", "verwaltung", "lnb", "teamleiter"])
      expect((await setzen(wer(p), WOCHE, { blocks: [] })).length, p).toBe(1);
  });
  it("le Mitarbeiter : la lacune se tait", async () => {
    expect(await als(MA, async () => (await q("select public.app_state_luecken_urteil($1) as u", [WOCHE]))[0].u)).toBeNull();
  });
  it("le préfixe demo: est jugé sur le nom réel", async () => {
    expect(await als(wer("qm"), async () => (await q("select public.app_state_luecken_urteil($1) as u", ["demo:" + WOCHE]))[0].u)).toBe(false);
  });
});

describe("G41 ② · state:admin_reset_audit, ajout seul", () => {
  const A1 = { id: "admin-1", aktion: "protokolle_geloescht", grund: "Muster" };
  const A2 = { id: "admin-2", aktion: "werksreset", grund: "Muster" };
  it("un profil sans config.write n'écrit pas l'audit", async () => {
    expect((await setzen(wer("qm"), "state:admin_reset_audit", [A1])).length).toBe(0);
    expect((await setzen(wer("einsatzleiter"), "state:admin_reset_audit", [A1])).length).toBe(0);
  });
  it("le master ajoute ; il ne tronque, ne réécrit ni n'efface", async () => {
    expect((await setzen(wer("master"), "state:admin_reset_audit", [A1])).length).toBe(1);
    expect((await setzen(wer("master"), "state:admin_reset_audit", [A1, A2])).length).toBe(1);
    expect(await versuch(() => setzen(wer("master"), "state:admin_reset_audit", []))).toMatch(/G41/);
    expect(await versuch(() => setzen(wer("master"), "state:admin_reset_audit", [A2]))).toMatch(/G41/);
    expect(await versuch(() => setzen(wer("master"), "state:admin_reset_audit", [{ ...A1, grund: "anders" }, A2]))).toMatch(/G41/);
    // effacer : refusé (par la RLS sans bruit, ou par le déclencheur G41) — la ligne reste.
    await versuch(() => als(wer("master"), () => q("delete from public.app_state where key = 'state:admin_reset_audit'")));
    expect(await lesen("state:admin_reset_audit")).toEqual([A1, A2]);
  });
  it("la maintenance serveur (sans jeton utilisateur) n'est pas jugée", async () => {
    await db.query("update public.app_state set value = $1 where key = 'state:admin_reset_audit'", [JSON.stringify([A1, A2])]);
    expect(await lesen("state:admin_reset_audit")).toEqual([A1, A2]);
  });
});

describe("G41 ③ · state:kaskade_journal, une cascade ouverte ne disparaît pas", () => {
  const offen = { id: "k-1", art: "baustelle", offen: true };
  const zu = (i) => ({ id: `z-${i}`, art: "baustelle", offen: false, beendetAm: `2026-11-0${(i % 9) + 1}T00:00:00Z` });
  it("un profil sans droit du Plan n'écrit pas le journal", async () => {
    expect((await setzen(wer("statistiker"), "state:kaskade_journal", [offen])).length).toBe(0);
  });
  it("ouvrir, fermer en place, borner l'archive à 20 : passe", async () => {
    const E = wer("einsatzleiter");
    expect((await setzen(E, "state:kaskade_journal", [offen, zu(1), zu(2)])).length).toBe(1);
    expect((await setzen(E, "state:kaskade_journal", [{ ...offen, offen: false }, zu(1), zu(2)])).length).toBe(1);
    const viele = Array.from({ length: 22 }, (_, i) => zu(i));
    expect((await setzen(E, "state:kaskade_journal", viele)).length).toBe(1);
    expect((await setzen(E, "state:kaskade_journal", viele.slice(-20))).length).toBe(1);
  });
  it("faire disparaître une cascade ouverte, ou vider l'archive : refusé", async () => {
    const E = wer("einsatzleiter");
    // départ posé par la maintenance serveur (non jugée) : une ouverte, deux fermées.
    await db.query("update public.app_state set value = $1 where key = 'state:kaskade_journal'", [JSON.stringify([offen, zu(1), zu(2)])]);
    expect(await versuch(() => setzen(E, "state:kaskade_journal", [zu(1), zu(2)]))).toMatch(/ouverte/);
    expect(await versuch(() => setzen(E, "state:kaskade_journal", [offen]))).toMatch(/archive/);
    expect(await versuch(() => setzen(E, "state:kaskade_journal", {}))).toMatch(/liste/);
  });
});
