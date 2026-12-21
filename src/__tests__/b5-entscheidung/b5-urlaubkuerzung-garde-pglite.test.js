// ============================================================
//  13.11.2026 · B5 — migration 20261113433060 (cadre A.mig qwvt ⑥).
//  state:urlaubkuerzung : avec le droit lohn.urlaubkuerzung_entscheiden → écrit et lu ;
//  sans le droit (15 profils + MA) → 42501 ; mois clos → 42501 ; anon → 42501 ;
//  MUTANT (monde sans la migration) : un profil sans le droit écrit → le banc le voit.
//  Le droit va au rôle lohn + administrator (décision M4 n3qj) ; rien n'est retiré à personne.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

const MIG = "20261113433310_b5_urlaubkuerzung_entscheidung.sql";   // train 41 : ex-433060, renumérotée (A.mig 14.11)
const K = "state:urlaubkuerzung";
let alt, neu;
const eintrag = (monat, x = {}) => ({ "b5|2026": { maId: "b5", name: "MA-B5", jahr: 2026, monat, entscheidung: "anwenden", tage: 1.5, grund: "geprüft", von: "Lohnbüro", am: "2026-11-13T10:00:00.000Z", status: "gilt", ...x } });
const roh = async (db, sql, p) => { await db.exec("set session_replication_role = replica"); try { await db.query(sql, p); } finally { await db.exec("set session_replication_role = origin"); } };
const schliessen = (db, monat) => roh(db, `insert into public.app_state (key, value) values ('state:monatsabschluss', $1)
  on conflict (key) do update set value = (coalesce(nullif(public.app_state.value, ''), '{}')::jsonb || $1::jsonb)::text`, [JSON.stringify({ [monat]: { status: "geschlossen" } })]);
const oeffnen = (db) => roh(db, "delete from public.app_state where key = 'state:monatsabschluss'");
const leeren = (db) => roh(db, "delete from public.app_state where key = $1", [K]);
const schreiben = (db, wer, wert) => als(db, wer, async () => {
  await db.exec("begin");
  try {
    await db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [K, JSON.stringify(wert)]);
    await db.exec("commit"); return "ok";
  } catch (e) { await db.exec("rollback"); return { code: e.code, hint: e.hint }; }
});
const recht = async (db) => (await db.query("select rolle::text r from public.role_permissions where permission = 'lohn.urlaubkuerzung_entscheiden' order by 1")).rows.map((x) => x.r);
const schreibLohn = async (db) => (await db.query("select rolle::text r from public.role_permissions where permission = 'schreiben.lohn' order by 1")).rows.map((x) => x.r);

// La base pose les droits de PRODUCTION (supabase/baseline/rollenrechte-produktion.json) APRÈS les migrations :
// on rejoue donc la migration sur ces droits, comme à la pose (catalogue retiré d'abord = première pose).
const posieren = async (db) => {
  await db.exec("set session_replication_role = replica"); await db.exec("delete from public.rechte_katalog where recht = 'lohn.urlaubkuerzung_entscheiden'"); await db.exec("set session_replication_role = origin");
  await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8")));
};
beforeAll(async () => { alt = await basisAufbauen({ ohne: [MIG] }); neu = await basisAufbauen(); await posieren(neu); }, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("B5 · migration 433060 : le droit, la clé, la garde", () => {
  it("le droit neuf va au rôle lohn + administrator SEULEMENT (décision M4 n3qj) ; la Geschäftsführung ne l'a pas d'office ; schreiben.lohn ne bouge pas", async () => {
    expect(await schreibLohn(neu)).toEqual(await schreibLohn(alt));
    expect(await recht(neu)).toEqual(["administrator", "lohn"]);
    // n°1001 (22.11) : la baseline est l'export prod du 22.11 (+71/−4 vs 03.11) ; 433060 y est posée, ses deux lignes
    // [administrator|lohn, lohn.urlaubkuerzung_entscheiden] font partie des +71 — le monde « sans la migration » les porte
    // donc par la baseline (03.11 : personne) ; la garde, elle, lui manque toujours.
    expect(await recht(alt)).toEqual(["administrator", "lohn"]);
    await leeren(neu); await oeffnen(neu);
    expect((await schreiben(neu, "chefin", eintrag("2026-10"))).hint).toBe("urlaubkuerzung_recht");
  });
  it("lohn (porteur) : écrit, puis relit ; mois ouvert", async () => {
    await leeren(neu); await oeffnen(neu);
    expect(await schreiben(neu, "lohn", eintrag("2026-10"))).toBe("ok");
    const v = await als(neu, "lohn", () => neu.query("select value from public.app_state where key = $1", [K]));
    expect(JSON.parse(v.rows[0].value)["b5|2026"].tage).toBe(1.5);
  });
  it("lecture : le porteur lit la clé ; un profil sans le droit (einsatzleiter, qm, MA) ne la voit pas", async () => {
    await leeren(neu); await oeffnen(neu);
    expect(await schreiben(neu, "lohn", eintrag("2026-10"))).toBe("ok");
    const n = async (wer) => (await als(neu, wer, () => neu.query("select 1 from public.app_state where key = $1", [K]))).rows.length;
    expect(await n("lohn")).toBe(1);
    for (const wer of ["einsatzleiter", "qm", "ma"]) expect(await n(wer), wer).toBe(0);
  });
  it("sans le droit (tous les autres profils + MA) : 42501, rien n'est écrit", async () => {
    const porteurs = new Set((await recht(neu)).map((r) => (r === "administrator" ? "master" : r === "geschaeftsfuehrung" ? "chefin" : r)));
    for (const wer of [...DROLES, "ma"].filter((d) => !porteurs.has(d))) {
      await leeren(neu);
      const r = await schreiben(neu, wer, eintrag("2026-10"));
      expect(r, wer).not.toBe("ok");
      expect(r.code, wer).toBe("42501");
    }
  });
  it("mois clos : 42501 urlaubkuerzung_monat_zu ; la valeur d'avant reste", async () => {
    await leeren(neu); await oeffnen(neu);
    expect(await schreiben(neu, "lohn", eintrag("2026-10"))).toBe("ok");
    await schliessen(neu, "2026-10");
    const r = await schreiben(neu, "lohn", eintrag("2026-10", { status: "zurueckgenommen" }));
    expect(r).toEqual({ code: "42501", hint: "urlaubkuerzung_monat_zu" });
    await oeffnen(neu);
  });
  it("UPSERT (comme src/supabase.js) : une décision INCHANGÉE d'un mois clos + une décision neuve d'un mois ouvert → OK (A.mig 1y07 ①)", async () => {
    await leeren(neu); await oeffnen(neu);
    expect(await schreiben(neu, "lohn", eintrag("2026-10"))).toBe("ok");
    await schliessen(neu, "2026-10");
    const mitNeu = { ...eintrag("2026-10"), "b6|2026": { ...eintrag("2026-12")["b5|2026"], maId: "b6" } };
    expect(await schreiben(neu, "lohn", mitNeu)).toBe("ok");
    await oeffnen(neu);
  });
  it("MUTANT v1 (v_alt = '{}' sur INSERT) : le même upsert est refusé → le banc le voit", async () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    const v1 = sql.replace(/else coalesce\(\(select s\.value::jsonb from public\.app_state s where s\.key = new\.key\), '\{\}'::jsonb\) end;/, "else '{}'::jsonb end;");
    expect(v1).not.toBe(sql);
    await neu.exec(v1);
    try {
      await leeren(neu); await oeffnen(neu);
      expect(await schreiben(neu, "lohn", eintrag("2026-10"))).toBe("ok");
      await schliessen(neu, "2026-10");
      const r = await schreiben(neu, "lohn", { ...eintrag("2026-10"), "b6|2026": { ...eintrag("2026-12")["b5|2026"], maId: "b6" } });
      expect(r).toEqual({ code: "42501", hint: "urlaubkuerzung_monat_zu" });
    } finally { await oeffnen(neu); await neu.exec(sql); }
  });
  it("anon : 42501", async () => {
    await neu.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "anon" })]);
    await neu.exec("set role anon");
    let code = null;
    try { await neu.query("insert into public.app_state (key, value) values ($1, '{}')", [K]); } catch (e) { code = e.code; }
    finally { await neu.exec("reset role"); }
    expect(code).toBe("42501");
  });
  it("MUTANT : monde sans la migration → l'einsatzleiter (sans schreiben.lohn) n'est pas arrêté par la garde B5 ; avec elle : 42501 urlaubkuerzung_recht", async () => {
    await leeren(alt);
    const r = await schreiben(alt, "einsatzleiter", eintrag("2026-10"));
    await leeren(neu);
    const r2 = await schreiben(neu, "einsatzleiter", eintrag("2026-10"));
    expect(r2).toEqual({ code: "42501", hint: "urlaubkuerzung_recht" });
    expect(r && r.hint).not.toBe("urlaubkuerzung_recht");
    expect(r === "ok" || (r && r.code)).toBeTruthy();   // sans la migration : la garde n'existe pas (la clé peut passer ou tomber sur une autre règle)
  });
});
