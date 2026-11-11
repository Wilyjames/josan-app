// ============================================================
//  LOT G 3 (11.11.2026) — nummer_ziehen (20261111107000) sous un vrai Postgres
//  (PGlite, toutes les migrations), et le VRAI client (lib/serverNummer.js,
//  modules/projekte/nachtragNummer.js) branché dessus.
//
//   ① interrupteur AUS (défaut) : {ok:false, grund:"aus"}, RIEN n'est écrit ;
//   ② EIN : la suite part APRÈS le plancher (le plus haut numéro existant),
//      continue sans doublon, un plancher plus bas ne fait jamais reculer ;
//   ③ la même demande rejouée reçoit le même numéro — sauf s'il est déjà dans
//      les données (plancher ≥ numéro) : alors c'est un geste neuf ;
//   ④ zones indépendantes ;
//   ⑤ droits : tirer = pouvoir ÉCRIRE la clé du domaine, profil par profil
//      (parité avec app_state_schreibbar) ; un refus n'avance aucun compteur ;
//   ⑥ entrées invalides : refus nommé, rien d'écrit ;
//   ⑦ 40 tirages lancés ensemble : 40 numéros distincts, suite sans trou ;
//   ⑧ privilèges : anon exclu, tables fermées, SECURITY DEFINER + search_path ;
//   ⑨ migration rejouée : idempotente, les compteurs ne bougent pas ;
//   ⑩ deux appareils qui voient la MÊME liste : AUS → le même numéro (le défaut
//      d'aujourd'hui, témoin) ; EIN → deux numéros différents.
//  Limite dite : PGlite n'a qu'une connexion — le verrou FOR UPDATE entre deux
//  transactions réellement parallèles n'y est pas observable ; la clé primaire
//  (domaene, bereich, nummer) porte la même garantie par construction.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base, PROFILE } from "../w4/_r32.js";
import { U } from "../w4/_ma-schreiben.js";
import { _nummernTuerFuerBank } from "../../lib/serverNummer.js";
import { nachtragNrVergeben, nachtragAnfrage } from "../../modules/projekte/nachtragNummer.js";

const MIGRATION = path.join(process.cwd(), "supabase", "migrations", "20261111107000_lot_g_nummer_ziehen.sql");
const MIGRATION_2 = path.join(process.cwd(), "supabase", "migrations", "20261111107100_lot_g_nummern_akte_dokumentation.sql");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  const claims = JSON.stringify({ sub: U[wer], user_role: wer === "anna" || wer === "bert" ? "mitarbeiter" : "dispo", role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const ziehen = (wer, domaene, bereich, boden, anfrage) => als(wer, () => db.query("select public.nummer_ziehen($1, $2, $3, $4) r", [domaene, bereich, boden, anfrage]))
  .then((x) => x.rows[0].r, (e) => ({ fehler: e.code }));
const schreibbar = (wer, key) => als(wer, () => db.query("select public.app_state_schreibbar($1) r", [key])).then((x) => x.rows[0].r);
const schalter = (wert) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (public.app_config.value - 'nummern_server') || excluded.value`, [JSON.stringify(wert ? { nummern_server: wert } : {})]);
const stand = async () => Object.fromEntries((await q("select domaene, bereich, stand from public.nummern_zaehler order by 1, 2")).map((r) => [r.domaene + "|" + r.bereich, Number(r.stand)]));
const vergaben = async () => Number((await q("select count(*) n from public.nummern_vergaben"))[0].n);
let an = 0; const A = () => "anfrage-lotg-" + String(++an).padStart(4, "0");
let LOHN, PM;   // un profil qui peut écrire state:lohnklaerung / state:nachtraege (lu dans la base, pas supposé)

beforeAll(async () => {
  db = await r32Base();
  for (const p of PROFILE) { if (!LOHN && await schreibbar(p, "state:lohnklaerung")) LOHN = p; if (!PM && await schreibbar(p, "state:nachtraege")) PM = p; }
  expect(LOHN, "un profil écrit state:lohnklaerung").toBeTruthy();
  expect(PM, "un profil écrit state:nachtraege").toBeTruthy();
}, 600000);
afterAll(async () => { if (db) await db.close(); });
afterEach(() => { _nummernTuerFuerBank(null); });

describe("LOT G 3 · ① interrupteur AUS par défaut", () => {
  it("la fonction répond « aus » et n'écrit rien", async () => {
    expect(await ziehen(LOHN, "lohnklaerung", "2026-09", 14, A())).toEqual({ ok: false, grund: "aus" });
    await schalter("an");   // toute autre valeur que « ein »
    expect(await ziehen(LOHN, "lohnklaerung", "2026-09", 14, A())).toEqual({ ok: false, grund: "aus" });
    expect(await stand()).toEqual({});
    expect(await vergaben()).toBe(0);
  });
});

describe("LOT G 3 · interrupteur EIN", () => {
  beforeAll(async () => { await schalter("ein"); });

  it("② la suite part après le plancher, continue sans doublon, ne recule jamais", async () => {
    expect(await ziehen(LOHN, "lohnklaerung", "2026-09", 14, A())).toEqual({ ok: true, nummer: 15, wiederholt: false });
    expect(await ziehen(LOHN, "lohnklaerung", "2026-09", 14, A())).toEqual({ ok: true, nummer: 16, wiederholt: false });
    expect((await ziehen(LOHN, "lohnklaerung", "2026-09", 3, A())).nummer, "un client qui voit moins ne fait pas reculer").toBe(17);
    expect((await ziehen(LOHN, "lohnklaerung", "2026-09", 30, A())).nummer, "un ancien client a posé 30 à la main : rattrapé").toBe(31);
    expect((await stand())["lohnklaerung|2026-09"]).toBe(31);
  });

  it("③ la même demande rejouée : le même numéro ; déjà dans les données : un numéro neuf", async () => {
    const a = A();
    const eins = await ziehen(LOHN, "lohnklaerung", "2026-10", 0, a);
    expect(eins).toEqual({ ok: true, nummer: 1, wiederholt: false });
    expect(await ziehen(LOHN, "lohnklaerung", "2026-10", 0, a), "collision puis rejeu : rien n'est brûlé").toEqual({ ok: true, nummer: 1, wiederholt: true });
    expect((await stand())["lohnklaerung|2026-10"]).toBe(1);
    expect(await ziehen(LOHN, "lohnklaerung", "2026-10", 1, a), "le n° 1 est posé : la même clé ne le rend plus").toEqual({ ok: true, nummer: 2, wiederholt: false });
  });

  it("④ les zones sont indépendantes", async () => {
    expect((await ziehen(PM, "nachtrag", "projekt-A", 2, A())).nummer).toBe(3);
    expect((await ziehen(PM, "nachtrag", "projekt-B", 0, A())).nummer).toBe(1);
    expect((await ziehen(PM, "nachtrag", "projekt-A", 2, A())).nummer).toBe(4);
  });

  it("⑤ tirer = pouvoir écrire la clé du domaine, pour chaque profil et pour un Mitarbeiter ; un refus n'avance rien", async () => {
    for (const [domaene, key, bereich] of [["lohnklaerung", "state:lohnklaerung", "2027-01"], ["nachtrag", "state:nachtraege", "projekt-R"], ["auditmappe", "state:auditmappen", ""], ["akte", "state:akten", "2027"], ["dokumentation", "state:dokumentationen", "2027-EL"]]) {
      for (const wer of [...PROFILE, "anna", "bert"]) {
        const darf = await schreibbar(wer, key);
        const avant = await stand(); const n = await vergaben();
        const r = await ziehen(wer, domaene, bereich, 0, A());
        if (darf) expect(r.ok, `${wer} écrit ${key} : il tire`).toBe(true);
        else {
          expect(r, `${wer} n'écrit pas ${key} : refusé`).toEqual({ fehler: "42501" });
          expect(await stand(), `${wer} : aucun compteur n'a bougé`).toEqual(avant);
          expect(await vergaben()).toBe(n);
        }
      }
    }
  });

  it("⑥ entrées invalides : refus nommé, rien d'écrit", async () => {
    const avant = await stand(); const n = await vergaben();
    expect(await ziehen(LOHN, "rechnung", "x", 0, A())).toEqual({ ok: false, grund: "unbekannt" });
    expect(await ziehen(LOHN, "lohnklaerung", "septembre", 0, A())).toEqual({ ok: false, grund: "bereich" });
    for (const [d, key, b] of [["akte", "state:akten", "26"], ["dokumentation", "state:dokumentationen", "2026|EL"]]) {
      const wer = (await Promise.all(PROFILE.map(async (p) => [p, await schreibbar(p, key)]))).find((x) => x[1]);
      if (wer) expect(await ziehen(wer[0], d, b, 0, A()), d + " : zone hors forme").toEqual({ ok: false, grund: "bereich" });
    }
    expect(await ziehen(LOHN, "lohnklaerung", "2026-09", 0, "kurz")).toEqual({ ok: false, grund: "anfrage" });
    expect(await ziehen(LOHN, "lohnklaerung", "2026-09", 0, null)).toEqual({ ok: false, grund: "anfrage" });
    expect(await ziehen(LOHN, "lohnklaerung", "2026-09", 10000000, A()), "un plancher absurde ne fait pas sauter la suite").toEqual({ ok: false, grund: "boden" });
    expect(await stand()).toEqual(avant);
    expect(await vergaben()).toBe(n);
    await db.query("select set_config('request.jwt.claims', '', false)");
    expect(await db.query("select public.nummer_ziehen('lohnklaerung', '2026-09', 0, 'anfrage-sans-session')").then(() => "ok", (e) => e.code), "sans session").toBe("42501");
  });

  it("⑦ 40 tirages lancés ensemble : 40 numéros distincts, sans trou", async () => {
    const r = [];
    for (let i = 0; i < 40; i++) r.push(await ziehen(LOHN, "lohnklaerung", "2026-11", 0, A()));
    const n = r.map((x) => x.nummer);
    expect(new Set(n).size).toBe(40);
    expect([...n].sort((a, b) => a - b)).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
    const j = await q("select nummer from public.nummern_vergaben where domaene = 'lohnklaerung' and bereich = '2026-11' order by nummer");
    expect(j.map((x) => Number(x.nummer))).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
  });

  it("⑧ privilèges : anon exclu ; tables fermées aux comptes ; SECURITY DEFINER, search_path fixé", async () => {
    const p = await q(`select p.proname, has_function_privilege('anon', p.oid, 'EXECUTE') n, has_function_privilege('authenticated', p.oid, 'EXECUTE') a, p.prosecdef d, p.proconfig c
                         from pg_proc p where p.proname in ('nummer_ziehen', 'nummern_server_an') order by 1`);
    expect(p).toEqual([
      { proname: "nummer_ziehen", n: false, a: true, d: true, c: ["search_path=public, pg_temp"] },
      { proname: "nummern_server_an", n: false, a: true, d: true, c: ["search_path=public, pg_temp"] }]);
    // Les tables : RLS allumée et AUCUNE policy — un compte ne lit ni n'écrit rien, quels que soient ses droits de table
    // (le socle de banc rend les droits de table par défaut de Supabase APRÈS les migrations ; c'est la RLS qui ferme).
    for (const t of ["nummern_domaenen", "nummern_zaehler", "nummern_vergaben"]) {
      const m = await q(`select c.relrowsecurity rls, (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname)::int pol from pg_class c where c.oid = 'public.${t}'::regclass`);
      expect(m, t).toEqual([{ rls: true, pol: 0 }]);
      expect(Number((await q(`select count(*) n from public.${t}`))[0].n), t + " : il y a des lignes").toBeGreaterThan(0);
      expect(await als(LOHN, () => db.query(`select count(*)::int n from public.${t}`)).then((x) => x.rows[0].n, (e) => e.code), t + " : un compte n'en voit aucune").toSatisfy((v) => v === 0 || v === "42501");
    }
    expect(await als(LOHN, () => db.query("insert into public.nummern_zaehler (domaene, bereich, stand) values ('lohnklaerung', '2099-01', 500)")).then(() => "ok", (e) => e.code), "un compte ne pose pas un compteur à la main").toBe("42501");
    expect(await als(LOHN, () => db.query("update public.nummern_zaehler set stand = 0 returning 1")).then((x) => x.rows.length, (e) => e.code), "ni ne le remet à zéro").toSatisfy((v) => v === 0 || v === "42501");
  });

  it("⑨ la migration rejouée est idempotente : compteurs et journal intacts", async () => {
    const avant = await stand(); const n = await vergaben();
    for (const m of [MIGRATION, MIGRATION_2, MIGRATION, MIGRATION_2]) await db.exec(readFileSync(m, "utf8"));
    expect(await stand()).toEqual(avant);
    expect(await vergaben()).toBe(n);
    expect((await q("select count(*) n from public.nummern_domaenen"))[0].n).toBe(5);
  });

  it("⑩ la migration ne supprime rien et ne touche ni policy ni droit existant", () => {
    const sql = (readFileSync(MIGRATION, "utf8") + readFileSync(MIGRATION_2, "utf8")).replace(/--.*$/gm, "");
    expect(sql).not.toMatch(/\b(drop|truncate|delete\s+from)\b/i);
    expect(sql).not.toMatch(/role_permissions|create policy|alter policy|public\.app_state\b(?!_schreibbar)/i);
    expect(sql).not.toMatch(/update\s+public\.app_config|insert\s+into\s+public\.app_config/i);
  });
});

describe("LOT G 3 · ⑩ deux appareils voient la même liste (vrai client, vrai serveur)", () => {
  const liste = [{ projektId: "projekt-Z", nr: "N-001" }, { projektId: "projekt-Z", nr: "N-002" }, { projektId: "autre", nr: "N-009" }];
  const tuer = (ein) => ({ an: () => ein, rpc: async (name, args) => als(PM, () => db.query(`select public.${name}($1, $2, $3, $4) r`, [args.p_domaene, args.p_bereich, args.p_boden, args.p_anfrage])).then((x) => x.rows[0].r) });

  it("interrupteur client AUS : aucun appel, le même numéro des deux côtés (le défaut d'aujourd'hui)", async () => {
    let appels = 0; _nummernTuerFuerBank({ an: () => false, rpc: async () => { appels++; return null; } });
    expect([await nachtragNrVergeben(liste, "projekt-Z", nachtragAnfrage()), await nachtragNrVergeben(liste, "projekt-Z", nachtragAnfrage())]).toEqual(["N-003", "N-003"]);
    expect(appels).toBe(0);
  });
  it("EIN : deux numéros différents, après l'existant ; le rejeu d'un geste garde le sien", async () => {
    await schalter("ein"); _nummernTuerFuerBank(tuer(true));
    const a = nachtragAnfrage(), b = nachtragAnfrage();
    const eins = await nachtragNrVergeben(liste, "projekt-Z", a);
    const zwei = await nachtragNrVergeben(liste, "projekt-Z", b);
    expect([eins, zwei]).toEqual(["N-003", "N-004"]);
    expect(await nachtragNrVergeben(liste, "projekt-Z", b), "collision → relecture (même liste) → rejeu").toBe("N-004");
  });
  it("client EIN mais serveur AUS (bascule en cours) : le calcul local, sans erreur", async () => {
    await schalter(null); _nummernTuerFuerBank(tuer(true));
    expect(await nachtragNrVergeben(liste, "projekt-Z", nachtragAnfrage())).toBe("N-003");
    await schalter("ein");
  });
});
