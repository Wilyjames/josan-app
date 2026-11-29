// ============================================================
//  F2 · les 403 de tagesbericht_herkunft_lesen (M3, bus t35p, 29.11) — la cause, et le relevé READ ONLY.
//   ① la cause, compte par compte (clés tagesbericht:modul et tagesbericht:vorschlag allumées) : le Büro lit ; la
//      LEITUNG (sonder.vollzugriff), un compte Mitarbeiter, un compte désactivé reçoivent 42501 (= 403 de PostgREST) ;
//      clé vorschlag éteinte : 42501 pour tous ;
//   ② l'écran : TagEditor monte <HerkunftQuelle> (donc la requête) dès que la clé client est allumée, SANS regarder la
//      classe du compte — la Leitung qui ouvre son propre jour appelle à chaque montage ;
//   ③ le relevé (scripts/betrieb/herkunft-403-releve.sql) : les clés, leurs bascules datées (event_log), les comptes par
//      classe du serveur, des NOMBRES seulement ; ④ READ ONLY, rien ne change, aucun nom ni id ne sort.
//  Monde de la matrice RLS (toutes les migrations). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const SQL = fs.readFileSync(path.join(process.cwd(), "scripts/betrieb/herkunft-403-releve.sql"), "utf8");
const TAG_EDITOR = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/TagEditor.jsx"), "utf8");
const TAG = "2026-11-27";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const spiel = async () => (await db.exec(SQL)).filter((r) => Array.isArray(r.fields) && r.fields.length);
const schalten = (karte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(karte)]);
const lesen = (name) => als(db, name, () => code(db.query("select public.tagesbericht_herkunft_lesen($1::date)", [TAG])));

beforeAll(async () => {
  db = await weltAufbauen();
  await schalten({ "tagesbericht:modul": "an", "tagesbericht:vorschlag": "an" });
  // un jour du Büro le 27.11, un champ marqué « vorschlag » (FK hors jeu : la mesure ne lit que des comptes)
  await db.exec("set session_replication_role = replica");
  await q(`insert into public.tagesbericht_tage (id, profil_id, datum, quelle) values ('aaaaaaaa-0000-4000-8000-000000000001', $1, $2, 'app')`,
    [KONTEN.verwaltung.sub, TAG]);
  await q(`insert into public.tagesbericht_eintraege (tag_id, thema_id, erledigt, herkunft) values
    ('aaaaaaaa-0000-4000-8000-000000000001', 'bbbbbbbb-0000-4000-8000-000000000001', 'GEHEIMER TEXT', '{"erledigt":"vorschlag"}')`);
  await db.exec("set session_replication_role = origin");
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("F2 · 403 de tagesbericht_herkunft_lesen", () => {
  it("① la cause : Büro admis ; Leitung, Mitarbeiter, désactivé → 42501 ; clé éteinte → 42501 pour tous", async () => {
    expect(await lesen("verwaltung")).toBe("ok");
    expect(await lesen("lnb")).toBe("ok");
    for (const k of ["chefin", "master", "ma", "inaktiv"]) expect(await lesen(k), k).toBe("42501");
    const r = await als(db, "verwaltung", () => q("select public.tagesbericht_herkunft_lesen($1::date) r", [TAG]));
    expect(r[0].r.herkunft).toEqual({ "bbbbbbbb-0000-4000-8000-000000000001": { erledigt: "vorschlag" } });
    await schalten({ "tagesbericht:vorschlag": "aus" });
    try { for (const k of ["verwaltung", "chefin"]) expect(await lesen(k), k).toBe("42501"); }
    finally { await schalten({ "tagesbericht:vorschlag": "an" }); }
  });

  it("② l'écran monte la requête sur la seule clé client, sans la classe du compte", () => {
    expect(TAG_EDITOR).toMatch(/const vorschlagAn = !nurLesen && !zukunft[^;]*tagesberichtVorschlagAn\(\), false\) === true;/);
    expect(TAG_EDITOR).toMatch(/\{vorschlagAn \? <HerkunftQuelle datum=\{datum\} onStand=\{setHerkunftQ\} \/> : null\}/);
    expect(TAG_EDITOR).not.toMatch(/drole|istAdmin|vollzugriff/);
  });

  it("③ le relevé : clés, bascules datées, comptes par classe — des nombres", async () => {
    const [schluessel, bascules, klassen] = await spiel();
    expect(schluessel.rows).toEqual([{ schluessel: "tagesbericht:modul", wert: "an" }, { schluessel: "tagesbericht:vorschlag", wert: "an" }]);
    expect(bascules.fields.map((f) => f.name)).toEqual(["am_utc", "schluessel", "vorher", "nachher"]);
    const v = bascules.rows.filter((r) => r.schluessel === "tagesbericht:vorschlag").map((r) => `${r.vorher}>${r.nachher}`);
    expect(v).toEqual(["absent>an", "an>aus", "aus>an"]);
    for (const r of bascules.rows) expect(r.am_utc).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
    expect(klassen.fields.map((f) => f.name)).toEqual(["klasse", "konten", "gesehen_seit_27_11", "tag_26_11", "tag_27_11", "tag_28_11", "tag_29_11", "felder_mit_herkunft"]);
    const k = Object.fromEntries(klassen.rows.map((r) => [r.klasse, r]));
    expect(Object.keys(k)).toEqual(["leitung", "buero", "sonst", "inaktiv"]);
    expect(k.leitung.konten).toBeGreaterThanOrEqual(1);
    expect(k.sonst.konten).toBe(2);
    expect(k.inaktiv.konten).toBe(1);
    expect(k.buero).toMatchObject({ tag_27_11: 1, tag_26_11: 0, felder_mit_herkunft: 1 });
    expect(k.leitung.felder_mit_herkunft).toBe(0);
    const n = (await q("select count(*)::int n from public.profiles"))[0].n;
    expect(klassen.rows.reduce((s, r) => s + r.konten, 0)).toBe(n);
  });

  it("④ READ ONLY ; rien ne change ; aucun nom, e-mail, id ni texte ne sort", async () => {
    const vorher = await q("select (select count(*)::int from public.event_log) e, (select value::text from public.app_config where key = 'read_from') c");
    const roh = JSON.stringify(await spiel());
    expect(await q("select (select count(*)::int from public.event_log) e, (select value::text from public.app_config where key = 'read_from') c")).toEqual(vorher);
    expect(roh).not.toMatch(/@|[0-9a-f]{8}-[0-9a-f]{4}-|GEHEIM|Anna|Bernd|"erledigt"/);
    const ohne = SQL.replace(/--.*$/gm, "").replace(/'(?:[^']|'')*'/g, "''");
    expect(ohne).toMatch(/^\s*begin transaction read only;/m);
    expect(ohne).not.toMatch(/\b(insert|update|delete|drop|alter|create|grant|revoke|commit|truncate)\b/i);
    await db.exec("begin transaction read only");
    await expect(db.exec("update public.app_config set value = value where key = 'read_from'")).rejects.toThrow(/read-only/i);
    await db.exec("rollback");
  });
});
