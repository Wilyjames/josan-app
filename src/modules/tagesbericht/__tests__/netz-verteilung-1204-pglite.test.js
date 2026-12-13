// ============================================================
//  M10-A4 (04.12) — lot T16 « VERTEILUNG » : 20261204200500 (clé serveur netz:verteilung_1204). PGlite, toutes migrations.
//  DONNÉES : les 53 modèles de l'analyse (ids de fonctions, titres d'étapes ; fixtures/verteilung-vorschlag-1204.json),
//  des comptes de banc, aucune personne réelle, aucune donnée de paie.
//   ① clé absente / « aus » / « AN » : 55000 EN PREMIER (lesen, uebernehmen, zurueck), rien n'est écrit
//   ② clé an : hors Leitung 42501
//   ③ la liste fermée = la proposition (18 étapes, sans ln_anforderung#4) ; aucun titre neuf ne porte un mot de paie ;
//      la lecture ne rend ni id interne ni personne
//   ④ l'état vivant : 18 étapes, 9 Aufgaben, 2 Abteilungen applicables ; Vertretungen : Lohn et quatre yeux « gesperrt »
//   ⑤ refus sans écriture : hors liste (22023), les 31 étapes Lohn (22023), sans simulation (55000), état périmé (PT409),
//      Lohn / quatre yeux choisis (22023), motif, doublon
//   ⑥ le juge Lohn est VIVANT : classe « paie » posée, fonction devenue Lohn → « gesperrt », 22023, rien écrit
//   ⑦ Übernehmen : par les portes ; EL 38 → 27 ; les 31 étapes Lohn à l'octet ; Einstufung transportée (même catégorie),
//      « frei » sans confirmation reste « neu » ; Aufgaben « Entfällt ab » ; Vertretungen ; Abteilungen ; trace
//   ⑧ Zurücksetzen : l'état d'avant À L'OCTET (md5 de l'état effectif), ancre comprise ; 0 ligne supprimée
//   ⑨ « frei » avec confirmation : transportée ; ⑩ Zurücksetzen après un changement tiers : PT409
//   ⑪ corps, droits, table, inverse (55000 sous la clé, 55000 tant qu'une version vaut), re-aller ; 0 DELETE / DROP
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:verteilung_1204";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies("supabase/migrations/20261204200500_netz_verteilung.sql");
const INV = lies("supabase/rollback/20261204200500_netz_verteilung_inverse.sql");
const FX = JSON.parse(lies("src/modules/tagesbericht/__tests__/fixtures/verteilung-vorschlag-1204.json"));
const GRUND = "Entlastung der Einsatzleitung";
const TRAEGER = { einsatzleitung: ["einsatzleiter"], sicherung: ["teamleiter"], fuhrpark_uebergabe: ["fuhrpark"], lager_fuhrpark: ["material"],
  material_logistik: ["fahrgemeinschaft"], personal_lohn: ["lohn"], verwaltung: ["verwaltung"], buchhaltung: ["statistiker"],
  bilanz_eingang: ["projektmanager"], steuer: ["kraftstoff", "unterkunft"], ln_ausgang: ["lnb"], tank_ln: ["qm"],
  rechnung_unterkunft: ["teamleiter"], rechnungswesen: ["einsatzleiter"], qm: ["fuhrpark"], projekt_altlasten_steuer: ["material"] };
const VERTRETUNG_SOLL = { einsatzleitung: "gesperrt/vier_augen", sicherung: "anwendbar", fuhrpark_uebergabe: "anwendbar", lager_fuhrpark: "anwendbar",
  material_logistik: "anwendbar", personal_lohn: "gesperrt/lohn", verwaltung: "gesperrt/lohn", buchhaltung: "gesperrt/vier_augen",
  bilanz_eingang: "nicht_anwendbar/mehrere_traeger", steuer: "anwendbar", ln_ausgang: "anwendbar", tank_ln: "anwendbar",
  rechnung_unterkunft: "anwendbar", rechnungswesen: "anwendbar", qm: "nicht_anwendbar/kein_traeger", ausschreibung_qm: "anwendbar",
  projekt_altlasten_steuer: "nicht_anwendbar/mehrere_traeger" };
const FREI = ["materialbestellung#1", "mietmaterial#1", "sicherungsplan#4", "wochenplan_bestaetigung#4"];
const ANKER = "00000000-0000-4000-8000-00000000a4a4";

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
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const lesen = (k = "chefin") => als(k, "select public.netz_verteilung_lesen() r");
const ERG = (stand, n) => ({ art: "verteilung", stand, anzahl: n, el_vorher: 38, el_nachher: 27 });
const ueb = (ids, stand, { k = "chefin", erg = ERG(stand, ids.length), grund = GRUND, frei = false } = {}) =>
  als(k, "select public.netz_verteilung_uebernehmen($1::jsonb, $2, $3, $4::jsonb, $5) r", [J(ids), grund, stand, erg === null ? null : J(erg), frei]);
const zurueck = (v, k = "chefin", grund = "zurück bitte") => als(k, "select public.netz_verteilung_zurueck($1, $2) r", [v, grund]);
/** L'état EFFECTIF (ce que l'app lit) : modèles, Einstufungen, Aufgaben et Zuordnungen non archivées, Abteilungen posées. */
const effektiv = async () => (await eins(`select md5(concat_ws('#',
  (select string_agg(id || name || schritte::text || (archiviert_am is not null), '|' order by id) from public.tagesbericht_ablaeufe),
  (select string_agg(art || element || kategorie || grund || coalesce(fingerabdruck, ''), '|' order by art, element) from public.netz_schutz_klassen),
  (select string_agg(id::text || funktion_id || titel || position || gueltig_ab || coalesce(gueltig_bis::text, ''), '|' order by id) from public.tagesbericht_themen where archiviert_am is null),
  (select string_agg(id::text || profil_id || funktion_id || art || gueltig_ab || coalesce(gueltig_bis::text, '') || coalesce(rang::text, ''), '|' order by id) from public.tagesbericht_zuordnungen where archiviert_am is null),
  (select string_agg(funktion_id || rolle, '|' order by funktion_id) from public.tagesbericht_funktion_abteilungen where rolle is not null))) m`)).m;
/** L'état BRUT (compteurs compris) : « rien n'a été écrit ». */
const roh = async () => J(await eins(`select
  (select md5(coalesce(string_agg(id || version || schritte::text, '|' order by id), '')) from public.tagesbericht_ablaeufe) a,
  (select md5(coalesce(string_agg(art || element || version || kategorie || coalesce(fingerabdruck, ''), '|' order by art, element), '')) from public.netz_schutz_klassen) k,
  (select md5(coalesce(string_agg(id::text || coalesce(gueltig_bis::text, '') || (archiviert_am is not null), '|' order by id), '')) from public.tagesbericht_themen) t,
  (select md5(coalesce(string_agg(id::text || (archiviert_am is not null), '|' order by id), '')) from public.tagesbericht_zuordnungen) z,
  (select md5(coalesce(string_agg(funktion_id || coalesce(rolle, ''), '|' order by funktion_id), '')) from public.tagesbericht_funktion_abteilungen) d,
  (select count(*)::int from public.netz_verteilung_versionen) v`));
const schritte = async (id) => (await eins("select schritte from public.tagesbericht_ablaeufe where id = $1", [id])).schritte;
const elAnzahl = async () => (await eins(`select count(*)::int n from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s
  where s ->> 'funktion_id' = 'einsatzleitung'`)).n;
const lohnSchritte = async () => (await eins(`select md5(string_agg(a.id || s::text, '|' order by a.id, (s ->> 'nr')::int)) m, count(*)::int n
  from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s, jsonb_array_elements($1::jsonb) l
  where l ->> 'a' = a.id and l ->> 'nr' = s ->> 'nr'`, [J(LOHN)]));
const LOHN = Object.entries(FX.modelle).flatMap(([a, ss]) => ss.filter((s) => s.lohn).map((s) => ({ a, nr: s.nr })));
const zustaende = (l, teil) => Object.fromEntries(l.liste[teil].map((x) => [x.id, x.grund ? `${x.zustand}/${x.grund}` : x.zustand]));
const anwendbar = (l) => ["schritte", "aufgaben", "vertretungen", "abteilungen"].flatMap((t) => l.liste[t].filter((x) => x.zustand === "anwendbar").map((x) => x.id));

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261204201980_netz_verteilung_paie_vorsicht.sql"] });   // M10-A16b (04.12) intégration 6 : le lot tel que livré, sans la prudence paie de la décision M10 71 (jugée par a16b-verteilung-paie-vorsicht-1204-pglite) (hier : weltAufbauen())
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:auftrag": "an", "tagesbericht:netz": "an",
    "netz:motor_1201": "an", "netz:steuerung_1201": "an", "netz:schutz_erweitert_1202": "an" });
  const fids = [...new Set(Object.values(FX.modelle).flat().map((s) => s.funktion_id).concat(FX.liste.vertretungen.map((v) => v.funktion_id)))];
  await q(`insert into public.tagesbericht_funktionen (id, name, position)
    select x, case when x = 'personal_lohn' then 'Personal & Lohn' else 'Funktion ' || o end, o from unnest($1::text[]) with ordinality u(x, o) on conflict do nothing`, [fids]);
  await q("update public.tagesbericht_funktionen set geteilt = true where id = 'steuer'");
  for (const [f, ds] of Object.entries(TRAEGER)) for (const d of ds) {
    await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), $1, $2, 'haupt', '2026-01-01')`, [KONTEN[d].sub, f]);
  }
  // les Aufgaben de la liste, les 5 « à vérifier » (jamais touchées), une ancre
  const themen = [...FX.liste.aufgaben.map((a) => [a.funktion_id, a.titel]), ...FX.aufgaben_pruefen.map((a) => [a.funktion_id, a.titel])];
  for (const [i, [f, t]] of themen.entries()) {
    await q("insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values (gen_random_uuid(), $1, $2, $3, '2026-01-01')", [f, t, i]);
  }
  await q("insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values ($1, 'einsatzleitung', 'Fuhrpark-Fahrten absichern', 50, '2026-01-01')", [ANKER]);
  for (const [id, ss] of Object.entries(FX.modelle)) {
    const st = ss.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, frist_werktage: s.frist_werktage,
      ...(id === "fahrzeug" && s.nr === 3 ? { aufgabe_id: ANKER } : {}) }));
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb)", [id, `Ablauf ${id}`, J(st)]);
    await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('ablauf', $1, $2, 'Banc A4', md5($3)) on conflict (art, element) do update set kategorie = excluded.kategorie, grund = excluded.grund, fingerabdruck = excluded.fingerabdruck`,
      [id, FX.klassen_ablauf[id], `Ablauf ${id}`]);
    for (const s of ss) {
      await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('schritt', $1, $2, 'Banc A4', md5($3)) on conflict (art, element) do update set kategorie = excluded.kategorie, grund = excluded.grund, fingerabdruck = excluded.fingerabdruck`,
        [`${id}#${s.nr}`, s.klasse, `${s.funktion_id}|${s.titel}`]);
    }
  }
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("T16 Verteilung — serveur (PGlite)", () => {
  it("① clé absente / « aus » / « AN » : 55000 en premier, rien n'est écrit", async () => {
    const vor = await roh();
    for (const form of [null, "aus", "AN"]) {
      if (form === null) await ohne(CLE); else await schalter({ [CLE]: form });
      for (const k of ["chefin", "einsatzleiter", "ma"]) {
        expect(await lesen(k), `${form} ${k}`).toMatch(/^55000 /);
        expect(await ueb(["schritt:fahrzeug#3"], "x", { k })).toMatch(/^55000 /);
        expect(await zurueck(1, k)).toMatch(/^55000 /);
      }
    }
    expect(await roh()).toBe(vor);
    await schalter({ [CLE]: "an" });
  });

  it("② clé an : hors Leitung 42501 (Büro, Einsatzleitung, Mitarbeiter)", async () => {
    const vor = await roh();
    for (const k of ["einsatzleiter", "lohn", "statistiker", "ma"]) {
      expect(await lesen(k), k).toMatch(/^42501 /);
      expect(await ueb(["schritt:fahrzeug#3"], "x", { k })).toMatch(/^42501 /);
      expect(await zurueck(1, k)).toMatch(/^42501 /);
    }
    expect(await roh()).toBe(vor);
  });

  it("③ la liste fermée = la proposition ; aucun mot de paie dans les titres neufs ; la lecture ne rend ni id interne ni personne", async () => {
    const liste = (await eins("select public.netz_verteilung_liste() l")).l;
    expect(liste).toEqual(FX.liste);
    expect(liste.schritte).toHaveLength(18);
    expect(liste.schritte.map((s) => s.id)).not.toContain("schritt:ln_anforderung#4");
    expect(liste.aufgaben).toHaveLength(9);
    expect(liste.vertretungen).toHaveLength(17);
    expect(liste.abteilungen.map((d) => `${d.funktion_id}=${d.rolle}`)).toEqual(["projekt_altlasten_steuer=projektmanager", "ausschreibung_qm=qm"]);
    for (const s of liste.schritte) {
      expect(s.titel_neu.length, s.id).toBeLessThanOrEqual(120);
      expect((await eins("select public.netz_echt_alles_lohnwort($1) w", [s.titel_neu])).w, s.titel_neu).toBe(false);
      expect(FX.modelle[s.ablauf_id].find((x) => x.nr === s.nr), s.id).toMatchObject({ funktion_id: s.von, titel: s.titel_alt, lohn: false });
    }
    for (const a of liste.aufgaben) expect((await eins("select public.netz_echt_alles_lohnwort($1) w", [a.titel])).w, a.titel).toBe(false);
    const l = await lesen();
    const text = J(l);
    expect(text).not.toMatch(/"_[a-z_]+":/);
    expect(text).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/);
    for (const k of Object.values(KONTEN)) if (k.name) expect(text).not.toContain(k.name);
    expect(l.stand).toMatch(/^[0-9a-f]{32}$/);
    expect(l.versionen).toEqual([]);
  });

  it("④ l'état vivant : étapes, Aufgaben, Abteilungen applicables ; Vertretungen : Lohn et quatre yeux « gesperrt »", async () => {
    const l = await lesen();
    expect(Object.values(zustaende(l, "schritte"))).toEqual(Array(18).fill("anwendbar"));
    expect(Object.values(zustaende(l, "aufgaben"))).toEqual(Array(9).fill("anwendbar"));
    expect(Object.values(zustaende(l, "abteilungen"))).toEqual(["anwendbar", "anwendbar"]);
    expect(zustaende(l, "vertretungen")).toEqual(Object.fromEntries(Object.entries(VERTRETUNG_SOLL).map(([f, z]) => [`vertretung:${f}`, z])));
    for (const s of l.liste.schritte) expect(s.klasse, s.id).toBe(FX.modelle[s.ablauf_id].find((x) => x.nr === s.nr).klasse);
    expect(await elAnzahl()).toBe(FX.zaehler.einsatzleitung.vorher.schritte);
    expect(anwendbar(l)).toHaveLength(18 + 9 + 10 + 2);
  });

  it("⑤ refus sans écriture : hors liste, les 31 étapes Lohn, sans simulation, périmé, Lohn / quatre yeux choisis, motif, doublon", async () => {
    const vor = await roh();
    const l = await lesen();
    expect(LOHN).toHaveLength(FX.zaehler.lohn);
    for (const id of ["schritt:ln_anforderung#4", "schritt:fahrzeug#1", "aufgabe:personal_lohn#6", "vertretung:nix", "abteilung:qm", "x"]) {
      expect(await ueb([id], l.stand), id).toMatch(/^22023 Nicht in der Liste/);
    }
    for (const s of LOHN) expect(await ueb([`schritt:${s.a}#${s.nr}`], l.stand), `${s.a}#${s.nr}`).toMatch(/^22023 Nicht in der Liste/);
    expect(await ueb(["schritt:fahrzeug#3", "schritt:fahrzeug#1"], l.stand)).toMatch(/^22023 Nicht in der Liste/);   // un seul intrus refuse tout
    // sans simulation, ou une simulation d'un autre état / d'un autre choix
    expect(await ueb(["schritt:fahrzeug#3"], l.stand, { erg: null })).toMatch(/^55000 Erst durchspielen/);
    expect(await ueb(["schritt:fahrzeug#3"], l.stand, { erg: { art: "frist", stand: l.stand, anzahl: 1 } })).toMatch(/^55000 /);
    expect(await ueb(["schritt:fahrzeug#3"], l.stand, { erg: ERG("0".repeat(32), 1) })).toMatch(/^55000 /);
    expect(await ueb(["schritt:fahrzeug#3"], l.stand, { erg: ERG(l.stand, 2) })).toMatch(/^55000 /);
    expect(await ueb(["schritt:fahrzeug#3"], l.stand, { erg: { ...ERG(l.stand, 1), lang: "x".repeat(4000) } })).toMatch(/^55000 /);
    // état périmé
    expect(await ueb(["schritt:fahrzeug#3"], "f".repeat(32))).toMatch(/^PT409 /);
    // Lohn et quatre yeux, même au milieu d'un choix valable : tout est refusé
    expect(await ueb(["schritt:fahrzeug#3", "vertretung:personal_lohn"], l.stand)).toMatch(/^22023 Abgelehnt: vertretung:personal_lohn — was zum Lohn geht, bleibt beim Lohn/);
    expect(await ueb(["vertretung:verwaltung"], l.stand)).toMatch(/^22023 .*Lohn/);
    expect(await ueb(["vertretung:einsatzleitung"], l.stand)).toMatch(/^22023 .*Vier-Augen/);
    expect(await ueb(["vertretung:qm"], l.stand)).toMatch(/^22023 Nicht anwendbar: vertretung:qm \(kein_traeger\)/);
    // forme
    expect(await ueb(["schritt:fahrzeug#3"], l.stand, { grund: "x" })).toMatch(/^22023 Grund/);
    expect(await ueb(["schritt:fahrzeug#3", "schritt:fahrzeug#3"], l.stand)).toMatch(/^22023 Auswahl/);
    expect(await ueb([], l.stand)).toMatch(/^22023 Auswahl/);
    expect(await zurueck(1)).toMatch(/^22023 Version unbekannt/);
    expect(await roh()).toBe(vor);
  });

  it("⑥ le juge Lohn est vivant : classe « paie » posée ou fonction devenue Lohn → gesperrt, 22023, rien n'est écrit", async () => {
    // (a) la Leitung a classé l'étape « paie » entre-temps
    await q("update public.netz_schutz_klassen set kategorie = 'paie' where art = 'schritt' and element = 'fahrzeug#3'");
    let vor = await roh();
    let l = await lesen();
    expect(zustaende(l, "schritte")["schritt:fahrzeug#3"]).toBe("gesperrt/lohn");
    expect(await ueb(["schritt:fahrzeug#2", "schritt:fahrzeug#3"], l.stand)).toMatch(/^22023 Abgelehnt: schritt:fahrzeug#3 — was zum Lohn geht, bleibt beim Lohn/);
    expect(await roh()).toBe(vor);
    await q("update public.netz_schutz_klassen set kategorie = 'plan' where art = 'schritt' and element = 'fahrzeug#3'");
    // (b) la fonction d'arrivée devient une fonction Lohn (son nom le dit)
    await q("update public.tagesbericht_funktionen set name = 'Lager & Lohnbüro' where id = 'lager_fuhrpark'");
    vor = await roh();
    l = await lesen();
    const z = zustaende(l, "schritte");
    for (const s of FX.liste.schritte) expect(z[s.id], s.id).toBe([s.von, s.nach].includes("lager_fuhrpark") ? "gesperrt/lohn" : "anwendbar");
    expect(zustaende(l, "aufgaben")["aufgabe:qm#4"]).toBe("gesperrt/lohn");
    expect(zustaende(l, "vertretungen")["vertretung:lager_fuhrpark"]).toBe("gesperrt/lohn");
    expect(await ueb(["schritt:materialbestellung#2"], l.stand)).toMatch(/^22023 .*Lohn/);
    expect(await ueb(["aufgabe:qm#4"], l.stand)).toMatch(/^22023 .*Lohn/);
    expect(await roh()).toBe(vor);
    await q("update public.tagesbericht_funktionen set name = 'Funktion Lager' where id = 'lager_fuhrpark'");
    // (c) la ceinture : une étape Lohn d'un Ablauf écrit doit rester identique (jugée par netz_verteilung_lohn_schritte)
    const ls = (await eins("select public.netz_verteilung_lohn_schritte('abwesenheit_ersatz', (select schritte from public.tagesbericht_ablaeufe where id = 'abwesenheit_ersatz')) s")).s;
    expect(ls.map((s) => s.nr)).toEqual(FX.modelle.abwesenheit_ersatz.filter((s) => s.lohn).map((s) => s.nr));
  });

  let vorEffektiv; let vorLohn; let vorSchritte; let wahl;
  it("⑦ Übernehmen : EL 38 → 27, étapes Lohn à l'octet, Einstufung transportée, Aufgaben, Vertretungen, Abteilungen, trace", async () => {
    vorEffektiv = await effektiv();
    vorLohn = await lohnSchritte();
    expect(vorLohn.n).toBe(31);
    vorSchritte = Object.fromEntries(await Promise.all(Object.keys(FX.modelle).map(async (id) => [id, J(await schritte(id))])));
    const zeilen = await eins("select (select count(*) from public.tagesbericht_themen)::int t, (select count(*) from public.tagesbericht_zuordnungen)::int z");
    const l = await lesen();
    wahl = anwendbar(l);
    const kVor = Object.fromEntries((await q("select element, version from public.netz_schutz_klassen where art = 'schritt'")).map((x) => [x.element, x.version]));
    const paieVor = (await eins("select count(*)::int n from public.netz_schutz_klassen where kategorie = 'paie'")).n;
    const t0 = Date.now();
    const r = await ueb(wahl, l.stand);
    expect(Date.now() - t0).toBeLessThan(5000);
    expect(r).toEqual({ version: 1, angewendet: 39, eingestuft: 14, neu_einzustufen: 4 });
    // les modèles
    expect(await elAnzahl()).toBe(27);
    for (const s of FX.liste.schritte) {
      const neu = (await schritte(s.ablauf_id)).find((x) => x.nr === s.nr);
      const alt = FX.modelle[s.ablauf_id].find((x) => x.nr === s.nr);
      expect(neu, s.id).toEqual({ nr: s.nr, funktion_id: s.nach, titel: s.titel_neu, frist_werktage: alt.frist_werktage });   // l'ancre tombe
    }
    const beruehrt = new Set(FX.liste.schritte.map((s) => s.ablauf_id));
    for (const id of Object.keys(FX.modelle)) {
      const jetzt = await schritte(id);
      if (!beruehrt.has(id)) { expect(J(jetzt), id).toBe(vorSchritte[id]); continue; }
      const nrs = FX.liste.schritte.filter((s) => s.ablauf_id === id).map((s) => s.nr);
      expect(J(jetzt.filter((x) => !nrs.includes(x.nr))), id).toBe(J(JSON.parse(vorSchritte[id]).filter((x) => !nrs.includes(x.nr))));
    }
    expect(await lohnSchritte()).toEqual(vorLohn);
    expect((await eins("select count(*)::int n from public.tagesbericht_ablaeufe where version = 2")).n).toBe(beruehrt.size);   // UNE écriture par Ablauf
    // l'Einstufung : même catégorie, empreinte du nouveau porteur ; « frei » non confirmée : ligne inchangée → « neu »
    const nach = await lesen();
    for (const s of nach.liste.schritte) {
      const el = `${s.ablauf_id}#${s.nr}`;
      const k = await eins("select kategorie, version, fingerabdruck, md5($2) soll from public.netz_schutz_klassen where art = 'schritt' and element = $1", [el, `${s.nach}|${s.titel_neu}`]);
      const klasse = FX.modelle[s.ablauf_id].find((x) => x.nr === s.nr).klasse;
      expect(s.zustand, s.id).toBe("schon");
      expect(k.kategorie, el).toBe(klasse);
      if (FREI.includes(el)) { expect(k.version, el).toBe(kVor[el]); expect(k.fingerabdruck).not.toBe(k.soll); expect(s.klasse).toBe("neu"); }
      else { expect(k.version, el).toBe(kVor[el] + 1); expect(k.fingerabdruck).toBe(k.soll); expect(s.klasse).toBe(klasse); }
    }
    expect((await eins("select count(*)::int n from public.netz_schutz_klassen where kategorie = 'paie'")).n).toBe(paieVor);
    // Aufgaben : « Entfällt ab » = fin la veille ; les 2 déplacées renaissent chez la cible ; les 5 « à vérifier » intactes
    for (const a of FX.liste.aufgaben) {
      const alt = await eins("select gueltig_bis = public.tagesbericht_heute() - 1 ok, archiviert_am from public.tagesbericht_themen where funktion_id = $1 and titel = $2 and gueltig_ab = '2026-01-01'", [a.funktion_id, a.titel]);
      expect(alt, a.id).toEqual({ ok: true, archiviert_am: null });
      if (a.nach) expect((await eins("select count(*)::int n from public.tagesbericht_themen where funktion_id = $1 and titel = $2 and gueltig_ab = public.tagesbericht_heute() and gueltig_bis is null and archiviert_am is null", [a.nach, a.titel])).n, a.id).toBe(1);
    }
    for (const a of FX.aufgaben_pruefen) expect((await eins("select count(*)::int n from public.tagesbericht_themen where funktion_id = $1 and titel = $2 and gueltig_bis is null", [a.funktion_id, a.titel])).n).toBe(1);
    expect(zustaende(nach, "aufgaben")).toEqual(Object.fromEntries(FX.liste.aufgaben.map((a) => [a.id, "schon"])));
    // Vertretungen : 10 lignes neuves, la personne qui porte « traeger_von » ; jamais une fonction Lohn
    const v = await q(`select z.funktion_id f, z.profil_id p from public.tagesbericht_zuordnungen z where z.art = 'vertretung' and z.archiviert_am is null and z.gueltig_ab = public.tagesbericht_heute()`);
    expect(v).toHaveLength(10);
    for (const x of v) {
      const soll = FX.liste.vertretungen.find((y) => y.funktion_id === x.f);
      expect(x.p, x.f).toBe(KONTEN[TRAEGER[soll.traeger_von][0]].sub);
      expect(["personal_lohn", "verwaltung", "einsatzleitung", "buchhaltung"]).not.toContain(x.f);
    }
    expect((await eins("select count(*)::int n from public.tagesbericht_zuordnungen where funktion_id = 'personal_lohn'")).n).toBe(1);
    // Abteilungen
    expect(await q("select funktion_id f, rolle r from public.tagesbericht_funktion_abteilungen where funktion_id in ('projekt_altlasten_steuer', 'ausschreibung_qm') order by 1"))
      .toEqual([{ f: "ausschreibung_qm", r: "qm" }, { f: "projekt_altlasten_steuer", r: "projektmanager" }]);
    // la trace
    const spur = await eins("select art, auswahl, grund, ergebnis ->> 'art' erg, geaendert_von, jsonb_typeof(vorher) vt, jsonb_typeof(nachher) nt from public.netz_verteilung_versionen where version = 1");
    expect(spur).toMatchObject({ art: "anwenden", grund: GRUND, erg: "verteilung", geaendert_von: KONTEN.chefin.sub, vt: "object", nt: "object" });
    expect([...spur.auswahl].sort()).toEqual([...wahl].sort());
    expect(nach.versionen).toMatchObject([{ version: 1, art: "anwenden", anzahl: 39, grund: GRUND, von_ich: true, gilt: true, zurueck_auf: null }]);
    expect(nach.stand).not.toBe(l.stand);
    // rien n'a été supprimé ; l'ancien « stand » ne passe plus (PT409) ; « schon » ne se rejoue pas
    const z2 = await eins("select (select count(*) from public.tagesbericht_themen)::int t, (select count(*) from public.tagesbericht_zuordnungen)::int z");
    expect(z2).toEqual({ t: zeilen.t + 2, z: zeilen.z + 10 });
    expect(await ueb(wahl, l.stand)).toMatch(/^PT409 /);
    expect(await ueb(["schritt:fahrzeug#3"], nach.stand)).toMatch(/^22023 Nicht anwendbar: schritt:fahrzeug#3 \(schon\)/);
  });

  it("⑧ Zurücksetzen : l'état d'avant à l'octet (ancre comprise), 0 ligne supprimée, une seule fois", async () => {
    const zeilen = await eins("select (select count(*) from public.tagesbericht_themen)::int t, (select count(*) from public.tagesbericht_zuordnungen)::int z, (select count(*) from public.netz_schutz_klassen)::int k");
    expect(await zurueck(1, "chefin", "x")).toMatch(/^22023 Grund/);
    expect(await zurueck(1)).toEqual({ version: 2, zurueck_auf: 1, zurueckgesetzt: 39 });
    expect(await effektiv()).toBe(vorEffektiv);
    for (const id of Object.keys(FX.modelle)) expect(J(await schritte(id)), id).toBe(vorSchritte[id]);
    expect((await schritte("fahrzeug")).find((s) => s.nr === 3).aufgabe_id).toBe(ANKER);
    expect(await lohnSchritte()).toEqual(vorLohn);
    expect(await elAnzahl()).toBe(38);
    expect(await eins("select (select count(*) from public.tagesbericht_themen)::int t, (select count(*) from public.tagesbericht_zuordnungen)::int z, (select count(*) from public.netz_schutz_klassen)::int k")).toEqual(zeilen);
    expect((await eins("select count(*)::int n from public.tagesbericht_themen where archiviert_am is not null")).n).toBe(2);
    expect((await eins("select count(*)::int n from public.tagesbericht_zuordnungen where archiviert_am is not null and art = 'vertretung'")).n).toBe(10);
    const l = await lesen();
    expect(anwendbar(l).sort()).toEqual([...wahl].sort());
    expect(l.versionen).toMatchObject([{ version: 2, art: "zurueck", zurueck_auf: 1, gilt: false }, { version: 1, art: "anwenden", gilt: false }]);
    expect(await zurueck(1)).toMatch(/^22023 Diese Version ist schon zurückgesetzt/);
    expect(await zurueck(2)).toMatch(/^22023 Version unbekannt/);   // une version « zurueck » ne se rend pas : on réapplique
  });

  it("⑨ « frei » : transportée seulement avec la confirmation de la Leitung ; rendue par Zurücksetzen", async () => {
    const vor = await effektiv();
    const l = await lesen();
    const r = await ueb(["schritt:mietmaterial#1", "schritt:mietmaterial#3"], l.stand, { frei: true });
    expect(r).toMatchObject({ version: 3, angewendet: 2, eingestuft: 2, neu_einzustufen: 0 });
    const k = await eins("select kategorie, fingerabdruck = md5('sicherung|' || $1) ok from public.netz_schutz_klassen where art = 'schritt' and element = 'mietmaterial#1'",
      [FX.liste.schritte.find((s) => s.id === "schritt:mietmaterial#1").titel_neu]);
    expect(k).toEqual({ kategorie: "frei", ok: true });
    expect((await lesen()).liste.schritte.find((s) => s.id === "schritt:mietmaterial#1")).toMatchObject({ zustand: "schon", klasse: "frei" });
    expect(await zurueck(3)).toMatchObject({ version: 4, zurueck_auf: 3 });
    expect(await effektiv()).toBe(vor);
  });

  it("⑩ Zurücksetzen après un changement tiers : PT409, rien n'est écrit ; l'inverse refuse tant qu'une version vaut", async () => {
    const l = await lesen();
    expect(await ueb(["schritt:unterkunft#6", "abteilung:ausschreibung_qm"], l.stand)).toMatchObject({ version: 5, angewendet: 2 });
    await q(`update public.tagesbericht_ablaeufe set version = version + 1, schritte = jsonb_set(schritte, '{0,titel}', '"Von Hand geändert"') where id = 'unterkunft'`);
    const vor = await roh();
    expect(await zurueck(5)).toMatch(/^PT409 Inzwischen geändert/);
    expect(await roh()).toBe(vor);
    await ohne(CLE);
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000", message: expect.stringContaining("gilt noch") });
    await schalter({ [CLE]: "an" });
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000", message: expect.stringContaining("est an") });
    // la Leitung remet l'étape, puis rend la version
    await q(`update public.tagesbericht_ablaeufe set version = version + 1, schritte = jsonb_set(schritte, '{0,titel}', to_jsonb($1::text)) where id = 'unterkunft'`, [FX.modelle.unterkunft[0].titel]);
    expect(await zurueck(5)).toMatchObject({ version: 6, zurueck_auf: 5 });
    expect((await eins("select rolle from public.tagesbericht_funktion_abteilungen where funktion_id = 'ausschreibung_qm'")).rolle).toBeNull();
  });

  it("⑪ corps, droits, table, inverse, re-aller ; 0 DELETE / DROP ; aucune fonction existante redéfinie", async () => {
    const sql = MIG.replace(/^\s*--.*$/gm, "");
    expect(sql).not.toMatch(/\bdelete\s+from\b|\bdrop\s|\btruncate\b|\bcreate\s+(or\s+replace\s+)?trigger\b/i);
    const namen = [...sql.matchAll(/create or replace function public\.([a-z_0-9]+)\(/g)].map((m) => m[1]);
    expect(namen).toHaveLength(10);
    for (const n of namen) expect(n).toMatch(/^netz_verteilung_/);
    expect(MIG).toContain("'netz:verteilung_1204'");
    const fns = await q(`select p.proname n, p.prosecdef d, coalesce(p.proconfig::text, '') c, has_function_privilege('authenticated', p.oid, 'execute') a,
      has_function_privilege('anon', p.oid, 'execute') an from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'netz\\_verteilung\\_%' order by 1`);
    // N1 (13.12) : 20261213696000 a posé netz_verteilung_konten (la règle unique du moteur, pas T16) sous ce préfixe ; elle reste (aucun DROP),
    // service_role seul, SECURITY DEFINER, search_path vide : la boucle ci-dessous la juge comme les autres ; seule la liste des noms de T16 l'écarte.
    expect(fns.map((f) => f.n).filter((n) => n !== "netz_verteilung_konten")).toEqual([...namen].sort());
    for (const f of fns) {
      expect(f.d, f.n).toBe(true);
      expect(f.c, f.n).toMatch(/search_path=(""|\\"\\")/);
      expect(f.an, f.n).toBe(false);
      expect(f.a, f.n).toBe(["netz_verteilung_lesen", "netz_verteilung_uebernehmen", "netz_verteilung_zurueck"].includes(f.n));
    }
    const t = await eins(`select c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.tablename = 'netz_verteilung_versionen') pol,
      has_table_privilege('authenticated', 'public.netz_verteilung_versionen', 'select') s, has_table_privilege('service_role', 'public.netz_verteilung_versionen', 'update') u,
      has_table_privilege('service_role', 'public.netz_verteilung_versionen', 'delete') d from pg_class c where c.oid = 'public.netz_verteilung_versionen'::regclass`);
    expect(t).toEqual({ rls: true, pol: 0, s: false, u: false, d: false });
    expect((await eins("select klasse from public.tabellen_klassen where tabelle = 'netz_verteilung_versionen'")).klasse).toBe("system");
    expect(await als("chefin", "select count(*)::int r from public.netz_verteilung_versionen")).toMatch(/^42501 /);
    // lecture : rapide
    const t0 = Date.now();
    expect((await lesen()).an).toBe(true);
    expect(Date.now() - t0).toBeLessThan(1000);
    // l'inverse : clé éteinte et plus aucune version qui vaut → les fonctions tombent, la table et son historique restent ; re-aller
    await ohne(CLE);
    await db.exec(INV);
    expect((await eins("select count(*)::int n from pg_proc where proname like 'netz\\_verteilung\\_%' and proname <> 'netz_verteilung_konten'")).n).toBe(0);   // N1 (13.12) : netz_verteilung_konten est de 696000 (pas de T16) : l'inverse de T16 ne la pose ni ne l'ôte
    expect((await eins("select count(*)::int n from public.netz_verteilung_versionen")).n).toBe(6);
    await db.exec(MIG);
    await schalter({ [CLE]: "an" });
    expect((await lesen()).versionen).toHaveLength(6);
    expect(INV.replace(/^\s*--.*$/gm, "")).not.toMatch(/\bdelete\s+from\b|\bdrop\s+table\b|\btruncate\b/i);
  });

  it("⑫ moteur éteint : l'étape change de porteur sans Einstufung (reste « neu », ≤ 1) ; Zurücksetzen attend la porte de l'Einstufung (55000)", async () => {
    const vor = await effektiv();
    await schalter({ "netz:motor_1201": "aus" });
    const l = await lesen();
    const r = await ueb(["schritt:unterkunft#6"], l.stand);
    expect(r).toMatchObject({ angewendet: 1, eingestuft: 0, neu_einzustufen: 1 });
    expect((await lesen()).liste.schritte.find((s) => s.id === "schritt:unterkunft#6")).toMatchObject({ zustand: "schon", klasse: "neu" });
    // rien à rendre côté classes : Zurücksetzen passe même moteur éteint
    expect(await zurueck(r.version)).toMatchObject({ zurueck_auf: r.version });
    expect(await effektiv()).toBe(vor);
    // une version dont l'Einstufung a voyagé : Zurücksetzen exige la porte (55000), rien n'est écrit
    await schalter({ "netz:motor_1201": "an" });
    const l2 = await lesen();
    const r2 = await ueb(["schritt:unterkunft#6"], l2.stand);
    expect(r2).toMatchObject({ eingestuft: 1, neu_einzustufen: 0 });
    await schalter({ "netz:motor_1201": "aus" });
    const roh0 = await roh();
    expect(await zurueck(r2.version)).toMatch(/^55000 Zurücksetzen braucht die Einstufung/);
    expect(await roh()).toBe(roh0);
    await schalter({ "netz:motor_1201": "an" });
    expect(await zurueck(r2.version)).toMatchObject({ zurueck_auf: r2.version });
    expect(await effektiv()).toBe(vor);
  });
});
