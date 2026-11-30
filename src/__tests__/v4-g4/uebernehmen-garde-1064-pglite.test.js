// ============================================================
//  M9 (01.12.2026) · G4 suite — glocke_uebernehmen (l'outil manuel de reprise KV → table) sous la garde n°1064
//  (20261201000300). Sous read_from["glocke:keine_auferstehung_1064"] = "an" ET
//  read_from["glocke:uebernehmen_keine_auferstehung_1201"] = "an", une cloche RETIRÉE au contenu identique reste
//  retirée à la reprise ; un contenu changé repart ; une des deux clés absente : comportement d'avant.
//  PGlite, toutes les migrations sauf celle-ci, puis celle-ci (deux fois). ROUGE sans le fichier. Comptes, textes INVENTÉS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG as MIG_DIR, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261201000300_glocke_uebernehmen_1064.sql";
const INV = path.join(process.cwd(), "supabase/rollback/20261201000300_glocke_uebernehmen_1064_inverse.sql");
const K1064 = "glocke:keine_auferstehung_1064", KNEU = "glocke:uebernehmen_keine_auferstehung_1201";
const SIG = "public.glocke_uebernehmen(boolean, boolean)";
const P = "00000000-0000-4000-8000-0000001201d1";
const AN = "konto:" + P;
let db, vor;
const da = { mig: false };
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (k, an) => q(`update public.app_config set value = ${an ? "value || jsonb_build_object($1::text, 'an')" : "value - $1::text"} where key = 'read_from'`, [k]);
const magasin = (avis) => q("insert into public.app_state (key, value, version) values ('state:notifv2', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(avis)]);
const avis = (id, text, extra = {}) => ({ id, an: AN, typ: "gu_test", prioritaet: "wichtig", titel: "GU Test", text, ziel: { view: "x" }, created_at: "2026-11-30T08:00:00Z", ...extra });
const uebernehmen = () => eins("select public.glocke_uebernehmen(true, false) r").then((x) => x.r);
const zurueckziehen = (quelle) => q("update public.notifications set zurueckgezogen_am = now(), gelesen_am = now() where quelle_id = $1", [quelle]);
const stand = (quelle) => eins("select zurueckgezogen_am is not null zurueck, gelesen_am is not null gelesen, text, daten from public.notifications where quelle_id = $1", [quelle]);
const prosrc = async () => (await eins("select prosrc s from pg_proc where oid = to_regprocedure($1)", [SIG]))?.s;
const attr = () => eins("select array_to_string(proacl, ',') a, prosecdef d, array_to_string(proconfig, ',') c, md5(coalesce(obj_description(oid, 'pg_proc'), '')) k from pg_proc where oid = to_regprocedure($1)", [SIG]);

// le scénario : posée, retirée, reprise au même contenu (à juger), reprise au contenu changé, puis une clé absente
const szenario = async (id, daten = {}) => {
  await magasin([avis(id, "Text A", daten)]);
  await uebernehmen();
  const erst = await stand(id);
  await zurueckziehen(id);
  await uebernehmen();
  const gleich = await stand(id);
  await magasin([avis(id, "Text B", daten)]);
  await uebernehmen();
  const geaendert = await stand(id);
  await zurueckziehen(id);
  await schalter(KNEU, false);
  await uebernehmen();
  const ohneNeu = await stand(id);
  await zurueckziehen(id);
  await schalter(KNEU, true); await schalter(K1064, false);
  await uebernehmen();
  const ohne1064 = await stand(id);
  await schalter(K1064, true);
  return { erst, gleich, geaendert, ohneNeu, ohne1064 };
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  da.mig = alle.includes(MIG);
  for (const f of alle) if (f !== MIG) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'gu@gu.test')", [P]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'gu@gu.test', 'disposition', 'verwaltung', 'Ge Uu', true)", [P]);
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  vor = { src: await prosrc(), attr: await attr() };
  if (da.mig) { await spielen(db, MIG); await spielen(db, MIG); }   // rejouable
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("G4 suite · glocke_uebernehmen sous la garde 1064", () => {
  it("la migration existe et se joue (deux fois)", () => {
    expect(da.mig, MIG).toBe(true);
  });

  it("① AUS (aucune clé) : comme avant — une cloche retirée ressuscite à la reprise", async () => {
    await magasin([avis("gu:aus", "Text A")]);
    await uebernehmen();
    await zurueckziehen("gu:aus");
    await uebernehmen();
    expect(await stand("gu:aus")).toMatchObject({ zurueck: false, gelesen: true, text: "Text A" });
  });

  it("② les deux clés AN : le même contenu reste retiré ; un contenu changé repart ; une clé absente = comme avant", async () => {
    await schalter(K1064, true); await schalter(KNEU, true);
    const r = await szenario("gu:an");
    expect(r.erst).toMatchObject({ zurueck: false, text: "Text A" });
    expect(r.gleich).toMatchObject({ zurueck: true, gelesen: true, text: "Text A" });   // keine Auferstehung im Gleichen
    expect(r.geaendert).toMatchObject({ zurueck: false, text: "Text B" });
    expect(r.ohneNeu).toMatchObject({ zurueck: false });
    expect(r.ohne1064).toMatchObject({ zurueck: false });
  });

  it("③ le Melder (daten.anrufen_ma posé par glocke_senden) ne compte pas comme un changement ; une autre donnée oui", async () => {
    await schalter(K1064, true); await schalter(KNEU, true);
    await magasin([avis("gu:melder", "Text A", { ort: "Lager" })]);
    await uebernehmen();
    await q(`update public.notifications set daten = daten || '{"anrufen_ma": "m-1"}'::jsonb where quelle_id = 'gu:melder'`);
    await zurueckziehen("gu:melder");
    await uebernehmen();
    expect(await stand("gu:melder")).toMatchObject({ zurueck: true, daten: { ort: "Lager", anrufen_ma: "m-1" } });
    await magasin([avis("gu:melder", "Text A", { ort: "Halle" })]);
    await uebernehmen();
    expect(await stand("gu:melder")).toMatchObject({ zurueck: false, daten: { ort: "Halle", anrufen_ma: "m-1" } });
  });

  it("④ le compte rendu est le même (clés et calculs) ; le comptage seul (p_anwenden = false) n'écrit rien", async () => {
    await magasin([avis("gu:bericht", "Text A")]);
    const n0 = (await eins("select count(*)::int n from public.notifications")).n;
    const z = (await eins("select public.glocke_uebernehmen(false, false) r")).r;
    expect(Object.keys(z).sort()).toEqual(["angewendet", "avis_im_magasin", "avis_ohne_empfaenger", "zeilen_mit_status", "zeilen_neu", "zeilen_ohne_magasin", "zeilen_soll", "zurueckgezogen"]);
    expect(z).toMatchObject({ angewendet: false, avis_im_magasin: 1, zeilen_soll: 1, zeilen_neu: 1, zurueckgezogen: 0 });
    expect((await eins("select count(*)::int n from public.notifications")).n).toBe(n0);
  });

  it("⑤ le corps : celui de 20261106140200 à trois lignes près (2 ajoutées, 1 changée) ; droits, réglages et commentaire inchangés", async () => {
    const alt = vor.src.split("\n"), jetzt = (await prosrc()).split("\n");
    const weg = alt.filter((l) => !jetzt.includes(l)).map((l) => l.trim());
    const dazu = jetzt.filter((l) => !alt.includes(l)).map((l) => l.trim());
    expect(weg).toEqual(["zurueckgezogen_am = null,"]);
    expect(dazu).toHaveLength(3);
    expect(dazu[0]).toMatch(/^v_1064\s+boolean := coalesce\(\(select c\.value ->> 'glocke:keine_auferstehung_1064' = 'an'/);
    expect(dazu[1]).toContain(`'${KNEU}' = 'an'`);
    expect(dazu[2]).toMatch(/^zurueckgezogen_am = case when v_1064 and t\.zurueckgezogen_am is not null/);
    expect(jetzt.length).toBe(alt.length + 2);
    expect(await attr()).toEqual(vor.attr);
    expect(await eins(`select has_function_privilege('authenticated', '${SIG}', 'execute') a, has_function_privilege('anon', '${SIG}', 'execute') n, has_function_privilege('service_role', '${SIG}', 'execute') s`)).toEqual({ a: false, n: false, s: true });
    const text = fs.readFileSync(path.join(MIG_DIR, MIG), "utf8").replace(/--[^\n]*/g, "");
    // la table TEMPORAIRE de travail du corps d'origine (pg_temp.glocke_soll) : deux fois, comme avant ; rien d'autre
    expect(text.match(/drop table if exists pg_temp\.glocke_soll;/g)).toHaveLength(2);
    expect(text.replace(/drop table if exists pg_temp\.glocke_soll;/g, "")).not.toMatch(/\bdelete\s+from\b|\bdrop\s+(table|function|column)\b|\btruncate\b|\balter\s+table\b|\bgrant\s|\brevoke\s/i);
  });

  it("⑥ l'inverse refuse tant que la clé est à an ; puis rend le corps de 20261106140200 à l'octet ; rejouable", async () => {
    await schalter(KNEU, true);
    await expect(db.exec(fs.readFileSync(INV, "utf8"))).rejects.toThrow(/inverse refusé/);
    expect(await prosrc()).not.toBe(vor.src);
    await schalter(KNEU, false);
    await db.exec(fs.readFileSync(INV, "utf8"));
    await db.exec(fs.readFileSync(INV, "utf8"));
    expect(await prosrc()).toBe(vor.src);
    expect(await attr()).toEqual(vor.attr);
    await spielen(db, MIG);
    expect(await prosrc()).not.toBe(vor.src);
  });
});
