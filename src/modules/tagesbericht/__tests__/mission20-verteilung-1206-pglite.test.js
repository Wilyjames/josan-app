// ============================================================
//  M3-RV (06.12) — Mission 20 : ce que vérifiait zwilling-verteilung-1204-pglite.test.js (ancien conteneur, branche
//  m10/zw-verteilung-1204 @a611b3562d) et qu'AUCUN banc de la prod (c37f7715ca) ne vérifie plus, adapté au 20261204200500
//  posé (version A4 : sélection par ids, Übernehmen / Zurücksetzen par les portes). Le reste de l'ancien banc est couvert par
//  netz-verteilung-1204-pglite.test.js et a16b-verteilung-paie-vorsicht-1204-pglite.test.js (comparaison it par it : rapport M3-RV).
//  Monde : TOUTE la chaîne de la prod (201980 comprise), les 53 modèles de l'analyse (fixtures/verteilung-vorschlag-1204.json),
//  comptes de banc ; aucune personne réelle, aucune donnée de paie.
//   ① AUS : la forme « true » de la clé, et le compte sans profil : 55000 en premier pour les trois RPC, rien n'est écrit
//      (ancien ① : « aus », « AN », « true » ; « ma », « verwaltung », « ohne »)
//   ② clé an : Büro (verwaltung, fuhrpark, qm, teamleiter) et compte sans profil : 42501 pour les trois RPC, rien n'est écrit
//      (ancien ② : la liste des comptes refusés)
//   ③ une sélection qui n'est pas une liste : 22023, rien n'est écrit (ancien ③ : vorschlag « x »)
//   ④ Übernehmen puis Zurücksetzen : AUCUNE ligne du moteur (niveaux, réglage, Vorgänge, gestes, versions de la Steuerung)
//      n'est écrite ; chaque geste < 1 s (ancien ④ « aucune ligne de niveau » et ⑤ « < 1 s » — bornes de l'ancien banc,
//      inchangées)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:verteilung_1204";
const FX = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/verteilung-vorschlag-1204.json"), "utf8"));
const GRUND = "Entlastung der Einsatzleitung";
const TRAEGER = { einsatzleitung: ["einsatzleiter"], sicherung: ["teamleiter"], fuhrpark_uebergabe: ["fuhrpark"], lager_fuhrpark: ["material"],
  material_logistik: ["fahrgemeinschaft"], personal_lohn: ["lohn"], verwaltung: ["verwaltung"], buchhaltung: ["statistiker"],
  bilanz_eingang: ["projektmanager"], steuer: ["kraftstoff", "unterkunft"], ln_ausgang: ["lnb"], tank_ln: ["qm"],
  rechnung_unterkunft: ["teamleiter"], rechnungswesen: ["einsatzleiter"], qm: ["fuhrpark"], projekt_altlasten_steuer: ["material"] };
/** Lignes du moteur posées avant le geste (inventées) : elles doivent rester à l'octet. */
const STUFEN = [["schritt", "fahrzeug#3", "alle", 2], ["ablauf", "fahrzeug", "alle", 1], ["schritt", "mietmaterial#1", "weitergeben", 3],
  ["schritt", "unterkunft#6", "alle", 0]];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
};
const zeit = async (k, sql, p) => { const t = performance.now(); const r = await als(k, sql, p); return { r, ms: performance.now() - t }; };
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const lesen = (k = "chefin") => als(k, "select public.netz_verteilung_lesen() r");
const ERG = (stand, n) => ({ art: "verteilung", stand, anzahl: n, el_vorher: 38, el_nachher: 27 });
const UEB = "select public.netz_verteilung_uebernehmen($1::jsonb, $2, $3, $4::jsonb, $5) r";
const ueb = (auswahl, stand, { k = "chefin", n = Array.isArray(auswahl) ? auswahl.length : 1 } = {}) =>
  als(k, UEB, [J(auswahl), GRUND, stand, J(ERG(stand, n)), false]);
const zurueck = (v, k = "chefin") => als(k, "select public.netz_verteilung_zurueck($1, $2) r", [v, "zurück bitte"]);
/** L'état BRUT de la Verteilung (compteurs compris) : « rien n'a été écrit ». */
const roh = async () => J(await eins(`select
  (select md5(coalesce(string_agg(id || version || schritte::text, '|' order by id), '')) from public.tagesbericht_ablaeufe) a,
  (select md5(coalesce(string_agg(art || element || version || kategorie || coalesce(fingerabdruck, ''), '|' order by art, element), '')) from public.netz_schutz_klassen) k,
  (select md5(coalesce(string_agg(id::text || coalesce(gueltig_bis::text, '') || (archiviert_am is not null), '|' order by id), '')) from public.tagesbericht_themen) t,
  (select md5(coalesce(string_agg(id::text || (archiviert_am is not null), '|' order by id), '')) from public.tagesbericht_zuordnungen) z,
  (select md5(coalesce(string_agg(funktion_id || coalesce(rolle, ''), '|' order by funktion_id), '')) from public.tagesbericht_funktion_abteilungen) d,
  (select count(*)::int from public.netz_verteilung_versionen) v`));
/** Le MOTEUR : chaque ligne entière (to_jsonb), table par table. */
const MOTOR = ["netz_motor_stufen", "netz_motor_einstellungen", "netz_motor_einstellungen_verlauf", "netz_motor_vorgaenge", "netz_motor_aktionen",
  "netz_steuerung_versionen", "netz_steuerung_simulationen"];
const motor = async () => {
  const o = {};
  for (const t of MOTOR) o[t] = (await eins(`select count(*)::int n, md5(coalesce(string_agg(to_jsonb(x)::text, '|' order by to_jsonb(x)::text), '')) m from public.${t} x`));
  return o;
};
const gesetzt = async () => {
  const o = [];
  for (const [art, element, aktion] of STUFEN) o.push(await eins("select element, aktion, stufe, gewollt, schutz from public.netz_motor_stufen where art = $1 and element = $2 and aktion = $3", [art, element, aktion]));
  return o;
};
const anwendbar = (l) => ["schritte", "aufgaben", "vertretungen", "abteilungen"].flatMap((t) => l.liste[t].filter((x) => x.zustand === "anwendbar").map((x) => x.id));

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:auftrag": "an", "tagesbericht:netz": "an",
    "netz:motor_1201": "an", "netz:steuerung_1201": "an", "netz:schutz_erweitert_1202": "an" });
  const fids = [...new Set(Object.values(FX.modelle).flat().map((s) => s.funktion_id).concat(FX.liste.vertretungen.map((v) => v.funktion_id)))];
  await q(`insert into public.tagesbericht_funktionen (id, name, position)
    select x, case when x = 'personal_lohn' then 'Personal & Lohn' else 'Funktion ' || o end, o from unnest($1::text[]) with ordinality u(x, o) on conflict do nothing`, [fids]);
  await q("update public.tagesbericht_funktionen set geteilt = true where id = 'steuer'");
  for (const [f, ds] of Object.entries(TRAEGER)) for (const d of ds) {
    await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), $1, $2, 'haupt', '2026-01-01')`, [KONTEN[d].sub, f]);
  }
  const themen = [...FX.liste.aufgaben.map((a) => [a.funktion_id, a.titel]), ...FX.aufgaben_pruefen.map((a) => [a.funktion_id, a.titel])];
  for (const [i, [f, t]] of themen.entries()) {
    await q("insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values (gen_random_uuid(), $1, $2, $3, '2026-01-01')", [f, t, i]);
  }
  for (const [id, ss] of Object.entries(FX.modelle)) {
    const st = ss.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, frist_werktage: s.frist_werktage }));
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb)", [id, `Ablauf ${id}`, J(st)]);
    await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('ablauf', $1, $2, 'Banc M3-RV', md5($3)) on conflict (art, element) do update set kategorie = excluded.kategorie, grund = excluded.grund, fingerabdruck = excluded.fingerabdruck`,
      [id, FX.klassen_ablauf[id], `Ablauf ${id}`]);
    for (const s of ss) {
      await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('schritt', $1, $2, 'Banc M3-RV', md5($3)) on conflict (art, element) do update set kategorie = excluded.kategorie, grund = excluded.grund, fingerabdruck = excluded.fingerabdruck`,
        [`${id}#${s.nr}`, s.klasse, `${s.funktion_id}|${s.titel}`]);
    }
  }
  for (const [art, element, aktion, stufe] of STUFEN) {
    await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe, grund) values ($1, $2, $3, $4, 'Banc M3-RV')
      on conflict (art, element, aktion) do update set stufe = excluded.stufe, grund = excluded.grund`, [art, element, aktion, stufe]);
  }
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("Mission 20 — T16 Verteilung : les vérifications de l'ancien banc pglite absentes de la prod", () => {
  it("① AUS : forme « true », et le compte sans profil : 55000 en premier (lesen, uebernehmen, zurueck), rien n'est écrit", async () => {
    const vor = await roh();
    for (const form of [null, "true", "aus", "AN"]) {
      if (form === null) await ohne(CLE); else await schalter({ [CLE]: form });
      for (const k of form === "true" ? ["chefin", "ma", "verwaltung", "ohne"] : ["ohne", "verwaltung"]) {
        expect(await lesen(k), `${form} ${k}`).toMatch(/^55000 /);
        expect(await ueb(["schritt:fahrzeug#3"], "x", { k }), `${form} ${k}`).toMatch(/^55000 /);
        expect(await zurueck(1, k), `${form} ${k}`).toMatch(/^55000 /);
      }
    }
    expect(await roh()).toBe(vor);
    await schalter({ [CLE]: "an" });
  });

  it("② clé an : Büro (verwaltung, fuhrpark, qm, teamleiter) et compte sans profil : 42501 pour les trois RPC, rien n'est écrit", async () => {
    await schalter({ [CLE]: "an" });
    const vor = await roh();
    const l = await lesen();
    expect(typeof l, String(l)).toBe("object");
    for (const k of ["verwaltung", "fuhrpark", "qm", "teamleiter", "ohne"]) {
      expect(await lesen(k), k).toMatch(/^42501 /);
      expect(await ueb(anwendbar(l), l.stand, { k }), k).toMatch(/^42501 /);
      expect(await zurueck(1, k), k).toMatch(/^42501 /);
    }
    expect(await roh()).toBe(vor);
  });

  it("③ une sélection qui n'est pas une liste (texte, objet, null) : 22023, rien n'est écrit", async () => {
    const vor = await roh();
    const l = await lesen();
    expect(await ueb("x", l.stand)).toMatch(/^22023 /);
    expect(await ueb({ id: "schritt:fahrzeug#3" }, l.stand)).toMatch(/^22023 /);
    expect(await als("chefin", UEB, [null, GRUND, l.stand, J(ERG(l.stand, 1)), false])).toMatch(/^22023 /);
    expect(await roh()).toBe(vor);
  });

  it("④ Übernehmen puis Zurücksetzen : aucune ligne du moteur n'est écrite ; chaque geste < 1 s", async () => {
    const m0 = await motor();
    expect(m0.netz_motor_stufen.n).toBeGreaterThanOrEqual(STUFEN.length);
    const s0 = await gesetzt();   // les niveaux tels que la base les garde (ses gardes peuvent plafonner la valeur posée)
    expect(s0.map((x) => x.element)).toEqual(STUFEN.map(([, e]) => e));
    const l = await lesen();
    const wahl = anwendbar(l);
    expect(wahl.length).toBeGreaterThan(30);
    const u = await zeit("chefin", UEB, [J(wahl), GRUND, l.stand, J(ERG(l.stand, wahl.length)), false]);
    expect(u.r, String(u.r)).toMatchObject({ angewendet: wahl.length });
    expect(u.ms).toBeLessThan(1000);
    expect(await motor()).toEqual(m0);
    expect(await gesetzt()).toEqual(s0);
    const z = await zeit("chefin", "select public.netz_verteilung_zurueck($1, $2) r", [u.r.version, "zurück bitte"]);
    expect(z.r, String(z.r)).toMatchObject({ zurueck_auf: u.r.version });
    expect(z.ms).toBeLessThan(1000);
    expect(await motor()).toEqual(m0);
    expect(await gesetzt()).toEqual(s0);
    console.log(`[M3-RV mission 20] übernehmen ${Math.round(u.ms)} ms · zurücksetzen ${Math.round(z.ms)} ms`);
  });
});
