// ============================================================
//  14.11.2026 · P1 P49 — migration Lohn-Einstellungen (numéro A.mig à poser : remplacer MIG).
//  state:lohneinstellungen : avec lohn.einstellungen_pflegen → écrit (ajout seul) et relu ;
//  sans le droit → 42501 ; version changée ou retirée → 42501 ; mois clos → 42501 ;
//  version incomplète → 22P02 ; anon → 42501 ; MUTANT (monde sans la migration) : la garde n'existe pas.
//  À placer dans src/__tests__/p49-lohneinstellungen/ à la pose. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

const MIG = process.env.P49_MIG || "20261113433315_p49_lohneinstellungen.sql";   // numéro attribué par A.mig (14.11, train 42)
const K = "state:lohneinstellungen";
let alt, neu;
const V = (schluessel, wert, gueltigAb, x = {}) => ({ id: `v-${schluessel}-${gueltigAb}`, schluessel, wert, gueltigAb, grund: "Probe", rolle: "lohn", ts: "2026-11-14T10:00:00.000Z", ...x });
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
const recht = async (db) => (await db.query("select rolle::text r from public.role_permissions where permission = 'lohn.einstellungen_pflegen' order by 1")).rows.map((x) => x.r);
const posieren = async (db) => {
  await db.exec("set session_replication_role = replica"); await db.exec("delete from public.rechte_katalog where recht = 'lohn.einstellungen_pflegen'"); await db.exec("set session_replication_role = origin");
  await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8")));
};
const ZUKUNFT = "2027-03", ZUKUNFT2 = "2027-04";
beforeAll(async () => { alt = await basisAufbauen({ ohne: [MIG] }); neu = await basisAufbauen(); await posieren(neu); }, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("P49 · migration Lohn-Einstellungen : le droit, la clé, la garde", () => {
  it("le droit neuf va au rôle lohn + administrator SEULEMENT ; avant la migration : la baseline prod seule", async () => {
    expect(await recht(neu)).toEqual(["administrator", "lohn"]);
    // n°1001 (22.11) : la baseline est l'export prod du 22.11 (+71/−4 vs 03.11) ; la migration est posée en prod, ses deux
    // lignes [administrator|lohn, lohn.einstellungen_pflegen] font partie des +71 — le monde « sans la migration » les porte
    // donc par la baseline (03.11 : personne). La garde, elle, manque toujours à ce monde (voir MUTANT).
    expect(await recht(alt)).toEqual(["administrator", "lohn"]);
  });
  it("lohn : écrit une version, puis en AJOUTE une ; la liste relue a les deux, dans l'ordre", async () => {
    await leeren(neu); await oeffnen(neu);
    expect(await schreiben(neu, "lohn", [V("minijob.grenze", 650, ZUKUNFT)])).toBe("ok");
    expect(await schreiben(neu, "lohn", [V("minijob.grenze", 650, ZUKUNFT), V("nz.maxStunden", 5, ZUKUNFT2)])).toBe("ok");
    const v = await als(neu, "lohn", () => neu.query("select value from public.app_state where key = $1", [K]));
    expect(JSON.parse(v.rows[0].value).map((x) => x.schluessel)).toEqual(["minijob.grenze", "nz.maxStunden"]);
  });
  it("ajout seul : une version CHANGÉE ou RETIRÉE → 42501 lohneinstellungen_nur_anfuegen", async () => {
    await leeren(neu); await oeffnen(neu);
    expect(await schreiben(neu, "lohn", [V("minijob.grenze", 650, ZUKUNFT), V("nz.maxStunden", 5, ZUKUNFT2)])).toBe("ok");
    expect(await schreiben(neu, "lohn", [V("minijob.grenze", 700, ZUKUNFT), V("nz.maxStunden", 5, ZUKUNFT2)])).toEqual({ code: "42501", hint: "lohneinstellungen_nur_anfuegen" });
    expect(await schreiben(neu, "lohn", [V("nz.maxStunden", 5, ZUKUNFT2)])).toEqual({ code: "42501", hint: "lohneinstellungen_nur_anfuegen" });
    expect(await schreiben(neu, "lohn", [])).toEqual({ code: "42501", hint: "lohneinstellungen_nur_anfuegen" });
  });
  it("version incomplète (sans grund, sans gueltigAb, mauvais mois) → 22P02 lohneinstellungen_form", async () => {
    await leeren(neu); await oeffnen(neu);
    for (const v of [V("minijob.grenze", 650, ZUKUNFT, { grund: " " }), V("minijob.grenze", 650, ""), V("minijob.grenze", 650, "2027-13"), V("", 650, ZUKUNFT)])
      expect(await schreiben(neu, "lohn", [v]), JSON.stringify(v)).toEqual({ code: "22P02", hint: "lohneinstellungen_form" });
    expect(await schreiben(neu, "lohn", { kein: "array" })).toEqual({ code: "22P02", hint: "lohneinstellungen_form" });
  });
  it("mois clos : une version qui commence dans un mois clos → 42501 lohneinstellungen_monat_zu ; dans le futur ouvert → OK", async () => {
    await leeren(neu); await oeffnen(neu);
    await schliessen(neu, "2026-10");
    expect(await schreiben(neu, "lohn", [V("minijob.grenze", 650, "2026-10")])).toEqual({ code: "42501", hint: "lohneinstellungen_monat_zu" });
    expect(await schreiben(neu, "lohn", [V("minijob.grenze", 650, "2026-09")])).toEqual({ code: "42501", hint: "lohneinstellungen_monat_zu" });
    expect(await schreiben(neu, "lohn", [V("minijob.grenze", 650, ZUKUNFT)])).toBe("ok");
    await oeffnen(neu);
  });
  it("UPSERT : les versions déjà là (même d'un mois clos) + une neuve d'un mois ouvert → OK", async () => {
    await leeren(neu); await oeffnen(neu);
    expect(await schreiben(neu, "lohn", [V("minijob.grenze", 650, "2026-10")])).toBe("ok");
    await schliessen(neu, "2026-10");
    expect(await schreiben(neu, "lohn", [V("minijob.grenze", 650, "2026-10"), V("nz.maxStunden", 5, ZUKUNFT)])).toBe("ok");
    await oeffnen(neu);
  });
  it("sans le droit (tous les autres profils + MA) : 42501, rien n'est écrit", async () => {
    const porteurs = new Set((await recht(neu)).map((r) => (r === "administrator" ? "master" : r)));
    for (const wer of [...DROLES, "ma"].filter((d) => !porteurs.has(d))) {
      await leeren(neu);
      const r = await schreiben(neu, wer, [V("minijob.grenze", 650, ZUKUNFT)]);
      expect(r, wer).not.toBe("ok");
      expect(r.code, wer).toBe("42501");
    }
  });
  it("lecture : qui a lohn.select lit la clé ; MA ne la voit pas", async () => {
    await leeren(neu); await oeffnen(neu);
    expect(await schreiben(neu, "lohn", [V("minijob.grenze", 650, ZUKUNFT)])).toBe("ok");
    const n = async (wer) => (await als(neu, wer, () => neu.query("select 1 from public.app_state where key = $1", [K]))).rows.length;
    expect(await n("lohn")).toBe(1);
    expect(await n("ma")).toBe(0);
  });
  it("anon : 42501", async () => {
    await neu.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "anon" })]);
    await neu.exec("set role anon");
    let code = null;
    try { await neu.query("insert into public.app_state (key, value) values ($1, '[]')", [K]); } catch (e) { code = e.code; }
    finally { await neu.exec("reset role"); }
    expect(code).toBe("42501");
  });
  it("MUTANT : monde sans la migration → la garde P49 n'existe pas (pas de hint lohneinstellungen_*)", async () => {
    await leeren(alt);
    const r = await schreiben(alt, "einsatzleiter", [V("minijob.grenze", 650, ZUKUNFT)]);
    expect(r === "ok" || !String((r && r.hint) || "").startsWith("lohneinstellungen_")).toBe(true);
    await leeren(neu);
    expect(await schreiben(neu, "einsatzleiter", [V("minijob.grenze", 650, ZUKUNFT)])).toEqual({ code: "42501", hint: "lohneinstellungen_recht" });
  });
  it("R1 (v2, M4 13:17Z) : le master actif et réel RESTAURE la ligne entière (versions retirées) ; un master compte de test ou inactif : non ; lohn : non", async () => {
    await leeren(neu); await oeffnen(neu);
    expect(await schreiben(neu, "lohn", [V("minijob.grenze", 650, ZUKUNFT), V("nz.maxStunden", 5, ZUKUNFT2)])).toBe("ok");
    expect(await schreiben(neu, "lohn", [V("nz.maxStunden", 5, ZUKUNFT2)])).toEqual({ code: "42501", hint: "lohneinstellungen_nur_anfuegen" });
    const sub = (await neu.query("select id from public.profiles where drole = 'master' limit 1")).rows[0].id;
    await roh(neu, "update public.profiles set email = 'master@josan-test.invalid' where id = $1", [sub]);   // compte de test : pas d'exception
    expect(await schreiben(neu, "master", [V("nz.maxStunden", 5, ZUKUNFT2)])).toEqual({ code: "42501", hint: "lohneinstellungen_nur_anfuegen" });
    await roh(neu, "update public.profiles set email = 'master@df.test', aktiv = false where id = $1", [sub]);   // inactif : pas d'exception
    expect((await schreiben(neu, "master", [V("nz.maxStunden", 5, ZUKUNFT2)])).code).toBe("42501");
    await roh(neu, "update public.profiles set aktiv = true where id = $1", [sub]);
    expect(await schreiben(neu, "master", [V("nz.maxStunden", 5, ZUKUNFT2)])).toBe("ok");             // restauration : une version retirée
    const v = (await neu.query("select value from public.app_state where key = $1", [K])).rows[0].value;
    expect(JSON.parse(v).map((x) => x.schluessel)).toEqual(["nz.maxStunden"]);
    await leeren(neu);
  });
  it("R3 (v3, M4 14:52Z) : le master réel n'est dispensé QUE de l'ajout seul ; forme et mois clos le gardent", async () => {
    await leeren(neu); await oeffnen(neu);
    const sub = (await neu.query("select id from public.profiles where drole = 'master' limit 1")).rows[0].id;
    await roh(neu, "update public.profiles set email = 'master@df.test', aktiv = true where id = $1", [sub]);
    expect(await schreiben(neu, "master", [V("minijob.grenze", 650, "2026-10")])).toBe("ok");     // mois ouvert
    await schliessen(neu, "2026-10");
    // ① écrire dans un mois clos : version neuve, version CHANGÉE, version RETIRÉE → refus
    expect(await schreiben(neu, "master", [V("minijob.grenze", 650, "2026-10"), V("nz.maxStunden", 5, "2026-10")])).toEqual({ code: "42501", hint: "lohneinstellungen_monat_zu" });
    expect(await schreiben(neu, "master", [V("minijob.grenze", 700, "2026-10")])).toEqual({ code: "42501", hint: "lohneinstellungen_monat_zu" });
    expect(await schreiben(neu, "master", [])).toEqual({ code: "42501", hint: "lohneinstellungen_monat_zu" });
    // ② mauvaise forme → refus (version neuve sans grund ; valeur qui n'est pas une liste)
    expect(await schreiben(neu, "master", [V("minijob.grenze", 650, "2026-10"), V("nz.maxStunden", 5, ZUKUNFT, { grund: "" })])).toEqual({ code: "22P02", hint: "lohneinstellungen_form" });
    expect(await schreiben(neu, "master", { kein: "array" })).toEqual({ code: "22P02", hint: "lohneinstellungen_form" });
    // ③ un ajout → permis ; puis retirer/changer une version d'un mois OUVERT → permis (seule dispense : ajout seul)
    expect(await schreiben(neu, "master", [V("minijob.grenze", 650, "2026-10"), V("nz.maxStunden", 5, ZUKUNFT)])).toBe("ok");
    expect(await schreiben(neu, "master", [V("minijob.grenze", 650, "2026-10"), V("nz.maxStunden", 6, ZUKUNFT2)])).toBe("ok");
    expect(await schreiben(neu, "master", [V("minijob.grenze", 650, "2026-10")])).toBe("ok");
    const v = (await neu.query("select value from public.app_state where key = $1", [K])).rows[0].value;
    expect(JSON.parse(v).map((x) => x.schluessel)).toEqual(["minijob.grenze"]);
    await oeffnen(neu); await leeren(neu);
  });
  it("v4 (a2-droits 15:14Z) : RENOMMER la ligne (dans les deux sens) → 42501 lohneinstellungen_schluessel, pour lohn ET master ; la liste reste sous sa clé", async () => {
    await leeren(neu); await oeffnen(neu);
    await roh(neu, "delete from public.app_state where key in ('state:lohneinstellungen_alt', 'state:lohneinstellungen_fremd')");
    const sub = (await neu.query("select id from public.profiles where drole = 'master' limit 1")).rows[0].id;
    await roh(neu, "update public.profiles set email = 'master@df.test', aktiv = true where id = $1", [sub]);
    expect(await schreiben(neu, "lohn", [V("minijob.grenze", 650, "2026-10")])).toBe("ok");
    await schliessen(neu, "2026-10");
    const umbenennen = (wer, von, nach) => als(neu, wer, async () => {
      await neu.exec("begin");
      try { const r = await neu.query("update public.app_state set key = $2 where key = $1", [von, nach]); await neu.exec("commit"); return r.affectedRows ?? "ok"; }
      catch (e) { await neu.exec("rollback"); return { code: e.code, hint: e.hint }; }
    });
    for (const wer of ["lohn", "master"])
      expect(await umbenennen(wer, K, "state:lohneinstellungen_alt"), wer).toEqual({ code: "42501", hint: "lohneinstellungen_schluessel" });
    // sens inverse : une autre ligne renommée VERS la clé (après avoir mis la vraie ligne de côté sans déclencheurs)
    await roh(neu, "insert into public.app_state (key, value) values ('state:lohneinstellungen_fremd', '[]') on conflict (key) do update set value = excluded.value");
    await roh(neu, "update public.app_state set key = 'state:lohneinstellungen_parkiert' where key = $1", [K]);
    for (const wer of ["lohn", "master"])
      expect(await umbenennen(wer, "state:lohneinstellungen_fremd", K), wer).toEqual({ code: "42501", hint: "lohneinstellungen_schluessel" });
    await roh(neu, "update public.app_state set key = $1 where key = 'state:lohneinstellungen_parkiert'", [K]);
    const v = (await neu.query("select value from public.app_state where key = $1", [K])).rows[0].value;
    expect(JSON.parse(v).map((x) => x.gueltigAb)).toEqual(["2026-10"]);
    await roh(neu, "delete from public.app_state where key in ('state:lohneinstellungen_alt', 'state:lohneinstellungen_fremd', 'state:lohneinstellungen_parkiert')");
    await oeffnen(neu); await leeren(neu);
  });
  it("RÜCKWEG sans DELETE (v2) : aucun « delete from » dans la migration, commentaires compris", () => {
    expect(fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8")).not.toMatch(/\bdelete\s+from\b/i);
  });
});
