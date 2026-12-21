// ============================================================
//  K2 (05.12.2026) — « MEIN DIGITALER ZWILLING » DANS L'APP MITARBEITER : BANC DES DROITS contre la vraie base (monde de la
//  matrice RLS : toutes les migrations de la prod 4673c252db, droits de PRODUCTION ; chaque appel dans la session REST du
//  compte). Ce lot n'ajoute AUCUNE migration ni AUCUN droit : il prouve ce sur quoi repose la carte honnête de l'app MA.
//   ⓪ la Leitung ne peut PAS affecter une fonction à un Mitarbeiter (tagesbericht_stamm_schreiben : « Zuordnung: nur ein
//      Büro-Konto », 22023) — un Mitarbeiter n'a donc jamais de fonction ;
//   ① un Mitarbeiter est refusé par tagesbericht_mein_zwilling_lesen (42501, garde du module d'abord, Audit H), clé ou pas :
//      la carte de l'app MA ne l'appelle donc jamais et dit « keine Funktion » ;
//   ② chaque rôle Büro ne voit que SA part (titulaire, remplaçant du jour, remplaçant qui ne porte pas aujourd'hui) ; jamais
//      l'étape classée geld, l'Ablauf de paie, le signal de Lohn ; jamais l'uuid du titulaire remplacé ;
//   ③ un rôle Büro sans fonction (GF, Statistiker) : l'état vide propre ;
//   ④ « Übernehmen » : refusé à un Mitarbeiter (42501, « gehört zu einem Büro-Konto ») ;
//   ⑤ aucune migration neuve dans ce lot.
//  DONNÉES INVENTÉES (fonctions, Abläufe, dossiers, tâches, noms).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const Z = "zwilling:mein_zwilling_1205";
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const J = (x) => JSON.stringify(x);

let db; let H;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const lesen = (k) => als(k, "select public.tagesbericht_mein_zwilling_lesen() r");
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const tag = (n) => { const d = new Date(`${H}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const s = (nr, funktion_id, titel) => ({ nr, funktion_id, titel, frist_werktage: 2 });
const dossier = (modell, anlass, schritte) => ({ id: `funktion_folge:${modell}:${anlass}`, kette: "funktion_folge",
  kontext: { folge: { modell: { id: modell, version: 1, name: `Ablauf ${modell}` }, schritte }, anlass: "Anlass" },
  schritte: [], abgebrochen: null, eroeffnetAm: `${tag(-3)}T09:00:00.000Z` });
const aufgabe = (dossierId, nr, status) => ({ id: `kette:${dossierId}:folge_${nr}`, besitzerId: "profil-x", besitzerName: "Testa Beispiel",
  status, titel: "Aufgabe", refTabelle: "ketten", refId: dossierId, deadline: tag(2) });
const LAGER = [s(1, "lager", "Warnleuchten zählen"), s(2, "lager", "Ersatz bezahlen"), s(3, "fp", "Fahrzeug beladen")];
const FAHRT = [s(1, "fp", "Fahrtenbuch prüfen"), s(2, "lager", "Material zurück")];
const LOHN = [s(1, "lp", "Stunden abgleichen")];
const keys = (r) => (r.schritte || []).map((x) => `${x.ablauf_id}#${x.nr}`).sort();

beforeAll(async () => {
  db = await weltAufbauen({});
  // « aujourd'hui » figé à un MERCREDI (règle D1 : un remplaçant ne porte qu'un jour ouvré) — même résultat quel que soit le jour
  await db.exec("create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = '' as $$ select date '2026-12-09' $$");
  H = (await eins("select to_char(public.tagesbericht_heute(), 'YYYY-MM-DD') h")).h;
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values ('lager', 'Lager', 1), ('fp', 'Fuhrpark', 2), ('lp', 'Lohnprüfung', 3)`);
  const zu = (k, f, art, rang = null) => q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang)
    values (gen_random_uuid(), $1, $2, $3, '2026-01-01', $4)`, [KONTEN[k].sub, f, art, rang]);
  await zu("material", "lager", "haupt");
  await zu("kraftstoff", "lager", "vertretung", 1);
  await zu("fuhrpark", "fp", "haupt");
  await zu("qm", "fp", "vertretung", 1);
  await zu("lohn", "lp", "haupt");
  for (const [k, n] of [["material", "Mila Test"], ["kraftstoff", "Karl Test"], ["qm", "Quirin Test"], ["fuhrpark", "Fritz Test"]]) {
    await q("update public.profiles set name = $2 where id = $1", [KONTEN[k].sub, n]);
  }
  // le titulaire du Fuhrpark est absent AUJOURD'HUI : D1 désigne son remplaçant (qm)
  await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, $2, $2, 'leitung')", [KONTEN.fuhrpark.sub, H]);
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('lager_check', 'Lager-Check', 1, $1::jsonb), ('fahrt', 'Fahrt', 1, $2::jsonb), ('stundenlauf', 'Stundenlauf', 1, $3::jsonb)`, [J(LAGER), J(FAHRT), J(LOHN)]);
  await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values
    ('ablauf', 'stundenlauf', 'paie', 'Lohn bleibt Stufe 1', md5('stundenlauf')),
    ('schritt', 'lager_check#2', 'geld', 'Zahlung', md5('lager_check#2')),
    ('signal', 'lager_kasse', 'geld', 'Kasse', null)
    on conflict (art, element) do update set kategorie = excluded.kategorie`);
  const D1 = dossier("lager_check", "a1", LAGER), D2 = dossier("lager_check", "a2", LAGER), D3 = dossier("fahrt", "b1", FAHRT), D4 = dossier("stundenlauf", "c1", LOHN);
  const todos = [
    aufgabe(D1.id, 1, "offen"),                                       // lager #1 : le titulaire (material)
    aufgabe(D2.id, 1, "erledigt"), aufgabe(D2.id, 2, "in_arbeit"),    // lager #2 = geld : jamais rendue
    aufgabe(D3.id, 1, "offen"),                                       // fp #1 : le titulaire absent et le remplaçant du jour (qm)
    aufgabe(D4.id, 1, "offen"),                                       // lp, Ablauf de paie : jamais rendu
    { id: "tba-cccccccc-0001", titel: "Kabeltrommel holen", status: "offen" },
    { id: "tba-dddddddd-0001", titel: "Reifendruck prüfen", status: "offen" },
  ];
  await q(`insert into public.app_state (key, value, version) values ('state:ketten', $1, 1), ('state:koordination', $2, 1)
    on conflict (key) do update set value = excluded.value`, [J([D1, D2, D3, D4]), J({ todos })]);
  // rot-f 10.12 : l'Auftrag naît le jour figé H (08:00 Berlin), pas à `now()`. tagesbericht_auftrag_sicht ne montre
  // qu'un Auftrag créé au plus tard ce jour-là (erstellt_am::date <= heute) : avec `now()` et heute figé au 09.12, le
  // banc rougissait dès le 10.12 (horloge réelle après le jour figé) — la règle G1 n'a pas bougé.
  const am = `${H} 08:00:00 Europe/Berlin`;
  await q(`insert into public.tagesbericht_auftraege (id, funktion_id, rolle, frist, erstellt_am) values
    ('tba-cccccccc-0001', 'lager', 'material', $1::timestamptz + interval '2 days', $1::timestamptz),
    ('tba-dddddddd-0001', 'fp', 'fuhrpark', $1::timestamptz + interval '2 days', $1::timestamptz)`, [am]);
  await q(`insert into public.tagesbericht_signale (typ, funktion_id, aktiv) values
    ('lager_bestand_niedrig', 'lager', true), ('lager_lohn_frage', 'lager', true), ('lager_kasse', 'lager', true),
    ('fp_tuev_faellig', 'fp', true)`);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:auftrag": "an", "tagesbericht:vertretung": "an" });
}, 1_800_000);
afterAll(async () => { await db?.close(); });

const LEER = () => ({ heute: H, funktionen: [], schritte: [], schritte_gelesen: true, auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } });

describe("Mein digitaler Zwilling · app Mitarbeiter · droits", () => {
  it("⓪ la Leitung ne peut pas affecter une fonction à un Mitarbeiter (haupt ni vertretung)", async () => {
    const op = (k, rolle, n) => [{ art: "zuordnung", id: `00000000-0000-4000-8000-00000000f00${n}`, profil_id: KONTEN[k].sub,
      funktion_id: rolle === "haupt" ? "lager" : "fp", rolle, gueltig_ab: "2026-01-01" }];
    for (const [k, rolle, n] of [["ma", "haupt", 1], ["ma2", "vertretung", 2], ["ma", "vertretung", 3]]) {
      expect(await als("chefin", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [J(op(k, rolle, n))]), `${k} ${rolle}`).toMatch(/^22023 .*Zuordnung: nur ein Büro-Konto/);
    }
    expect(await eins("select count(*)::int n from public.tagesbericht_zuordnungen where profil_id in ($1, $2)", [KONTEN.ma.sub, KONTEN.ma2.sub])).toEqual({ n: 0 });
  });

  it("① un Mitarbeiter : 42501, clé absente, « aus » ou « an » — la carte MA ne lit donc jamais", async () => {
    for (const w of [undefined, "aus", "an"]) {
      if (w !== undefined) await schalter({ [Z]: w });
      for (const k of ["ma", "ma2"]) expect(await lesen(k), `${k} ${w}`).toMatch(/^42501 Keine Berechtigung/);
    }
  });

  it("② Büro titulaire (Lager) : sa part — ni l'étape geld, ni le signal de Lohn ni celui classé geld", async () => {
    await schalter({ [Z]: "an" });
    const r = await lesen("material");
    expect(typeof r, String(r)).toBe("object");
    expect(r.funktionen).toEqual([{ funktion_id: "lager", name: "Lager", als: "haupt" }]);
    expect(keys(r)).toEqual(["lager_check#1"]);
    expect(r.auftraege.map((a) => a.id)).toEqual(["tba-cccccccc-0001"]);
    expect(r.signale.map((x) => x.typ)).toEqual(["lager_bestand_niedrig"]);
    expect(r.vertretung.mich_vertreten).toEqual([{ funktion_id: "lager", funktion: "Lager", rang: 1, name: "Karl Test", heute: false }]);
  });

  it("② Büro remplaçant du jour (qm pour fp) : l'étape et l'Auftrag de fp, le seul nom affiché du titulaire ; le remplaçant du Lager qui ne porte pas : rien", async () => {
    const r = await lesen("qm");
    expect(r.funktionen).toEqual([{ funktion_id: "fp", name: "Fuhrpark", als: "vertretung" }]);
    expect(keys(r)).toEqual(["fahrt#1"]);
    expect(r.auftraege.map((a) => [a.id, a.als])).toEqual([["tba-dddddddd-0001", "vertretung"]]);
    expect(r.vertretung.ich_vertrete).toEqual([{ funktion_id: "fp", funktion: "Fuhrpark", datum: H, rang: 1, titular: "Fritz Test" }]);
    expect(J(r)).not.toContain(KONTEN.fuhrpark.sub);
    const k = await lesen("kraftstoff");
    expect(k.funktionen).toEqual([]);
    expect(J(k)).not.toMatch(/Warnleuchten|Kabeltrommel/);
  });

  it("② Lohn : sa fonction, AUCUNE étape de paie ; jamais d'uuid, de paie ni d'argent pour personne", async () => {
    const l = await lesen("lohn");
    expect(l.funktionen.map((x) => x.funktion_id)).toEqual(["lp"]);
    expect(l.schritte).toEqual([]);
    for (const k of ["material", "qm", "fuhrpark", "lohn"]) {
      const t = J(await lesen(k));
      expect(t, k).not.toMatch(UUID);
      expect(t, k).not.toMatch(/Ersatz bezahlen|lager_check#2|lager_lohn|lager_kasse|stundenlauf|Stunden abgleichen/);
    }
  });

  it("③ Büro sans fonction (GF, Statistiker) : l'état vide propre", async () => {
    for (const k of ["chefin", "statistiker"]) expect(await lesen(k), k).toEqual(LEER());
  });

  it("④ « Übernehmen » : refusé à un Mitarbeiter ; rien n'est écrit", async () => {
    for (const [k, id] of [["ma", "tba-cccccccc-0001"], ["ma2", "tba-dddddddd-0001"]]) {
      expect(await als(k, "select public.tagesbericht_auftrag_uebernehmen($1) r", [id]), `${k} ${id}`).toMatch(/^42501 Keine Berechtigung/);
    }
    expect((await lesen("material")).auftraege[0].empfang).toBe(null);
  });

  // Z1 13.12 : le garde porte sur le lot K2 du 05.12 ; 20261213731000 (t7, Mein Zwilling par profil) est une ligne
  // ultérieure, auditée par t6. Fenêtre du lot : version ≤ 20261212235959.
  const k2Fenster = (l) => l.filter((f) => /mein_zwilling/i.test(f) && f.slice(0, 14) <= "20261212235959");
  it("⑤ aucune migration neuve dans ce lot", () => {
    const l = fs.readdirSync(path.join(process.cwd(), "supabase", "migrations"));
    expect(k2Fenster(l)).toEqual(["20261205112300_tagesbericht_mein_zwilling.sql"]);   // celle de R17, seule
  });
  it("⑤ témoin : une migration « mein_zwilling » fictive dans la fenêtre du lot rend le garde rouge", () => {
    const l = fs.readdirSync(path.join(process.cwd(), "supabase", "migrations"));
    expect(k2Fenster([...l, "20261206120000_mein_zwilling_fiktiv.sql"])).not.toEqual(["20261205112300_tagesbericht_mein_zwilling.sql"]);
    expect(k2Fenster([...l, "20261212235959_mein_zwilling_grenze.sql"])).toHaveLength(2);
    expect(k2Fenster([...l, "20261213000000_mein_zwilling_spaeter.sql"])).toEqual(["20261205112300_tagesbericht_mein_zwilling.sql"]);
  });
});
