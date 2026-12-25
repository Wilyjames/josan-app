// ============================================================
//  M3 vague 3 · F1 point 2 (30.11.2026) · C32 / C17 — les meneurs serveur ks_beleg_mahnungen_fuehren et
//  uk_bedarf_fuehren ne ressuscitent plus une cloche RETIRÉE au contenu identique, sous
//  read_from["glocke:keine_auferstehung_1064"] = "an" (20261130192000), comme notification_upsert (n°1064b).
//  PGlite, toutes les migrations ; un seul monde : SANS 192000 (le rouge, mesuré), puis AVEC.
//   ① ROUGE sans 192000 : une cloche retirée revient au tick suivant (zurueckgezogen_am remis à null) ;
//   ② AVEC : elle reste retirée (bleibt_zurueckgezogen), rien n'est réécrit ; la sortie ne la recompte pas ;
//   ③ un contenu CHANGÉ repart, comme avant ;
//   ④ clé 1064 AUS : comportement d'avant (la cloche revient) ;
//   ⑤ droits inchangés : personne d'autre que le propriétaire n'exécute.
//  Comptes, noms, montants INVENTÉS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261130192000_f1_meneurs_keine_auferstehung.sql";
const KF = "00000000-0000-4000-8000-0000001192a1", MA = "00000000-0000-4000-8000-0000001192a2",
  UK = "00000000-0000-4000-8000-0000001192a3", EL = "00000000-0000-4000-8000-0000001192a4";
const JETZT = new Date();
const vor = (tage) => new Date(JETZT.getTime() - tage * 86400000).toISOString();
// Kraftstoff : une Freigabe envoyée il y a 4 jours, sans Beleg → une Mahnung (étage 3)
const FUEL = { anfragen: [{ id: "a3", maId: "ma-f1", name: "MA Test", status: "angenommen", betragFreigegeben: 40 }],
  transaktionen: [{ id: "t3", anfrageId: "a3", betrag: 40, gesendetAm: vor(4) }], belege: [],
  rueckzahlungen: [], bewegungen: [], chats: [], lohnabzuege: [], konten: {}, verbrauchRegeln: {} };
// Unterkunft : une personne « fern » toute la semaine sur une Baustelle, sans Zuordnung → besoin ouvert
const berlinTag = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const HEUTE = berlinTag(JETZT);
const plus = (iso, n) => new Date(Date.parse(iso + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);
const M0 = plus(HEUTE, -((new Date(HEUTE + "T12:00:00Z").getUTCDay() + 6) % 7));
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const woche = (tag, mon) => ({ tag, monday: mon + "T00:00:00.000Z", blocks: [
  { a: "", t: tage(() => "BS Nord"), d: tage(() => null), p: [tage(() => ["SIPO", "Fern Fritz", "", ""])] }] });
const SD = { mitarbeiter: [{ id: "m1", name: "Fern Fritz", start: "Alexanderplatz 1, D-10178 Berlin" }],
  baustellenAdr: { "BS Nord": "Hauptstraße 1, 69117 Heidelberg" } };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const kv = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const schluessel = (an) => q(`update public.app_config set value = ${an ? "value || '{\"glocke:keine_auferstehung_1064\": \"an\"}'::jsonb" : "value - 'glocke:keine_auferstehung_1064'"} where key = 'read_from'`);
const FAM = {
  ks: { fn: "ks_beleg_mahnungen_fuehren", typ: "tankbeleg_mahnung" },
  uk: { fn: "uk_bedarf_fuehren", typ: "unterkunft_bedarf_offen" },
};
const fuehren = async (f) => (await eins(`select public.${FAM[f].fn}() r`)).r;
const zeilen = (f) => q("select id, quelle_id, text, zurueckgezogen_am, gelesen_am from public.notifications where typ = $1 order by quelle_id, empfaenger_id", [FAM[f].typ]);
// la personne retire / lit sa cloche (comme glocke_zurueckziehen, ou la sortie d'un navigateur)
const zurueckziehen = async (id) => { await q("update public.notifications set zurueckgezogen_am = now(), gelesen_am = now() where id = $1", [id]); };
const stand = async (id) => eins("select zurueckgezogen_am is not null zurueck, gelesen_am is not null gelesen, text from public.notifications where id = $1", [id]);

// le scénario, joué SANS puis AVEC la migration
const szenario = async (f) => {
  await schluessel(true);
  const z = (await zeilen(f)).find((x) => !x.zurueckgezogen_am) || (await zeilen(f))[0];
  await zurueckziehen(z.id);
  const r1 = await fuehren(f);
  const nachTick = await stand(z.id);
  // ③ contenu changé : la ligne retirée porte un texte d'avant → elle repart
  await zurueckziehen(z.id);
  await q("update public.notifications set text = 'Text von früher' where id = $1", [z.id]);
  const r2 = await fuehren(f);
  const nachAenderung = await stand(z.id);
  // ④ clé AUS : comportement d'avant
  await zurueckziehen(z.id);
  await schluessel(false);
  const r3 = await fuehren(f);
  const ohneSchluessel = await stand(z.id);
  await schluessel(true);
  return { r1, nachTick, r2, nachAenderung, r3, ohneSchluessel };
};

const rot = {}, gruen = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  const NACH = ["20261208010200_uk_plan_kreis.sql", ...alle.filter((f) => f >= "20261223648000")];   // 25.12 : 648000 et 653000 se taisent sans le corps de 192000, et les suivantes (005600…) attendent leurs corps : jouées après MIG, dans leur ordre
  // 08.12 (M3 · uk-plan-kreis) : redéfinit uk_bedarf_fuehren À PARTIR du corps F1 — joué APRÈS MIG, sinon le « sans 192000 » porterait déjà F1
  for (const f of alle) if (f !== MIG && !NACH.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'kf@f1.test'), ($2, 'ma@f1.test'), ($3, 'uk@f1.test'), ($4, 'el@f1.test')", [KF, MA, UK, EL]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'kf@f1.test', 'disposition', 'kraftstoff', 'Kraft Stoff', true), ($2, 'uk@f1.test', 'disposition', 'unterkunft', 'Unter Kunft', true), ($3, 'el@f1.test', 'disposition', 'einsatzleiter', 'Ein Satz', true)", [KF, UK, EL]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'ma@f1.test', 'mitarbeiter', 'ma-f1', 'MA Test', true)", [MA]);
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await kv("state:fuelreq", FUEL);
  await kv("plan:index", ["w0", "w1"]);
  await kv("plan:week:w0", woche("w0", M0));
  await kv("plan:week:w1", woche("w1", plus(M0, 7)));
  await kv("app:stammdaten", SD);
  await kv("state:unterkunft_zuordnungen", { zuordnungen: [] });
  await kv("state:unterkunft_regeln", { bedarfAbStufe: "fern" });
  rot.ksErst = await fuehren("ks"); rot.ukErst = await fuehren("uk");
  rot.ks = await szenario("ks"); rot.uk = await szenario("uk");
  rot.mitMig = alle.includes(MIG);
  if (rot.mitMig) { await spielen(db, MIG); await spielen(db, MIG); for (const f of NACH) if (alle.includes(f)) await spielen(db, f); }   // rejouable ; puis ce qui vient après F1 (clé 1208 AUS : même conduite)
  gruen.ks = await szenario("ks"); gruen.uk = await szenario("uk");
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("F1 · 2 — pas de résurrection à l'identique chez les meneurs serveur", () => {
  it("le monde sonne : une Mahnung Tankbeleg et un besoin Unterkunft posés par le serveur", () => {
    expect(rot.ksErst.gesetzt).toBeGreaterThan(0);
    expect(rot.ukErst.gesetzt).toBeGreaterThan(0);
  });

  for (const f of ["ks", "uk"]) {
    it(`${f} ① SANS 192000 : la cloche retirée revient au tick suivant (rouge mesuré)`, () => {
      expect(rot[f].nachTick).toMatchObject({ zurueck: false, gelesen: false });
      expect(rot[f].r1.gesetzt).toBe(1);
    });
    it(`${f} ② AVEC : la cloche retirée au contenu identique reste retirée, « lu » gardé, rien n'est réécrit`, () => {
      expect(rot.mitMig).toBe(true);
      expect(gruen[f].nachTick).toMatchObject({ zurueck: true, gelesen: true });
      expect(gruen[f].r1).toMatchObject({ gesetzt: 0, zurueckgezogen: 0, bleibt_zurueckgezogen: 1 });
    });
    it(`${f} ③ un contenu changé repart`, () => {
      expect(gruen[f].nachAenderung).toMatchObject({ zurueck: false, gelesen: false });
      expect(gruen[f].nachAenderung.text).not.toBe("Text von früher");
      expect(gruen[f].r2).toMatchObject({ gesetzt: 1 });
      expect(gruen[f].r2).not.toHaveProperty("bleibt_zurueckgezogen");   // la forme d'avant
    });
    it(`${f} ④ clé 1064 AUS : comportement d'avant`, () => {
      expect(gruen[f].ohneSchluessel).toMatchObject({ zurueck: false });
      expect(gruen[f].r3).toMatchObject({ gesetzt: 1 });
      expect(gruen[f].r3).not.toHaveProperty("bleibt_zurueckgezogen");
    });
  }

  it("⑤ droits : SECURITY DEFINER, search_path ; ni public, ni anon, ni authenticated, ni service_role", async () => {
    for (const sig of ["public.ks_beleg_mahnungen_fuehren()", "public.uk_bedarf_fuehren()"]) {
      const r = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', '${sig}', 'execute') a,
        has_function_privilege('anon', '${sig}', 'execute') n, has_function_privilege('service_role', '${sig}', 'execute') s
        from pg_proc p where p.oid = '${sig}'::regprocedure`);
      expect(r, sig).toMatchObject({ d: true, a: false, n: false, s: false });
      expect(String(r.c)).toContain("search_path");
    }
  });
});
