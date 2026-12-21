// ============================================================
//  08.12.2026 · M3 · « le circuit des Unterkunft ne lit pas l'Einsatztabelle » — CÔTÉ SERVEUR.
//  Migration 20261208010200_uk_plan_kreis.sql, clé read_from["unterkunft:plan_kreis_1208"] (AUS).
//  PGlite, TOUTES les migrations, DONNÉES INVENTÉES (aucune base réelle, aucun nom réel).
//
//   ROUGE (la base, toutes les migrations SAUF la neuve, clé posée « an » : elle n'y fait rien) :
//    D3  « BS Kasten » : carnet sans ville, Kasten complet (Heidelberg) → personne « mit Bedarf », aucune cloche ;
//    D2  « BS Belegt » : l'homme dort dans une maison tous ses jours → la cloche dit encore « 1 ohne Unterkunft » ;
//    S1  « BS Tabelle » : la semaine est dans plan_wochen, pas dans plan:index → le meneur ne la lit pas.
//   VERT (avec la migration, clé AN) : les trois tombent juste ; « BS Halb » (logé un jour sur sept) sonne
//    toujours ; et le serveur dit EXACTEMENT ce que dit planKreis.js#bedarfGlockenKreis.
//   AUS À L'OCTET : avec la migration et la clé AUS, le meneur rend le même compte et les cloches restent
//    identiques ligne pour ligne (created_at compris) ; _uk_bedarf_soll_wahl(false, …) = _uk_bedarf_soll(…).
//   INVERSE : remet le corps F1 (md5 prosrc d'avant), retire les fonctions neuves ; la migration se rejoue.
//  MUTANT : UKK_MUTANT=1 (la migration neuve n'est pas jouée) → les « vert » tombent ; UKK_MUTANT=4 (borne plan_wochen.monday ôtée) → revue (4) tombe.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { bedarfGlockenKreis } from "../planKreis.js";
import { unpackWeek } from "../../../lib/woche.js";

const NEU = "20261208010200_uk_plan_kreis.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261208010200_uk_plan_kreis_inverse.sql");
const UK = "00000000-0000-4000-8000-000000120801", EL = "00000000-0000-4000-8000-000000120802";
const berlinTag = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const HEUTE = berlinTag(new Date());
const plus = (iso, n) => new Date(Date.parse(iso + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);
const M0 = plus(HEUTE, -((new Date(HEUTE + "T12:00:00Z").getUTCDay() + 6) % 7));
const M1 = plus(M0, 7);   // la semaine prochaine : ses sept jours sont à venir
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const P = (n) => ["SIPO", n, "", ""];
const kasten = (titel, namen, a = "") => ({ a, t: tage(() => titel), d: tage(() => null), p: namen.map((n) => tage(() => P(n))) });
const woche = (tag, mon, kaesten) => ({ tag, monday: mon + "T00:00:00.000Z", blocks: kaesten });
const W_INDEX = woche("w-index", M1, [
  kasten("BS Kasten", ["Anton Fern"], "Hauptstraße 1, 69117 Heidelberg"),
  kasten("BS Belegt", ["Berta Fern"]),
  kasten("BS Halb", ["Carl Fern"]),
]);
const W_TABELLE = woche("w-tabelle", plus(M1, 7), [kasten("BS Tabelle", ["Dora Fern"])]);
const SD = {
  mitarbeiter: ["Anton Fern", "Berta Fern", "Carl Fern", "Dora Fern"].map((name, i) => ({ id: "m" + i, name, start: "Musterplatz 1, 10178 Berlin" })),
  baustellenAdr: { "BS Kasten": "Baustellenweg ohne Ort", "BS Belegt": "Ring 9, 50667 Köln", "BS Halb": "Ring 9, 50667 Köln", "BS Tabelle": "Oststr. 5, 04109 Leipzig" },
};
const UNTERKUENFTE = [{ id: "u1", name: "Haus Test", plaetze: 4, belegungen: [
  { id: "b1", name: "Berta Fern", von: HEUTE, bis: plus(M1, 20) },
  { id: "b2", name: "carl  fern", von: M1, bis: M1 },          // un jour sur sept
] }];
const REGELN = { bedarfAbStufe: "fern" };
const PRIO = { warnung: "info", info: "info", wichtig: "wichtig", kritisch: "kritisch" };
const tri = (a) => a.sort((x, y) => (x.quelle + x.an).localeCompare(y.quelle + y.an));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const kv = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const schluessel = (an) => q(`update public.app_config set value = ${an ? "value || '{\"unterkunft:plan_kreis_1208\": \"an\"}'::jsonb" : "value - 'unterkunft:plan_kreis_1208'"} where key = 'read_from'`);
const fuehren = async () => (await q("select public.uk_bedarf_fuehren() r"))[0].r;
const glocken = async () => q("select empfaenger_id, an, quelle_id, prioritaet::text p, titel, text, ziel, zurueckgezogen_am, created_at from public.notifications where typ = 'unterkunft_bedarf_offen' order by quelle_id, empfaenger_id");
const lebend = (g) => g.filter((x) => !x.zurueckgezogen_am).map((x) => `${x.quelle_id} | ${x.text}`).sort();
const md5 = async () => (await q("select md5(prosrc) m from pg_proc where oid = 'public.uk_bedarf_fuehren()'::regprocedure"))[0].m;
const da = async (sig) => (await q(`select to_regprocedure('${sig}') is not null x`))[0].x;
const js = (wochen) => tri(bedarfGlockenKreis({ weeks: wochen.map(unpackWeek), mitarbeiter: SD.mitarbeiter, buch: SD.baustellenAdr,
  zuordnungen: [], unterkuenfte: UNTERKUENFTE, regeln: REGELN, heute: HEUTE }).lot
  .map((m) => ({ an: m.an, quelle: m.id, prio: PRIO[m.prioritaet], titel: m.titel, text: m.text, ziel: m.ziel })));
const sqlKreis = async (wochen) => tri(await q(
  "select o_an an, o_quelle quelle, o_prio prio, o_titel titel, o_text text, o_ziel ziel from public._uk_bedarf_soll_kreis($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb, $5::date, $6::jsonb)",
  [JSON.stringify(wochen), JSON.stringify(SD), "[]", JSON.stringify(REGELN), HEUTE, JSON.stringify(UNTERKUENFTE)]));

const rot = {}, gruen = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  expect(alle, "la migration neuve est dans la liste").toContain(NEU);
  for (const f of alle) if (f !== NEU) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'uk@ukk.test'), ($2, 'el@ukk.test')", [UK, EL]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'uk@ukk.test', 'disposition', 'unterkunft', 'Uta Test', true), ($2, 'el@ukk.test', 'disposition', 'einsatzleiter', 'Egon Test', true)", [UK, EL]);
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await kv("plan:index", ["w-index"]);
  await kv("plan:week:w-index", W_INDEX);
  await kv("plan:week:w-tabelle", W_TABELLE);
  await q("insert into public.plan_wochen (tag, monday, kopf) values ('w-index', $1, '{}'::jsonb), ('w-tabelle', $2, '{}'::jsonb)", [M1, plus(M1, 7)]);
  await kv("app:stammdaten", SD);
  await kv("state:unterkunft_zuordnungen", { zuordnungen: [] });
  await kv("state:unterkunft_regeln", REGELN);
  await kv("state:unterkunft", { unterkuenfte: UNTERKUENFTE });

  // ROUGE : la base, clé AUS puis AN (elle n'y lit rien)
  rot.md5 = await md5();
  rot.aus = await fuehren(); rot.ausGlocken = await glocken();
  await schluessel(true);
  rot.an = await fuehren(); rot.anGlocken = await glocken();
  await schluessel(false);

  // la migration (sauf mutant), rejouée deux fois : idempotente
  if (process.env.UKK_MUTANT !== "1") { await spielen(db, NEU); await spielen(db, NEU); }
  gruen.aus = await fuehren(); gruen.ausGlocken = await glocken();
  gruen.wahlGleich = [];
  for (const w of [[W_INDEX], [W_INDEX, W_TABELLE], []]) {
    const p = [JSON.stringify(w), JSON.stringify(SD), "[]", JSON.stringify(REGELN), HEUTE];
    const alt = await q("select * from public._uk_bedarf_soll($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb, $5::date)", p).catch(() => null);
    const neu = await q("select * from public._uk_bedarf_soll_wahl(false, $1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb, $5::date, '[]'::jsonb)", p).catch((e) => String(e.message));
    gruen.wahlGleich.push([alt, neu]);
  }
  await schluessel(true);
  gruen.an = await fuehren(); gruen.anGlocken = await glocken();
  gruen.parite = { js: js([W_INDEX, W_TABELLE]), sql: await sqlKreis([W_INDEX, W_TABELLE]).catch((e) => String(e.message)) };
  await schluessel(false);
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

const BASIS = [
  "uk-bedarf:einsatzleiter:bs-belegt | BS Belegt: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft",
  "uk-bedarf:einsatzleiter:bs-halb | BS Halb: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft",
  "uk-bedarf:unterkunft:bs-belegt | BS Belegt: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft",
  "uk-bedarf:unterkunft:bs-halb | BS Halb: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft",
];

describe("1208 · uk_bedarf_fuehren lit l'Einsatztabelle (clé unterkunft:plan_kreis_1208)", () => {
  it("ROUGE mesuré sur la base : D3 muet, D2 sonne malgré la Belegung, S1 semaine des tables non lue — clé AN ou AUS, pareil", () => {
    expect(lebend(rot.ausGlocken)).toEqual(BASIS);
    expect(rot.aus).toMatchObject({ wochen: 1 });
    expect(lebend(rot.anGlocken)).toEqual(BASIS);
    expect(rot.an).toMatchObject({ wochen: 1, gesetzt: 0 });
  });

  it("AUS À L'OCTET : migration posée, clé AUS → même compte rendu, cloches identiques (created_at compris) ; la règle d'avant est appelée telle quelle", () => {
    expect(gruen.aus).toEqual({ gesetzt: 0, zurueckgezogen: 0, wochen: 1 });
    expect(gruen.ausGlocken).toEqual(rot.anGlocken);
    for (const [alt, neu] of gruen.wahlGleich) expect(neu).toEqual(alt);
  });

  it("VERT D2 + D3 + S1 : clé AN — Kasten lu, logé éteint, semaine des tables lue ; logé un jour sur sept sonne encore", () => {
    expect(gruen.an).toMatchObject({ wochen: 2 });
    expect(lebend(gruen.anGlocken)).toEqual([
      "uk-bedarf:einsatzleiter:bs-halb | BS Halb: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft",
      "uk-bedarf:einsatzleiter:bs-kasten | BS Kasten: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft",
      "uk-bedarf:einsatzleiter:bs-tabelle | BS Tabelle: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft",
      "uk-bedarf:unterkunft:bs-halb | BS Halb: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft",
      "uk-bedarf:unterkunft:bs-kasten | BS Kasten: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft",
      "uk-bedarf:unterkunft:bs-tabelle | BS Tabelle: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft",
    ]);
  });

  it("PARITÉ : le serveur dit EXACTEMENT ce que dit planKreis.js#bedarfGlockenKreis", () => {
    expect(gruen.parite.js.length).toBe(6);
    expect(gruen.parite.sql).toEqual(gruen.parite.js);
  });

  it("D2 avec réservation : un logé dans la maison réservée ne compte pas deux fois (max, pas somme)", async () => {
    const zuo = [{ id: "z1", unterkunftId: "u1", baustelle: "BS Belegt", von: HEUTE, bis: plus(M1, 20), geplant: 1 }];
    const W = [woche("w-x", M1, [kasten("BS Belegt", ["Berta Fern", "Anton Fern", "Dora Fern"])])];
    const r = await q("select o_text t from public._uk_bedarf_soll_kreis($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb, $5::date, $6::jsonb) where o_an = 'dispo:unterkunft'",
      [JSON.stringify(W), JSON.stringify(SD), JSON.stringify(zuo), JSON.stringify(REGELN), HEUTE, JSON.stringify(UNTERKUENFTE)]).catch((e) => [{ t: String(e.message) }]);
    const j = bedarfGlockenKreis({ weeks: W.map(unpackWeek), mitarbeiter: SD.mitarbeiter, buch: SD.baustellenAdr, zuordnungen: zuo,
      unterkuenfte: UNTERKUENFTE, regeln: REGELN, heute: HEUTE }).lot.filter((x) => x.an === "dispo:unterkunft").map((x) => x.text);
    expect(j).toEqual(["BS Belegt: 3 Personen mit Bedarf, 1 Plätze vorgesehen — 2 ohne Unterkunft"]);
    expect(r.map((x) => x.t)).toEqual(j);
  });

  it("revue (7) : une Belegung qui ne porte QUE maId trouve l'homme par l'identifiant de la cellule — parité JS ↔ SQL", async () => {
    const mitId = (k) => ({ a: "", t: tage(() => k), d: tage(() => null), p: [tage(() => ["SIPO", "Berta Fern", "", "", "m1", ""])] });
    const W = [woche("w-id", M1, [mitId("BS Belegt")])];
    const nurId = [{ id: "u1", belegungen: [{ id: "b9", maId: "m1", von: HEUTE, bis: plus(M1, 20) }] }];
    const fremd = [{ id: "u1", belegungen: [{ id: "b9", maId: "m7", von: HEUTE, bis: plus(M1, 20) }] }];
    for (const [uk, n] of [[nurId, 0], [fremd, 2], [[], 2]]) {
      const r = await q("select o_text t from public._uk_bedarf_soll_kreis($1::jsonb, $2::jsonb, '[]'::jsonb, $3::jsonb, $4::date, $5::jsonb)",
        [JSON.stringify(W), JSON.stringify(SD), JSON.stringify(REGELN), HEUTE, JSON.stringify(uk)]).catch((e) => [{ t: String(e.message) }]);
      const j = bedarfGlockenKreis({ weeks: W.map(unpackWeek), mitarbeiter: SD.mitarbeiter, buch: SD.baustellenAdr, zuordnungen: [],
        unterkuenfte: uk, regeln: REGELN, heute: HEUTE }).lot.map((x) => x.text);
      expect(j.length, JSON.stringify(uk)).toBe(n);
      expect(r.map((x) => x.t).sort()).toEqual(j.sort());
    }
  });

  it("revue (4) : la semaine des tables déjà finie n'est même pas lue (borne sur plan_wochen.monday)", async () => {
    await q("insert into public.plan_wochen (tag, monday, kopf) values ('w-alt-1208', $1, '{}'::jsonb)", [plus(M0, -14)]);
    await q("insert into public.app_state (key, value, version) values ('plan:week:w-alt-1208', '{illisible', 1)");   // lue, elle ferait sortir le meneur en « illisible »
    if (process.env.UKK_MUTANT === "4") {   // la borne retirée : rouge attendu
      const d = (await q("select pg_get_functiondef('public.uk_bedarf_fuehren()'::regprocedure) d"))[0].d;
      const n = d.replace("and (pw.monday is null or pw.monday + 6 >= v_heute)", ""); expect(n).not.toBe(d); await db.exec(n);
    }
    await schluessel(true);
    const r = await fuehren();
    await schluessel(false);
    expect(r).not.toHaveProperty("fehler");
    expect(r).toMatchObject({ wochen: 2 });
  });

  it("l'adresse complète : Kasten, puis carnet, puis ce qu'on a — cas par cas", async () => {
    const t = async (k, bs) => (await q("select public._uk_js_einsatz_adresse($1, $2::jsonb, $3) r", [k, JSON.stringify(SD.baustellenAdr), bs]).catch(() => [{ r: "?" }]))[0].r;
    const { einsatzAdresse } = await import("../kwBelegung.js");
    for (const [k, bs] of [["Hauptstraße 1, 69117 Heidelberg", "BS Kasten"], ["Güterbahnhof Karlsruhe", "BS Belegt"], ["", "BS Belegt"],
      ["Treffpunkt", "BS Kasten"], ["Weg 1 69117 Heidelberg", "X"], ["Weg, 69117, Heidelberg", "X"], ["Weg, 69117", "BS Belegt"],
      ["A, 12345 Ort, Frankreich", "X"], ["12345", "X"], ["123456 Ort", "BS Tabelle"], ["  Ring  9 ,  50667   Köln ", "X"]])
      expect(await t(k, bs), `${k} / ${bs}`).toBe(einsatzAdresse(k, SD.baustellenAdr, bs));
  });

  it("droits : les fonctions neuves ne s'exécutent par personne ; uk_bedarf_fuehren garde sa fiche", async () => {
    for (const sig of ["public._uk_bedarf_soll_kreis(jsonb,jsonb,jsonb,jsonb,date,jsonb)", "public._uk_bedarf_soll_wahl(boolean,jsonb,jsonb,jsonb,jsonb,date,jsonb)",
      "public._uk_js_einsatz_adresse(text,jsonb,text)", "public._uk_js_adr_komplett(text)", "public.uk_bedarf_fuehren()"]) {
      const r = (await q(`select has_function_privilege('authenticated', '${sig}', 'execute') a, has_function_privilege('anon', '${sig}', 'execute') n,
        has_function_privilege('service_role', '${sig}', 'execute') s, p.proconfig::text c from pg_proc p where p.oid = '${sig}'::regprocedure`).catch(() => [null]))[0];
      expect(r, sig).toMatchObject({ a: false, n: false, s: false });
      expect(String(r.c), sig).toContain("search_path");
    }
  });

  it("INVERSE : le corps F1 revient (md5 d'avant), les fonctions neuves partent ; puis la migration se rejoue", async () => {
    expect(fs.existsSync(INVERSE)).toBe(true);
    await db.exec(fs.readFileSync(INVERSE, "utf8"));
    expect(await md5()).toBe(rot.md5);
    expect(await da("public._uk_bedarf_soll_kreis(jsonb,jsonb,jsonb,jsonb,date,jsonb)")).toBe(false);
    expect(await da("public._uk_bedarf_soll_wahl(boolean,jsonb,jsonb,jsonb,jsonb,date,jsonb)")).toBe(false);
    expect(await da("public._uk_bedarf_soll(jsonb,jsonb,jsonb,jsonb,date)")).toBe(true);
    await db.exec(fs.readFileSync(INVERSE, "utf8"));   // rejouable
    await spielen(db, NEU);
    expect(await md5()).not.toBe(rot.md5);
  });
});
