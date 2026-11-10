// ============================================================
//  AUDIT2 RESTES · R9 / TEAM N1 (10.11.2026) — créer un groupe Team DEUX FOIS.
//
//  team_gruppe_anlegen (20261108203200) n'a pas de clé de demande : réponse
//  perdue puis nouvel essai = deux groupes du même nom. 20261110110500 pose
//  team_gruppe_anlegen_einmal(…, p_anfrage) À CÔTÉ : la même clé du même
//  créateur rend le groupe déjà créé ; l'ancienne signature reste intacte
//  (clients en cache). Monde team-t2k (PGlite), tout est inventé.
//  `AUDIT2_OHNE=1` : sans la migration, la fonction neuve n'existe pas (42883)
//  — c'est l'état que le client doit supporter (banc chat/audit2-restes-r9).
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";

const MIGRATION = "20261110110500_audit2_team_gruppe_anlegen_idempotent.sql";
const OHNE = process.env.AUDIT2_OHNE === "1";
const id = (n) => KONTEN[n].sub;
const K1 = "aaaaaaaa-0000-4000-8000-000000000001";
const K2 = "aaaaaaaa-0000-4000-8000-000000000002";
const K3 = "aaaaaaaa-0000-4000-8000-000000000003";
let db;
const r1 = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
const einmal = (wer, name, mitglieder, anfrage, typ = "allgemein") => r1(wer, "select public.team_gruppe_anlegen_einmal($1, $2, $3, $4) r", [name, typ, mitglieder, anfrage]);
const alt = (wer, name, mitglieder) => r1(wer, "select public.team_gruppe_anlegen($1, 'allgemein', $2) r", [name, mitglieder]);
const gruppen = async (name) => (await db.query("select id, erstellt_von, anfrage from public.team_gruppen where name = $1 order by erstellt_am", [name])).rows;
const mitglieder = async (g) => (await db.query("select profil, verwalter from public.team_gruppen_mitglieder where gruppe = $1 order by profil", [g])).rows;

beforeAll(async () => { db = await weltAufbauen({ ohne: OHNE ? [MIGRATION] : [] }); }, 600000);
afterAll(async () => { await db?.close(); });

describe.skipIf(OHNE)("audit2 R9 · la même demande ne crée qu'UN groupe", () => {
  it("① réponse perdue puis nouvel essai (même clé) : le MÊME groupe, un seul en base, mêmes membres", async () => {
    const a = await einmal("tom", "Nachtschicht Nord", [id("anna"), id("eva")], K1);
    expect(a).toMatch(/^[0-9a-f-]{36}$/);
    const b = await einmal("tom", "Nachtschicht Nord", [id("anna"), id("eva")], K1);
    expect(b).toBe(a);
    const g = await gruppen("Nachtschicht Nord");
    expect(g.length).toBe(1);
    expect(g[0]).toEqual({ id: a, erstellt_von: id("tom"), anfrage: K1 });
    expect(await mitglieder(a)).toEqual([
      { profil: id("tom"), verwalter: true }, { profil: id("eva"), verwalter: false }, { profil: id("anna"), verwalter: false }]);
  });

  it("② le rejeu rend le groupe créé, même si la saisie rejouée diffère : rien n'est créé ni modifié", async () => {
    const a = (await gruppen("Nachtschicht Nord"))[0].id;
    expect(await einmal("tom", "Anderer Name", [id("ben")], K1)).toBe(a);
    expect((await gruppen("Anderer Name")).length).toBe(0);
    expect((await mitglieder(a)).length).toBe(3);
  });

  it("③ une AUTRE clé est une autre demande : un second groupe du même nom reste possible, exprès", async () => {
    const b = await einmal("tom", "Nachtschicht Nord", [id("anna")], K2);
    expect(b).toMatch(/^[0-9a-f-]{36}$/);
    expect((await gruppen("Nachtschicht Nord")).map((x) => x.anfrage)).toEqual([K1, K2]);
  });

  it("④ la clé d'un AUTRE créateur ne rend jamais son groupe : Eva, même clé, crée le sien", async () => {
    const tom = (await gruppen("Nachtschicht Nord"))[0].id;
    const eva = await einmal("eva", "Evas Runde", [id("anna")], K1);
    expect(eva).toMatch(/^[0-9a-f-]{36}$/);
    expect(eva).not.toBe(tom);
    expect((await gruppen("Evas Runde"))[0].erstellt_von).toBe(id("eva"));
  });

  it("⑤ sans clé (null) : exactement l'ancienne — chaque appel crée", async () => {
    const a = await einmal("tom", "Ohne Schluessel", [], null);
    const b = await einmal("tom", "Ohne Schluessel", [], null);
    expect(a).not.toBe(b);
    expect((await gruppen("Ohne Schluessel")).map((x) => x.anfrage)).toEqual([null, null]);
  });

  it("⑥ mêmes gardes que l'ancienne : droit, compte actif, Testkonto, anon, nom, type, membre interdit — et un refus ne laisse rien", async () => {
    const vorher = (await db.query("select count(*)::int n from public.team_gruppen")).rows[0].n;
    expect(await einmal("anna", "Von Anna", [], K3), "Mitarbeiter sans schreiben.chat_gruppen").toBe("42501");
    expect(await einmal("alt", "Von Alt", [], K3), "compte désactivé").toBe("42501");
    expect(await einmal("probe", "Von Probe", [], K3), "Testkonto").toBe("42501");
    expect(await einmal(null, "Von Anon", [], K3), "anon").toBe("42501");
    expect(await einmal("tom", "   ", [], K3)).toBe("22023");
    expect(await einmal("tom", "x".repeat(81), [], K3)).toBe("22023");
    expect(await einmal("tom", "Falscher Typ", [], K3, "geheim")).toBe("22023");
    expect(await einmal("tom", "Mit Alt", [id("alt")], K3), "membre désactivé").toBe("22023");
    expect((await db.query("select count(*)::int n from public.team_gruppen")).rows[0].n).toBe(vorher);
    // les mêmes appels par l'ancienne signature rendent les mêmes codes
    expect(await alt("anna", "Von Anna", [])).toBe("42501");
    expect(await alt("tom", "   ", [])).toBe("22023");
    expect(await alt("tom", "Mit Alt", [id("alt")])).toBe("22023");
    // la clé d'un essai refusé reste utilisable : la saisie corrigée crée
    expect(await einmal("tom", "Nach der Korrektur", [], K3)).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("⑦ le créateur qui a perdu le droit ne rejoue rien : 42501, comme l'ancienne", async () => {
    await db.query("delete from public.role_permissions where permission = 'schreiben.chat_gruppen' and rolle = 'einsatzleiter'");
    expect(await einmal("eva", "Evas Runde", [id("anna")], K1)).toBe("42501");
  });

  it("⑧ l'ancienne signature est intacte (clients en cache) : même définition qu'en 20261108203200, mêmes droits", async () => {
    const g = await alt("tom", "Alte Signatur", [id("anna")]);
    expect(g).toMatch(/^[0-9a-f-]{36}$/);
    expect((await gruppen("Alte Signatur"))[0].anfrage).toBe(null);
    const fn = (await db.query(`select p.proname, pg_get_function_identity_arguments(p.oid) args, p.prosecdef, p.proconfig,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth,
        has_function_privilege('service_role', p.oid, 'execute') dienst
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname in ('team_gruppe_anlegen', 'team_gruppe_anlegen_einmal') order by p.proname`)).rows;
    expect(fn).toEqual([
      { proname: "team_gruppe_anlegen", args: "p_name text, p_typ text, p_mitglieder uuid[]", prosecdef: true, proconfig: ['search_path=""'], anon: false, auth: true, dienst: true },
      { proname: "team_gruppe_anlegen_einmal", args: "p_name text, p_typ text, p_mitglieder uuid[], p_anfrage uuid", prosecdef: true, proconfig: ['search_path=""'], anon: false, auth: true, dienst: true },
    ]);
  });

  it("⑨ la table reste fermée : RLS active, aucune policy, la colonne neuve illisible par un client", async () => {
    const t = (await db.query("select relrowsecurity from pg_class where oid = 'public.team_gruppen'::regclass")).rows[0];
    expect(t.relrowsecurity).toBe(true);
    expect((await db.query("select count(*)::int n from pg_policies where schemaname = 'public' and tablename = 'team_gruppen'")).rows[0].n).toBe(0);
    for (const wer of ["tom", null]) {
      const r = await als(db, wer, () => db.query("select anfrage from public.team_gruppen")).then((x) => x.rows.length, (e) => e.code);
      expect(r === "42501" || r === 0, `${wer || "anon"} ne lit aucune clé (${r})`).toBe(true);
    }
  });

  it("⑩ rejouable : la migration passe une seconde fois sans rien changer", async () => {
    const fs = await import("node:fs");
    const sql = fs.readFileSync(new URL("../../../supabase/migrations/" + MIGRATION, import.meta.url), "utf8");
    const vorher = (await db.query("select count(*)::int n from public.team_gruppen")).rows[0].n;
    await db.exec(sql);
    expect((await db.query("select count(*)::int n from public.team_gruppen")).rows[0].n).toBe(vorher);
    expect(await einmal("tom", "Nachtschicht Nord", [], K1)).toBe((await gruppen("Nachtschicht Nord"))[0].id);
  });
});

describe.skipIf(!OHNE)("audit2 R9 · sans la migration (l'état que le client doit supporter)", () => {
  it("la fonction neuve n'existe pas (42883) ; l'ancienne crée comme avant", async () => {
    expect(await einmal("tom", "Vor der Migration", [], K1)).toBe("42883");
    expect(await alt("tom", "Vor der Migration", [])).toMatch(/^[0-9a-f-]{36}$/);
  });
});
