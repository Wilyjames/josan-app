// ============================================================
//  N3 « reste Q2 », contre-audit 6.A1 (13.12.2026) — ENGPASS JE TRÄGER, côté serveur : 20261213660900_n3_engpass_traeger.sql.
//  ① le manque : avant la migration (AUS), aucune lecture ne dit le goulot PAR TITULAIRE — l'Ablauf-Kontrolle dit le profil,
//     jamais la personne ; la porte neuve répond 55000 clé absente / « aus » ;
//  ② AN : chaque étape ouverte rangée chez son titulaire (personne de la tâche ; titulaire « haupt » de la fonction ; profil
//     à un seul compte ; profil ; sans rien) — combien, combien en retard, la plus ancienne, dossiers et étapes suivantes
//     bloqués, heures d'attente, absent, Vertretung présente proposée ; tri : en retard d'abord ;
//  ③ droits : Geschäftsführung / Administrator PAR LE PROFIL PRINCIPAL ; un profil secondaire « chefin » ne suffit pas ;
//     le reste du bureau et le Mitarbeiter → 42501 ; aucun courriel ni identifiant de compte dans la réponse ;
//  ④ forme : SECURITY DEFINER, search_path vide, rien pour anon ; additif (aucune table, aucune écriture) ;
//  ⑤ inverse : 55000 sous la clé « an », sinon retire les deux fonctions et rien d'autre.
//  Monde = toutes les migrations + seed + droits de PRODUCTION (droits-fuites/_basis.js). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261213660900_n3_engpass_traeger.sql"), "utf8");
const INVERSE = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213660900_n3_engpass_traeger_inverse.sql"), "utf8");
const J = (x) => JSON.stringify(x);
let db;
let HEUTE;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function probe(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
async function als(wer, fn) {
  await db.exec("savepoint n3ep");
  await db.query("select set_config('request.jwt.claims', $1, false)", [J({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let r;
  try { r = await fn(); await db.exec("reset role"); }
  catch (e) { await db.exec("rollback to savepoint n3ep"); await db.exec("reset role"); r = e.code || String(e.message || e); }
  await db.query("select set_config('request.jwt.claims', '', false)");
  return r;
}
const schalten = (wert) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('n3:q2_reste_1213', $1::text))
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [wert]);
const lesen = async () => (await q("select public.n3_engpass_traeger() r"))[0].r;
const tag = (n) => { const d = new Date(`${HEUTE}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const mail = (k) => `${k}@df.test`;
const ZWEITE_VERWALTUNG = "00000000-0000-4000-8000-000006120999";

async function seed() {
  const NAMEN = { einsatzleiter: "Erik Probe", fuhrpark: "Fiona Test", qm: "Quirin Muster", teamleiter: "Tara Beispiel", verwaltung: "Vera Erfunden" };
  for (const [k, n] of Object.entries(NAMEN)) await q("update public.profiles set name = $2 where id = $1", [KONTEN[k].sub, n]);
  await q("insert into auth.users (id, email) values ($1, 'verwaltung2@df.test') on conflict do nothing", [ZWEITE_VERWALTUNG]);
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'verwaltung2@df.test', 'disposition', 'verwaltung', 'Valentin Erfunden') on conflict (id) do nothing", [ZWEITE_VERWALTUNG]);
  await q("insert into public.tagesbericht_funktionen (id, name) values ('fx_n3_dispo', 'Disposition (Banc)') on conflict (id) do nothing");
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), $1, 'fx_n3_dispo', 'haupt', $2::date)`, [KONTEN.einsatzleiter.sub, tag(-60)]);
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values (gen_random_uuid(), $1, 'fx_n3_dispo', 'vertretung', $2::date, 1)`, [KONTEN.teamleiter.sub, tag(-60)]);
  await q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, $2::date, null, 'leitung')`, [KONTEN.fuhrpark.sub, tag(-2)]);
  const schritte = [{ nr: 1, titel: "Meldung erfassen" }, { nr: 2, titel: "Ersatz suchen", funktion_id: "fx_n3_dispo" }, { nr: 3, titel: "Plan anpassen" }, { nr: 4, titel: "Abschluss" }];
  const kette = (k, extra = {}) => ({ id: `funktion_folge:abwesenheit_ersatz:${k}`, kette: "funktion_folge", ...extra,
    kontext: { folge: { modell: { id: "abwesenheit_ersatz", name: "Abwesenheit · Ersatz" }, schritte } } });
  const ketten = [kette("n1"), kette("n2"), kette("n3"), kette("n4", { abgebrochen: tag(-1) })];
  const T = (k, n, x) => ({ id: `kette:funktion_folge:abwesenheit_ersatz:${k}:folge_${n}`, ...x });
  const todos = { todos: [
    T("n1", 1, { status: "erledigt", deadline: tag(-6), erledigtAm: `${tag(-5)}T09:00:00Z`, createdAt: `${tag(-8)}T07:00:00Z`, besitzerId: mail("verwaltung") }),
    T("n1", 2, { status: "zugewiesen", deadline: tag(-3), createdAt: `${tag(-5)}T09:00:00Z`, besitzerId: mail("fuhrpark") }),     // ① personne de la tâche
    T("n2", 2, { status: "zugewiesen", deadline: tag(-5), createdAt: `${tag(-7)}T08:00:00Z`, besitzerRolle: "projektmanager" }), // ② titulaire haupt de fx_n3_dispo
    T("n3", 2, { status: "offen", deadline: tag(2), createdAt: `${tag(-1)}T08:00:00Z`, besitzerRolle: "lohn" }),                 // ② idem, pas en retard
    T("n3", 1, { status: "offen", deadline: tag(-1), createdAt: `${tag(-2)}T08:00:00Z`, besitzerRolle: "qm" }),                  // ③ profil à un compte
    T("n2", 3, { status: "offen", deadline: tag(4), createdAt: `${tag(-1)}T10:00:00Z`, besitzerRolle: "verwaltung" }),           // ④ profil à deux comptes
    T("n2", 4, { status: "offen", createdAt: `${tag(-1)}T11:00:00Z` }),                                                          // sans rien
    T("n4", 2, { status: "offen", deadline: tag(-9), createdAt: `${tag(-10)}T08:00:00Z`, besitzerId: mail("fuhrpark") }),        // Ablauf abandonné : ignoré
  ] };
  await q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value", [J(ketten)]);
  await q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [J(todos)]);
}

beforeAll(async () => {
  db = await basisAufbauen();
  HEUTE = (await q("select ((now() at time zone 'Europe/Berlin')::date)::text t"))[0].t;
  await seed();
}, 240000);
afterAll(async () => { if (db) await db.close(); });

describe("① le manque, et AUS", () => {
  it("l'Ablauf-Kontrolle d'hier ne nomme aucun titulaire (profil seulement) ; la porte neuve se tait clé absente / « aus »", async () => {
    expect(MIG).not.toMatch(/create\s+or\s+replace\s+function\s+public\.zwilling_ablauf_kontrolle\b/i);   // l'existant n'est pas réécrit
    const r = await probe(async () => {
      const a = [await als("chefin", lesen)];
      await schalten("aus");
      a.push(await als("master", lesen));
      return a;
    });
    expect(r).toEqual(["55000", "55000"]);
  });
});

describe("② AN : le goulot par titulaire", () => {
  it("chaque étape ouverte chez son titulaire ; compteurs, plus ancienne, bloqués, Vertretung ; tri", async () => {
    const r = await probe(async () => { await schalten("an"); return als("chefin", lesen); });
    expect(r.gelesen).toBe(true);
    expect(r.tag).toBe(HEUTE);
    expect(r.schritte).toBe(6);   // n1#1 erledigt et n4 (abandonné) hors compte
    const n = r.traeger.map((t) => t.name || `${t.art}:${t.profil || ""}`);
    expect(n).toEqual(["Erik Probe", "Fiona Test", "Quirin Muster", "profil:verwaltung", "ohne:"]);
    const [el, fp, qm, vw, ohne] = r.traeger;
    expect(el).toMatchObject({ art: "person", profil: "einsatzleiter", offen: 2, verspaetet: 1, max_tage: 5, faelle: 2, folgeschritte: 4, abwesend: false,
      vertretung: { art: "person", name: "Tara Beispiel", profil: "teamleiter" } });
    expect(el.aeltester).toMatchObject({ name: "Abwesenheit · Ersatz", titel: "Ersatz suchen", nr: 2, anzahl: 4, seit: tag(-7), frist: tag(-5), tage: 5 });
    expect(el.wartestunden).toBeGreaterThanOrEqual(7 * 24);
    expect(fp).toMatchObject({ art: "person", profil: "fuhrpark", offen: 1, verspaetet: 1, max_tage: 3, faelle: 1, folgeschritte: 2, abwesend: true,
      vertretung: { art: "person", name: "Tara Beispiel", profil: "teamleiter" } });   // la Vertretung de la FONCTION de son étape
    expect(qm).toMatchObject({ art: "person", profil: "qm", offen: 1, verspaetet: 1, max_tage: 1, vertretung: null });   // étape sans fonction, profil sans Vertretung
    expect(vw).toMatchObject({ art: "profil", profil: "verwaltung", name: null, offen: 1, verspaetet: 0 });
    expect(ohne).toMatchObject({ art: "ohne", offen: 1, verspaetet: 0 });
  });
  it("une Vertretung de profil présente est proposée quand la fonction n'en a pas", async () => {
    const r = await probe(async () => {
      await schalten("an");
      await q("insert into public.zwilling_vertretung (profil, vertretung) values ('qm', 'einsatzleiter') on conflict (profil) do update set vertretung = excluded.vertretung");
      return als("master", lesen);
    });
    expect(r.traeger.find((t) => t.profil === "qm").vertretung).toEqual({ art: "profil", profil: "einsatzleiter" });
  });
  it("une étape erledigt quitte le compte (la tâche fait foi)", async () => {
    const r = await probe(async () => {
      await schalten("an");
      await q(`update public.app_state set value = replace(value, '"zugewiesen","deadline":"${tag(-3)}"', '"erledigt","deadline":"${tag(-3)}"') where key = 'state:koordination'`);
      return als("chefin", lesen);
    });
    expect(r.traeger.some((t) => t.profil === "fuhrpark")).toBe(false);
    expect(r.schritte).toBe(5);
  });
});

describe("③ droits : Leitung par le profil principal ; rien de personnel au-delà du nom", () => {
  it("le bureau et le Mitarbeiter → 42501 ; un « chefin » secondaire ne suffit pas", async () => {
    const r = await probe(async () => {
      await schalten("an");
      const a = [];
      for (const k of ["einsatzleiter", "teamleiter", "verwaltung", "lohn", "ma"]) a.push(await als(k, lesen));
      await q("update public.profiles set droles = array['chefin']::text[] where id = $1", [KONTEN.einsatzleiter.sub]);
      a.push(await als("einsatzleiter", lesen));
      await q("update public.profiles set aktiv = false where id = $1", [KONTEN.chefin.sub]);
      a.push(await als("chefin", lesen));
      return a;
    });
    expect(r).toEqual(["42501", "42501", "42501", "42501", "42501", "42501", "42501"]);
  });
  it("aucun courriel, aucun identifiant de compte, aucun montant", async () => {
    const r = await probe(async () => { await schalten("an"); return J(await als("chefin", lesen)); });
    expect(r).not.toMatch(/@|df\.test|€|betrag|brutto|netto/i);
    for (const k of Object.values(KONTEN)) expect(r).not.toContain(k.sub);
    expect(r).not.toContain(ZWEITE_VERWALTUNG);
  });
});

describe("④ forme", () => {
  it("SECURITY DEFINER, search_path vide, rien pour anon ; la clé interne fermée au bureau ; additif", async () => {
    const f = await q(`select p.proname, p.prosecdef, p.proconfig, has_function_privilege('anon', p.oid, 'execute') anon,
      has_function_privilege('authenticated', p.oid, 'execute') auth
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'n3_engpass%' order by 1`);
    expect(f.map((x) => x.proname)).toEqual(["n3_engpass_an", "n3_engpass_traeger"]);
    for (const x of f) { expect(x.prosecdef).toBe(true); expect(String(x.proconfig)).toMatch(/search_path=("")?$/); expect(x.anon).toBe(false); }
    expect(f.map((x) => x.auth)).toEqual([false, true]);
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|drop\s+|truncate|alter\s+table|create\s+table|insert\s+into|update\s+public)\b/i);
  });
});

describe("⑤ inverse", () => {
  it("refuse (55000) sous la clé « an » ; éteinte : retire les deux fonctions, rien d'autre", async () => {
    expect(INVERSE.replace(/--.*$/gm, "")).not.toMatch(/\b(drop\s+table|truncate|delete\s+from)\b/i);
    const r = await probe(async () => {
      await schalten("an");
      let refus = "ok";
      await db.exec("savepoint inv");
      try { await db.exec(INVERSE); } catch (e) { refus = e.code; await db.exec("rollback to savepoint inv"); }
      await schalten("aus");
      await db.exec(INVERSE);
      const fn = await q("select count(*)::int n from pg_proc where proname like 'n3_engpass%'");
      const kontrolle = await q("select count(*)::int n from pg_proc where proname = 'zwilling_ablauf_kontrolle'");
      return { refus, fn: Number(fn[0].n), kontrolle: Number(kontrolle[0].n) };
    });
    expect(r.refus).toBe("55000");
    expect(r.fn).toBe(0);
    expect(r.kontrolle).toBe(1);
  });
});
