// ============================================================
//  AUDIT M2.a2-plan (13.11.2026) — banc ROUGE, la porte ArbZG du client et
//  celle du serveur (20261112402110) ne jugent pas la même chose.
//  « Il n'y a pas de seconde porte : un seul juge » (arbzgZelle.js:9) ;
//  « Le serveur porte le même contrôle » (arbzgSchreiben.js:17-18).
//
//  FAUTE-A2-plan-02 : le client compte les minutes NETTES (pause déduite,
//    woche.js:837 → lohn.js netMinutes), le serveur la durée BRUTE
//    (ende - beginn, migration l.78). 06:00-17:00 (1 h de pause, 10 h de
//    travail) : client « frei », serveur « tag_plafond ».
//  FAUTE-A2-plan-03 : le client ne lit pas la semaine précédente (aucun
//    `vorwoche` passé, arbzgSchreiben.js:68/72) ; le serveur lit ±2 jours.
//    Dimanche 14-23 puis lundi 06-14 (7 h de repos) : client « frei »,
//    serveur « ruhe ».
//  Cas inventés, noms fictifs.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { emptyBlock } from "../../lib/woche.js";
import * as T37 from "../../lib/arbzgSchreiben.js";
const { arbzgSchreibPruefung } = T37;

const MA = "00000000-0000-4000-8000-0000000a2a01";
const BAU = "00000000-0000-4000-8000-0000000a2b01";
const NAME = "Person Alpha";

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function kasten(stunden, name = "") {
  const b = emptyBlock();
  for (const [d, u] of Object.entries(stunden)) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: u, kunde: "Musterbahn" }; }
  const zeile = (n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (stunden[d] && n ? { ...leer(), funktion: "100 SI", gemeldet: n } : leer())) });
  b.pers = [zeile(name)];
  return b;
}
const MONTAG = new Date(2026, 11, 7).toISOString();   // lundi 07.12.2026
const vorher = { tag: "KW50", monday: MONTAG, blocks: [kasten({})] };

let db;
async function schicht(datum, von, bis, key) {
  const s = await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key)
    values ($1, $2, $3, $4, $5) returning id`, [BAU, datum, von, bis, key]);
  await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [s.rows[0].id, MA]);
}
const befund = async (datum) => (await db.query("select public.arbzg_tag_befund($1, $2::date) as r", [MA, datum])).rows[0].r;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, 'P-A2 Muster')", [MA]);
  await db.query("insert into public.baustellen (id, name) values ($1, 'P-A2-Baustelle')", [BAU]);
  // l'interrupteur reste AUS : on interroge le juge du serveur directement (arbzg_tag_befund)
  await schicht("2026-12-08", "06:00", "16:30", "a2:pause");   // mardi : 10 h 30 brutes, 9 h 45 de travail (pause légale 45 min)
  await schicht("2026-12-10", "06:00", "17:00", "a2:pause2");  // jeudi : 11 h brutes, 10 h de travail (pause de la paie 60 min ; hotfix PAUSE 432660, OUI M4 …dey2)
  await schicht("2026-12-11", "06:00", "10:00", "a2:teil1");   // vendredi : service coupé
  await schicht("2026-12-11", "11:00", "15:00", "a2:teil2");
  await schicht("2026-12-06", "14:00", "23:00", "a2:so");      // dimanche (semaine d'avant)
  await schicht("2026-12-07", "06:00", "14:00", "a2:mo");      // lundi
}, 240000);

describe("client et serveur jugent la même journée de la même façon", () => {
  it("FAUTE-A2-plan-02 — mardi 06:00-16:30 (9 h 45 de travail) : même verdict", async () => {
    const neu = { tag: "KW50", monday: MONTAG, blocks: [kasten({ 1: "06:00-16:30" }, NAME)] };
    const client = arbzgSchreibPruefung({ alt: vorher, neu }).verstoesse.filter((v) => v.tag === 1).flatMap((v) => v.regeln);
    const serveur = await befund("2026-12-08");
    expect(client).toEqual([]);                 // le client : pas plus de dix heures de travail
    // ROUGE sur ee18deeb2c : le serveur rend ['tag_plafond'] (630 min brutes) — l'écran dit oui, l'écriture est refusée.
    expect(serveur).toEqual(client);
  });
  it("FAUTE-A2-plan-02 — jeudi 06:00-17:00 (10 h de travail, pause de la paie) : les deux acceptent (OUI M4 …dey2)", async () => {
    const neu = { tag: "KW50", monday: MONTAG, blocks: [kasten({ 3: "06:00-17:00" }, NAME)] };
    const client = arbzgSchreibPruefung({ alt: vorher, neu }).verstoesse.filter((v) => v.tag === 3).flatMap((v) => v.regeln);
    expect(client).toEqual([]);   // avant le hotfix PAUSE : ["tag_plafond"] des deux côtés (pause légale 45 min → 615)
    expect(await befund("2026-12-10")).toEqual(client);
  });
  it("FAUTE-A2-plan-04 — vendredi 06-10 puis 11-15 : ni l'un ni l'autre ne refuse", async () => {
    const neu = { tag: "KW50", monday: MONTAG, blocks: [kasten({ 4: "06:00-10:00" }, NAME), kasten({ 4: "11:00-15:00" }, NAME)] };
    const client = arbzgSchreibPruefung({ alt: vorher, neu }).verstoesse.filter((v) => v.tag === 4).flatMap((v) => v.regeln);
    expect(client).toEqual([]);
    // ROUGE sur ee18deeb2c : le serveur rend ['ruhe'] pour la journée coupée.
    expect(await befund("2026-12-11")).toEqual(client);
  });

  it("FAUTE-A2-plan-03 — lundi 06:00 après dimanche 23:00 : même verdict", async () => {
    const neu = { tag: "KW50", monday: MONTAG, blocks: [kasten({ 0: "06:00-14:00" }, NAME)] };
    const vorwoche = { tag: "KW49", monday: new Date(2026, 10, 30).toISOString(), blocks: [kasten({ 6: "14:00-23:00" }, NAME)] };
    // le chemin réel : les semaines voisines que la page a lues (planung.js:847, App.jsx setP)
    // ROUGE sur ee18deeb2c : `wochenNachbarn` n'existe pas, et la porte ignore la semaine d'avant.
    const nachbarn = T37.wochenNachbarn([vorwoche, neu], neu);
    const client = arbzgSchreibPruefung({ alt: vorher, neu, ...nachbarn }).verstoesse.filter((v) => v.tag === 0).flatMap((v) => v.regeln);
    const serveur = await befund("2026-12-07");
    expect(serveur).toContain("ruhe");          // le serveur voit les 7 h de repos
    // ROUGE : le client rend [] — il ne lit jamais la semaine précédente.
    expect(client).toEqual(serveur);
  });
});

describe("FAUTE-A2-plan-03 — le dimanche juge aussi le lundi de la semaine suivante", () => {
  it("dimanche 14-23 posé alors que le lundi suivant commence à 06:00 : refus « ruhe » comme le serveur", async () => {
    const vorwoche = { tag: "KW49", monday: new Date(2026, 10, 30).toISOString(), blocks: [kasten({})] };
    const neuV = { ...vorwoche, blocks: [kasten({ 6: "14:00-23:00" }, NAME)] };
    const nach = { tag: "KW50", monday: MONTAG, blocks: [kasten({ 0: "06:00-14:00" }, NAME)] };
    const client = arbzgSchreibPruefung({ alt: vorwoche, neu: neuV, ...T37.wochenNachbarn([neuV, nach], neuV) })
      .verstoesse.filter((v) => v.tag === 6).flatMap((v) => v.regeln);
    expect(await befund("2026-12-06")).toContain("ruhe");
    expect(client).toContain("ruhe");
  });
});

describe("la migration A2 ne change ni la signature ni les droits du juge", () => {
  it("prosecdef, search_path, acl, signature : comme 20261112402110", async () => {
    const r = (await db.query(`select p.prosecdef, p.proconfig, p.proacl::text as acl, pg_get_function_identity_arguments(p.oid) as args,
      pg_get_function_result(p.oid) as res from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = 'arbzg_tag_befund'`)).rows;
    expect(r.length).toBe(1);
    expect(r[0].prosecdef).toBe(true);
    expect(r[0].proconfig).toEqual(["search_path=public, pg_temp"]);
    expect(r[0].args).toBe("p_ma uuid, p_datum date");
    expect(r[0].res).toBe("text[]");
    expect(String(r[0].acl)).not.toMatch(/(^|[{,])=X|anon=|authenticated=/);
  });
  it("anon ne peut pas l'appeler (42501)", async () => {
    await db.exec("set role anon");
    let code = null;
    try { await db.query("select public.arbzg_tag_befund($1, '2026-12-08')", [MA]); } catch (e) { code = e.code; }
    finally { await db.exec("reset role"); }
    expect(code).toBe("42501");
  });
});

describe("FAUTE-A2-sql-02 (portée ici) — abgelehnt → offen est jugé", () => {
  it("interrupteur AN : une Zuweisung refusée qui revient « offen » repasse par la porte", async () => {
    await db.query(`update public.app_config set value = value || '{"planung:arbzg_streng":"an"}' where key = 'read_from'`);
    try {
      const a = (await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key)
        values ($1, '2026-12-15', '06:00', '12:00', 'a2:abg1') returning id`, [BAU])).rows[0].id;
      const z = (await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id, status) values ($1, $2, 'abgelehnt') returning id", [a, MA])).rows[0].id;
      await schicht("2026-12-15", "13:00", "19:00", "a2:abg2");   // passe : la Zuweisung refusée ne compte pas
      let fehler = null;
      try { await db.query("update public.zuweisungen set status = 'offen' where id = $1", [z]); } catch (e) { fehler = String(e.message); }
      // ROUGE sur ee18deeb2c : le déclencheur ne regarde pas `status` — la personne revient sur 12 h sans jugement.
      expect(fehler).toMatch(/ArbZG: Speichern verweigert.*tag_plafond/);
    } finally {
      await db.query(`update public.app_config set value = value - 'planung:arbzg_streng' where key = 'read_from'`);
    }
  });
});

describe("le déclencheur des Zuweisungen garde la forme de 20261112402180 (verdict A.mig 04:20Z)", () => {
  it("pg_get_triggerdef : WHEN (arbzg_tor_faellig()) ET status", async () => {
    const def = (await db.query(`select pg_get_triggerdef(t.oid) d from pg_trigger t
      where t.tgname = 'arbzg_zuweisung_tor' and t.tgrelid = 'public.zuweisungen'::regclass`)).rows[0].d;
    expect(def).toMatch(/WHEN \(arbzg_tor_faellig\(\)\)/);
    expect(def).toMatch(/UPDATE OF schicht_id, mitarbeiter_id, status/);
  });
  it("arbzg_schicht_tor est inchangé (WHEN avec arbzg_tor_faellig)", async () => {
    const def = (await db.query(`select pg_get_triggerdef(t.oid) d from pg_trigger t
      where t.tgname = 'arbzg_schicht_tor' and t.tgrelid = 'public.schichten'::regclass`)).rows[0].d;
    expect(def).toMatch(/arbzg_tor_faellig\(\)/);
  });
  it("interrupteur AN : une écriture service_role n'est pas jugée", async () => {
    await db.query(`update public.app_config set value = value || '{"planung:arbzg_streng":"an"}' where key = 'read_from'`);
    try {
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "service_role" })]);
      let fehler = null;
      try { await schicht("2026-12-20", "04:00", "18:00", "a2:service"); } catch (e) { fehler = String(e.message); }
      expect(fehler).toBe(null);   // 14 h : refusées pour un utilisateur, pas pour service_role (402180)
    } finally {
      await db.query("select set_config('request.jwt.claims', '', false)");
      await db.query(`update public.app_config set value = value - 'planung:arbzg_streng' where key = 'read_from'`);
    }
  });
});
