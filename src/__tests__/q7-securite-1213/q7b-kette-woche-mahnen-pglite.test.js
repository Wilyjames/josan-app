// ============================================================
//  Q7b-3 · 20261213650300 — la semaine close de la Kette ne manque plus en silence (voie C, décision Z1).
//   ① le job pg_cron est posé (lundi–vendredi, 06:23 UTC) ; la fonction n'est exécutable par aucun rôle du client
//     ni par service_role (le job seul, propriétaire) ;
//   ② clé zwilling:leitstand_voll_1213 éteinte : {lauf: "aus"} ; horloge des gardiens éteinte : {lauf: "uhr_aus"} ;
//   ③ semaine close ABSENTE : une cloche à la Geschäftsführung et à l'Administrator — à personne d'autre —, datée de
//     la semaine, sans chiffre ni nom ; repassée : aucun doublon ; le lundi juste après minuit à Berlin compte déjà ;
//   ④ semaine close PRÉSENTE : aucune cloche, la cloche d'avant est retirée sans DELETE ; la semaine écrite reste
//     intacte (le job n'écrit jamais dans zwilling_kette_woche) ;
//   ⑤ l'inverse retire le job ; les cloches et l'historique restent.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { q7Welt, versuch, U, PROFILE } from "./_q7.js";

const NEU = "20261213650300_zwilling_kette_woche_mahnen.sql";
const INVERSE = `supabase/rollback/${NEU.replace(".sql", "_inverse.sql")}`;
const MONTAG = "2026-12-14T07:00:00+01:00";          // lundi matin à Berlin → semaine close : lundi 07.12.2026
const DIENSTAG = "2026-12-15T07:23:00+01:00";
const NACH_MITTERNACHT = "2026-12-13T23:30:00Z";     // lundi 14.12 00:30 à Berlin, encore dimanche en UTC
const VOR = "2026-12-07";

let db;
const lauf = async (jetzt) => (await db.query(`select public.zwilling_kette_woche_mahnen($1::timestamptz) r`, [jetzt])).rows[0].r;
const glocken = async () => (await db.query(`select empfaenger_id::text e, an, titel, text, ziel, quelle_id q, zurueckgezogen_am is not null weg
  from public.notifications where typ = 'zwilling_kette_woche_fehlt' order by quelle_id, empfaenger_id`)).rows;
const woche = async () => (await db.query(`select montag::text m, glied, stunden::text s, geschrieben_von::text v from public.zwilling_kette_woche order by montag, glied`)).rows;
async function schalter(an) {
  await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || $1::jsonb where key = 'read_from'`,
    [JSON.stringify({ "zwilling:leitstand_voll_1213": an ? "an" : "aus" })]);
}
async function uhr(an) {
  await db.query(`insert into public.waechter_uhr (id, aktiv) values (1, $1) on conflict (id) do update set aktiv = excluded.aktiv`, [an]);
}

beforeAll(async () => { db = await q7Welt(); await schalter(true); await uhr(true); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Q7b-3 ① le job et les droits", () => {
  it("le job pg_cron est posé : lundi–vendredi 06:23 UTC, il appelle la fonction", async () => {
    const j = (await db.query(`select schedule, command from cron.job where jobname = 'zwilling-kette-woche-mahnen'`)).rows;
    expect(j).toHaveLength(1);
    expect(j[0].schedule).toBe("23 6 * * 1-5");
    expect(j[0].command).toContain("public.zwilling_kette_woche_mahnen(now())");
  });
  it("aucun rôle du client ni service_role n'exécute la fonction ; search_path vide", async () => {
    const r = (await db.query(`select has_function_privilege('authenticated', 'public.zwilling_kette_woche_mahnen(timestamptz)', 'execute') a,
      has_function_privilege('anon', 'public.zwilling_kette_woche_mahnen(timestamptz)', 'execute') n,
      has_function_privilege('service_role', 'public.zwilling_kette_woche_mahnen(timestamptz)', 'execute') s,
      (select proconfig from pg_proc where oid = 'public.zwilling_kette_woche_mahnen(timestamptz)'::regprocedure) c`)).rows[0];
    expect(r).toEqual({ a: false, n: false, s: false, c: ['search_path=""'] });
    for (const w of ["chefin", "master", "teamleiter"]) expect((await versuch(db, w, `select public.zwilling_kette_woche_mahnen(now())`)).code, w).toBe("42501");
  });
});

describe("Q7b-3 ② les interrupteurs", () => {
  it("clé éteinte : « aus », rien posé ; horloge éteinte : « uhr_aus »", async () => {
    await schalter(false);
    try { expect(await lauf(MONTAG)).toEqual({ lauf: "aus" }); } finally { await schalter(true); }
    await uhr(false);
    try { expect(await lauf(MONTAG)).toEqual({ lauf: "uhr_aus" }); } finally { await uhr(true); }
    expect(await glocken()).toEqual([]);
  });
});

describe("Q7b-3 ③④ semaine absente, puis présente", () => {
  it("③ absente : une cloche à chefin et à master, à personne d'autre ; datée, sans chiffre ni nom ; aucun doublon", async () => {
    const vorher = await woche();
    const r = await lauf(MONTAG);
    expect(r).toMatchObject({ lauf: "gelaufen", montag: VOR, gesichert: false });
    expect(r.gesetzt).toBeGreaterThanOrEqual(2);
    const g = await glocken();
    const empfaenger = new Set(g.map((x) => x.e));
    expect(empfaenger.has(U.chefin)).toBe(true);
    expect(empfaenger.has(U.master)).toBe(true);
    for (const w of PROFILE.filter((p) => p !== "chefin" && p !== "master")) expect(empfaenger.has(U[w]), w).toBe(false);
    for (const x of g) {
      expect(x.titel).toBe("Kettenwoche nicht gesichert");
      expect(x.text).toBe("Die Woche vom 07.12.2026 ist im Leitstand noch nicht gesichert — bitte den Leitstand öffnen.");
      expect(x.ziel).toEqual({ view: "lage" });
      expect(x.q).toMatch(/^kette-woche:2026-12-07:(chefin|master)$/);
      expect(x.weg).toBe(false);
    }
    // repassée le lendemain : la clé unique empêche tout doublon
    expect((await lauf(DIENSTAG)).gesetzt).toBe(0);
    expect(await glocken()).toHaveLength(g.length);
    // le job n'a rien écrit dans l'historique
    expect(await woche()).toEqual(vorher);
  });

  it("③ le lundi juste après minuit à Berlin (encore dimanche en UTC) vise déjà la semaine du 07.12", async () => {
    await db.exec("begin");
    try {
      expect((await lauf(NACH_MITTERNACHT)).montag).toBe(VOR);
    } finally { await db.exec("rollback"); }
  });

  it("④ présente : aucune cloche nouvelle, la cloche d'avant retirée sans DELETE ; la semaine écrite reste intacte", async () => {
    await db.query(`insert into public.zwilling_kette_woche (montag, glied, stunden, geschrieben_von) values ($1, 1, 100, $2), ($1, 6, null, $2)`, [VOR, U.chefin]);
    const vorher = await woche();
    const n0 = (await glocken()).length;
    const r = await lauf(DIENSTAG);
    expect(r).toMatchObject({ lauf: "gelaufen", montag: VOR, gesichert: true, gesetzt: 0 });
    expect(r.zurueckgezogen).toBe(0);   // 005800 : retirées dès que la semaine est écrite, sans attendre le job
    const g = await glocken();
    expect(g).toHaveLength(n0);                       // aucune ligne effacée
    expect(g.every((x) => x.weg)).toBe(true);         // toutes retirées
    expect(await woche()).toEqual(vorher);            // intacte
    expect((await lauf(DIENSTAG)).zurueckgezogen).toBe(0);
  });
});

describe("Q7b-3 ⑤ l'inverse", () => {
  it("retire le job ; les cloches et l'historique restent ; rien n'est effacé", async () => {
    const sql = fs.readFileSync(INVERSE, "utf8");
    expect(sql).not.toMatch(/\b(delete\s+from|truncate|drop\s+(table|schema|function))\b/i);
    await db.exec(`create or replace function cron.unschedule(job_name text) returns boolean language sql as $$
      delete from cron.job where jobname = job_name returning true $$`);   // doublure de pg_cron (le décor n'a que schedule)
    const g = (await glocken()).length, w = await woche();
    await db.exec(sql);
    expect((await db.query(`select count(*)::int n from cron.job where jobname = 'zwilling-kette-woche-mahnen'`)).rows[0].n).toBe(0);
    expect((await glocken()).length).toBe(g);
    expect(await woche()).toEqual(w);
  });
});
