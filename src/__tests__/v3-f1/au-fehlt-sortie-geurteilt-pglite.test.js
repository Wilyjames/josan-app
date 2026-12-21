// ============================================================
//  M3 vague 3 · F1 point 1 (30.11.2026) · C21 — la sortie du tick « AU fehlt » (20261130170000) ne retire que ce
//  que le serveur a JUGÉ (20261130191000). Vrai Postgres (PGlite), toutes les migrations.
//   ① une cloche posée par le NAVIGATEUR pour un Antrag à date allemande (JJ.MM.AAAA : le serveur la saute)
//      reste active après le tick — ROUGE sur la base : la sortie la retirait ;
//   ② ce que le serveur juge se retire toujours : AU reçue, Antrag disparu ;
//   ③ la pose est inchangée (soll, ids, comptes) ; le compte rendu dit combien d'Anträge n'ont pas été jugés ;
//   ④ _au_fehlt_ungeurteilt : les MÊMES filtres que _au_fehlt_soll (un Antrag écarté avant la date est jugé) ;
//   ⑤ droits : service_role seul.
//  Comptes, noms, dates INVENTÉS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { auMahnungen } from "../../modules/abwesenheit/logic.js";

const MIG = "20261130191000_f1_au_fehlt_sortie_geurteilt.sql";
const J = "2026-11-30T05:00:00.000Z";   // 06:00 à Berlin
const V = "00000000-0000-4000-8000-0000001191a1", L = "00000000-0000-4000-8000-0000001191a2", M1 = "00000000-0000-4000-8000-0000001191a3";
const MITARBEITER = [{ id: "m-1", name: "Testa Muster" }];
const K = (extra) => ({ typ: "krank", status: "genehmigt", name: "Testa Muster", ...extra });
const DE = K({ id: "kde", von: "10.11.2026", bis: "12.11.2026" });   // date allemande : le navigateur juge, le serveur non
const ISO = K({ id: "kiso", von: "2026-11-21" });                     // 9 jours : étage 7, jugé par le serveur
const ANTRAEGE = [DE, ISO];
const EMP = { "ma:m-1": [M1], "dispo:verwaltung": [V], "dispo:lohn": [L] };
const PRIO = { kritisch: "kritisch", wichtig: "wichtig", normal: "info" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const ticken = async () => (await eins("select public.au_fehlt_server_ticken($1::timestamptz, false) r", [J])).r;
const aktiv = async () => (await q("select quelle_id from public.notifications where typ = 'au_fehlt' and zurueckgezogen_am is null order by 1")).map((x) => x.quelle_id);
const setzen = (key, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [key, JSON.stringify(v)]);
// le NAVIGATEUR (AbwesenheitWaechter) : ses cloches, par la même porte notification_upsert
const navigateurPose = async (antraege) => {
  const { meldungen } = auMahnungen(antraege, MITARBEITER, new Date(J));
  for (const m of meldungen) for (const e of EMP[m.an] || [])
    await q("select public.notification_upsert($1, 'au_fehlt', $2::public.notification_prioritaet, $3, $4, $5::jsonb, $6, null, false)",
      [e, PRIO[m.prioritaet] || "info", m.titel, m.text, JSON.stringify(m.ziel), m.id]);
  return meldungen.map((m) => m.id);
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'vw@f1.test'), ($2, 'lo@f1.test'), ($3, 'm1@f1.test')", [V, L, M1]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'vw@f1.test', 'disposition', 'verwaltung', 'Ver Waltung', true), ($2, 'lo@f1.test', 'disposition', 'lohn', 'Lo Hn', true)", [V, L]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'm1@f1.test', 'mitarbeiter', 'm-1', 'Testa Muster', true)", [M1]);
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await q(`update public.app_config set value = value || '{"abwesenheit:au_fehlt_server_1130": "an"}'::jsonb where key = 'read_from'`);
  await setzen("app:stammdaten", { mitarbeiter: MITARBEITER });
  await setzen("state:antraege", ANTRAEGE);
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("F1 · 1 — la sortie du tick AU fehlt ne retire que ce que le serveur a jugé", () => {
  it("① la cloche du navigateur pour une date allemande survit au tick (ROUGE sur la base)", async () => {
    const ids = await navigateurPose([DE]);
    expect(ids.sort()).toEqual(["au-fehlt:kde:14", "au-fehlt:kde:14:lohn", "au-fehlt:kde:14:verwaltung"]);
    const r = await ticken();
    expect(await aktiv()).toEqual(["au-fehlt:kde:14", "au-fehlt:kde:14:lohn", "au-fehlt:kde:14:verwaltung", "au-fehlt:kiso:7"]);
    expect(r).toMatchObject({ lauf: "gelaufen", soll: 1, gesetzt: 1, zurueckgezogen: 0, ungeurteilt: 1 });
    expect(await ticken()).toMatchObject({ gesetzt: 0, zurueckgezogen: 0 });
    expect(migrationsListe()).toContain(MIG);
  });

  it("② ce que le serveur juge se retire toujours : AU reçue (ISO), Antrag disparu", async () => {
    await setzen("state:antraege", [DE, { ...ISO, fileId: "f-1" }]);
    expect(await ticken()).toMatchObject({ soll: 0, zurueckgezogen: 1, ungeurteilt: 1 });
    expect(await aktiv()).toEqual(["au-fehlt:kde:14", "au-fehlt:kde:14:lohn", "au-fehlt:kde:14:verwaltung"]);
    // l'Antrag à date allemande disparaît de la liste : jugé (plus dû), ses cloches se retirent
    await setzen("state:antraege", [{ ...ISO, fileId: "f-1" }]);
    expect(await ticken()).toMatchObject({ soll: 0, zurueckgezogen: 3, ungeurteilt: 0 });
    expect(await aktiv()).toEqual([]);
    expect((await eins("select count(*)::int n from public.notifications where typ = 'au_fehlt'")).n).toBe(4);   // rien n'est effacé
  });

  it("③ un préfixe ne couvre pas un autre Antrag (kde ≠ kde2)", async () => {
    await q("select public.notification_upsert($1, 'au_fehlt', 'info', 't', 'x', '{}'::jsonb, 'au-fehlt:kde2:3', null, false)", [M1]);
    await setzen("state:antraege", [DE, { ...ISO, fileId: "f-1" }]);
    expect(await ticken()).toMatchObject({ zurueckgezogen: 1, ungeurteilt: 1 });
    expect(await aktiv()).toEqual([]);
  });

  it("④ _au_fehlt_ungeurteilt : les filtres de _au_fehlt_soll, puis la date hors forme", async () => {
    const u = async (a) => (await q("select o_praefix from public._au_fehlt_ungeurteilt($1::jsonb) order by 1", [JSON.stringify(a)])).map((x) => x.o_praefix);
    expect(await u([
      DE, ISO, K({ id: "kx", von: "2026-02-30" }), K({ id: 12, von: "kaputt" }), K({ id: "kbis", von: "2026-11-01", bis: "12.11.2026" }),
      K({ id: "kau", von: "10.11.2026", fileId: "f" }), K({ id: "kfakt", von: "10.11.2026", auVorhanden: true }),
      K({ id: "koffen", von: "10.11.2026", status: "eingereicht" }), K({ id: "kweg", von: "10.11.2026", deletedAt: "2026-11-20" }),
      K({ id: "kohne" }), { id: "u1", typ: "urlaub", status: "genehmigt", von: "10.11.2026" }, K({ id: "", von: "10.11.2026" }),
    ])).toEqual(["au-fehlt:12:", "au-fehlt:kbis:", "au-fehlt:kde:", "au-fehlt:kx:"]);
    expect(await u({})).toEqual([]);
    // ce que le serveur saute ici, _au_fehlt_soll ne le pose pas
    const soll = (await q("select o_quelle from public._au_fehlt_soll($1::jsonb, $2::jsonb, $3::timestamptz)", [JSON.stringify([DE]), JSON.stringify(MITARBEITER), J])).map((x) => x.o_quelle);
    expect(soll).toEqual([]);
  });

  it("⑤ droits : SECURITY DEFINER, search_path ; service_role seul", async () => {
    for (const sig of ["public.au_fehlt_server_ticken(timestamptz, boolean)", "public._au_fehlt_ungeurteilt(jsonb)"]) {
      const r = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', '${sig}', 'execute') a,
        has_function_privilege('anon', '${sig}', 'execute') n, has_function_privilege('service_role', '${sig}', 'execute') s
        from pg_proc p where p.oid = '${sig}'::regprocedure`);
      expect(r, sig).toMatchObject({ d: true, a: false, n: false, s: true });
      expect(String(r.c)).toContain("search_path");
    }
  });
});
