// ============================================================
//  ZERO G38 (GESAMT-K4 G38, docs/AUDIT-1111/lohn.md:358) — un 2e compte sur
//  une fiche lit-il la paie de la fiche ?  Migration 20261113433220,
//  interrupteur read_from["konto.eine_fiche_ein_konto"] = 'ein'.
//  AUS = constat (mot pour mot avant) ; EIN = refus du 2e lien et paie au
//  seul compte qui porte le lien ; témoins légitimes ; retour AUS ; rejeu.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { g38Welt, schalten, paie, konto, fehlerCode, migrationSql, ANNA, ZWEIT, DRITT } from "./_g38.js";

let db, fiche;
beforeAll(async () => { ({ db, fiche } = await g38Welt()); }, 600000);
afterAll(async () => db && db.close());

const setzAktiv = (id, a) => db.query("update public.profiles set aktiv = $2 where id = $1", [id, a]);

describe("AUS (défaut) — le constat G38, mot pour mot comme avant", () => {
  it("témoin : interrupteur absent, Anna lit sa paie (pdf, liste, table)", async () => {
    expect((await db.query("select public.g38_eine_fiche_ein_konto_ein() as v")).rows[0].v).toBe(false);
    const p = await paie(db, ANNA);
    expect([p.pdf, p.meine, p.tabelle]).toEqual([1, 1, 1]);
  });
  it("un 2e compte ACTIF s'écrit sur la fiche d'Anna (aucune garde : C12 à l'arrêt)", async () => {
    expect(await fehlerCode(konto(db, ZWEIT, "zweit@g38.invalid", { mitarbeiter_id: "anna-a" }))).toBeNull();
    expect((await db.query("select mitarbeiter_uuid from public.profiles where id = $1", [ZWEIT])).rows[0].mitarbeiter_uuid).toBeNull();
  });
  it("Anna active : le 2e compte ne lit rien (A5 ② + uuid refusé) — témoin", async () => {
    const p = await paie(db, ZWEIT);
    expect([p.pdf, p.meine, p.tabelle, p.ids]).toEqual([0, 0, 0, []]);
  });
  it("CONSTAT : compte d'Anna désactivé → le 2e compte EST Anna et lit le PDF de paie", async () => {
    await setzAktiv(ANNA, false);
    const p = await paie(db, ZWEIT);
    expect(p.pdf).toBe(1);
    expect(p.ids).toContain("anna-a");
    expect([p.meine, p.tabelle]).toEqual([0, 0]);   // la table et la liste suivent l'uuid : fermées
  });
  it("CONSTAT : la réactivation d'un 2e compte n'est jugée par personne", async () => {
    await setzAktiv(ANNA, true);
    await setzAktiv(ZWEIT, false);
    expect(await fehlerCode(setzAktiv(ZWEIT, true))).toBeNull();
  });
});

describe("EIN — une fiche, un compte", () => {
  beforeAll(async () => { await schalten(db, true); });
  it("le 2e compte existant (doublon d'avant) ne lit plus le PDF quand Anna est désactivée", async () => {
    await setzAktiv(ANNA, false);
    const p = await paie(db, ZWEIT);
    expect([p.pdf, p.meine, p.tabelle, p.ids]).toEqual([0, 0, 0, []]);
  });
  it("le titulaire ne se réactive pas tant que le doublon est actif (nettoyer d'abord)", async () => {
    expect(await fehlerCode(setzAktiv(ANNA, true))).toBe("G38");
  });
  it("doublon désactivé → Anna réactivée : témoin, elle lit toujours sa paie", async () => {
    await setzAktiv(ZWEIT, false);
    expect(await fehlerCode(setzAktiv(ANNA, true))).toBeNull();
    const p = await paie(db, ANNA);
    expect([p.pdf, p.meine, p.tabelle]).toEqual([1, 1, 1]);
    expect(p.ids).toContain("anna-a");
  });
  it("refus d'un nouveau 2e compte ACTIF sur la fiche (texte KV)", async () => {
    expect(await fehlerCode(konto(db, DRITT, "dritt@g38.invalid", { mitarbeiter_id: "anna-a" }))).toBe("G38");
  });
  it("refus aussi par l'uuid de la fiche en texte, et par ' anna-a ' entouré d'espaces", async () => {
    expect(await fehlerCode(konto(db, DRITT, "dritt@g38.invalid", { mitarbeiter_id: fiche }))).toBe("G38");
    expect(await fehlerCode(konto(db, DRITT, "dritt@g38.invalid", { mitarbeiter_id: " anna-a " }))).toBe("G38");
  });
  it("refus de la réactivation du doublon tant qu'Anna est active", async () => {
    expect(await fehlerCode(setzAktiv(ZWEIT, true))).toBe("G38");
  });
  it("refus de relier un compte existant (update mitarbeiter_id) à la fiche d'Anna", async () => {
    await konto(db, DRITT, "dritt@g38.invalid", { mitarbeiter_id: "carl-c" });
    expect(await fehlerCode(db.query("update public.profiles set mitarbeiter_id = 'anna-a' where id = $1", [DRITT]))).toBe("G38");
  });
  it("légitime : un compte inactif peut porter la fiche (aucune lecture)", async () => {
    expect(await fehlerCode(db.query("update public.profiles set aktiv = false, mitarbeiter_id = 'anna-a' where id = $1", [DRITT]))).toBeNull();
    await db.query("delete from public.profiles where id = $1", [DRITT]);
  });
  it("légitime : une fiche libre se lie ; les gestes sans lien (nom, désactivation) passent", async () => {
    await konto(db, DRITT, "dritt@g38.invalid", { mitarbeiter_id: "dora-d" });
    expect(await fehlerCode(db.query("update public.profiles set name = 'Dora Dietz' where id = $1", [DRITT]))).toBeNull();
    expect(await fehlerCode(setzAktiv(ANNA, false))).toBeNull();
    expect(await fehlerCode(setzAktiv(ANNA, true))).toBeNull();
    await db.query("delete from public.profiles where id = $1", [DRITT]);
  });
  it("légitime : le compte d'Anna lui-même se réactive et garde son lien", async () => {
    expect(await fehlerCode(setzAktiv(ANNA, false))).toBeNull();
    expect(await fehlerCode(setzAktiv(ANNA, true))).toBeNull();
    expect((await db.query("select mitarbeiter_uuid::text as u from public.profiles where id = $1", [ANNA])).rows[0].u).toBe(fiche);
  });
  it("légitime (r33, adresse mal tapée) : le titulaire JAMAIS ouvert ne bloque pas le nouveau compte", async () => {
    await db.query("update auth.users set email_confirmed_at = null, last_sign_in_at = null where id = $1", [ANNA]);
    expect(await fehlerCode(konto(db, DRITT, "dritt@g38.invalid", { mitarbeiter_id: "anna-a" }))).toBeNull();
    await db.query("delete from public.profiles where id = $1", [DRITT]);
    await db.query("update auth.users set email_confirmed_at = now(), last_sign_in_at = now() where id = $1", [ANNA]);
  });
  it("légitime : un compte Dispo sans fiche n'est pas concerné", async () => {
    expect(await fehlerCode(konto(db, DRITT, "dispo-g38@g38.invalid", { role: "disposition" }))).toBeNull();
    await db.query("delete from public.profiles where id = $1", [DRITT]);
  });
});

describe("retour AUS, puis rejeu", () => {
  it("retour AUS : le constat revient (mot pour mot)", async () => {
    await schalten(db, false);
    await setzAktiv(ANNA, false);
    expect((await paie(db, ZWEIT)).pdf).toBe(0);           // ZWEIT est resté inactif (réactivation refusée sous EIN)
    expect(await fehlerCode(setzAktiv(ZWEIT, true))).toBeNull();
    expect((await paie(db, ZWEIT)).pdf).toBe(1);
    await setzAktiv(ANNA, true);
  });
  it("rejeu de la migration : idempotente, greffe posée une seule fois, AUS inchangé", async () => {
    await db.exec(migrationSql());
    await db.exec(migrationSql());
    const def = (await db.query("select pg_get_functiondef('public.app_state_profil_akte_belegt(uuid)'::regprocedure) as d")).rows[0].d;
    expect(def.split("/* 20261111429880").length - 1).toBe(1);
    expect((await db.query("select count(*)::int as n from pg_trigger where tgname = 'trg_08_g38_eine_fiche_ein_konto'")).rows[0].n).toBe(1);
    expect(await fehlerCode(konto(db, DRITT, "dritt@g38.invalid", { mitarbeiter_id: "anna-a" }))).toBeNull();
    await db.query("delete from public.profiles where id = $1", [DRITT]);
  });
  it("rejeu EIN après rejeu : même refus", async () => {
    await schalten(db, true);
    expect(await fehlerCode(konto(db, DRITT, "dritt@g38.invalid", { mitarbeiter_id: "anna-a" }))).toBe("G38");
    await schalten(db, false);
  });
  it("aucune fonction G38 n'est appelable par un client", async () => {
    const r = (await db.query(`select p.proname, has_function_privilege('authenticated', p.oid, 'execute') as a,
             has_function_privilege('anon', p.oid, 'execute') as n, p.prosecdef, p.proconfig
        from pg_proc p where p.pronamespace = 'public'::regnamespace
         and p.proname in ('g38_eine_fiche_ein_konto_ein','g38_konto_geoeffnet','g38_eine_fiche_ein_konto_trg','app_state_profil_akte_belegt')`)).rows;
    expect(r.length).toBe(4);
    for (const f of r) {
      expect([f.proname, f.a, f.n, f.prosecdef]).toEqual([f.proname, false, false, true]);
      expect(String(f.proconfig)).toMatch(/search_path/);
    }
  });
});
