// ============================================================
//  « MEIN DIGITALER ZWILLING » (20261205112300, clé zwilling:mein_zwilling_1205) — BANC DES DROITS contre la vraie base
//  (monde de la matrice RLS : toutes les migrations, droits de PRODUCTION ; chaque appel dans la session REST du compte).
//   ① le garde commun du module d'abord : Mitarbeiter 42501, clé ou pas (Audit H) ; anon : 42501 (aucun EXECUTE) ;
//      inactif, connecté sans profil : 42501 ; module éteint : 42501 ; puis clé absente / « aus » / autre valeur : 55000
//      pour tout compte Büro ou Leitung ;
//   ② chaque rôle ne voit QUE sa part, filtrée au serveur :
//      - Fuhrpark (titulaire fp, lp) : son étape ouverte, PAS l'étape classée geld, PAS l'Ablauf de paie, PAS l'étape de la
//        Verwaltung ; son Auftrag ; ses signaux sans celui de Lohn ni celui classé geld ; son remplaçant affecté (pas « heute ») ;
//      - Verwaltung (titulaire vw, absente aujourd'hui) : son étape et son Auftrag ; son remplaçant (« heute ») ;
//      - Material (remplaçant de vw que D1 désigne AUJOURD'HUI) : l'étape et l'Auftrag de vw ; « ich vertrete vw heute » ;
//        du titulaire, le nom affiché seul (M3 11:40Z), jamais son uuid ;
//      - QM (remplaçant affecté à fp, qui NE porte PAS aujourd'hui) : rien de fp ;
//   ③ un compte Büro ou Leitung sans fonction (Geschäftsführung, Statistiker, Master) : l'état vide propre, aucune erreur ;
//   ④ jamais d'uuid, jamais de Tagesbericht, de réglage, de paie ; dossiers interrompus et étapes faites/annulées absents ;
//   ⑤ la fonction : STABLE, definer, search_path vide ; un seul objet neuf ; rien n'est écrit ; anon sans EXECUTE ;
//   ⑥ l'inverse : 55000 sous la clé, puis il retire la fonction ;
//   ⑦ aucune table de paie lue : analyse statique du corps, puis appel avec toutes les tables de paie retirées (renommées
//      dans une transaction annulée) — même réponse, aucune erreur (M3 11:40Z).
//  ROUGE : MZ_ROT=1 construit le monde SANS la migration (preuve du rouge, sans toucher l'arbre).
//  DONNÉES INVENTÉES (fonctions, Abläufe, dossiers, tâches, noms).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = "20261205112300_tagesbericht_mein_zwilling.sql";
const INV = fs.readFileSync(path.join(process.cwd(), "supabase", "rollback", "20261205112300_tagesbericht_mein_zwilling_inverse.sql"), "utf8");
const ROT = process.env.MZ_ROT === "1";
const Z = "zwilling:mein_zwilling_1205";
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const J = (x) => JSON.stringify(x);

let db; let H;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    if (k === "anon") {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ role: "anon" })]);
      await db.exec("set local role anon");
    } else {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const lesen = (k) => als(k, "select public.tagesbericht_mein_zwilling_lesen() r");
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const tag = (n) => { const d = new Date(`${H}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const zeit = (n) => `${tag(n)}T09:00:00.000Z`;

const s = (nr, funktion_id, titel) => ({ nr, funktion_id, titel, frist_werktage: 2 });
const dossier = (modell, anlass, schritte, extra = {}) => ({ id: `funktion_folge:${modell}:${anlass}`, kette: "funktion_folge",
  kontext: { folge: { modell: { id: modell, version: 1, name: `Ablauf ${modell}` }, schritte }, anlass: "Anlass" },
  schritte: [], abgebrochen: null, eroeffnetAm: zeit(-3), ...extra });
const aufgabe = (dossierId, nr, status, extra = {}) => ({ id: `kette:${dossierId}:folge_${nr}`, besitzerId: "profil-x", besitzerName: "Otto Beispiel",
  status, titel: "Aufgabe", refTabelle: "ketten", refId: dossierId, deadline: tag(2), ...extra });
const FP_CHECK = [s(1, "fp", "Fahrzeug prüfen"), s(2, "fp", "Kosten freigeben"), s(3, "vw", "Akte schließen")];
const AKTE = [s(1, "vw", "Akte anlegen"), s(2, "fp", "Fahrzeug zuordnen")];
const LOHN = [s(1, "lp", "Lohn prüfen")];
const schrittKeys = (r) => (r.schritte || []).map((x) => `${x.ablauf_id}#${x.nr}`).sort();

beforeAll(async () => {
  db = await weltAufbauen(ROT ? { ohne: [MIG] } : {});
  // décor : « aujourd'hui » figé à un MERCREDI (la règle D1 ne fait porter un remplaçant qu'un jour ouvré) — le banc
  // donne le même résultat quel que soit le jour où il tourne ; aucune autre fonction n'est touchée
  await db.exec("create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = '' as $$ select date '2026-12-09' $$");
  H = (await eins("select to_char(public.tagesbericht_heute(), 'YYYY-MM-DD') h")).h;
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values
    ('fp', 'Fuhrpark', 1), ('vw', 'Verwaltung', 2), ('lp', 'Lohnprüfung', 3)`);
  const zu = (k, f, art, rang = null) => q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang)
    values (gen_random_uuid(), $1, $2, $3, '2026-01-01', $4)`, [KONTEN[k].sub, f, art, rang]);
  await zu("fuhrpark", "fp", "haupt"); await zu("fuhrpark", "lp", "haupt");
  await zu("verwaltung", "vw", "haupt");
  await zu("material", "vw", "vertretung", 1);
  await zu("qm", "fp", "vertretung", 1);
  await q("update public.profiles set name = $2 where id = $1", [KONTEN.material.sub, "Mia Material"]);
  await q("update public.profiles set name = $2 where id = $1", [KONTEN.qm.sub, "Quentin Qualität"]);
  await q("update public.profiles set name = $2 where id = $1", [KONTEN.verwaltung.sub, "Vera Verwaltung"]);
  // la Verwaltung est absente AUJOURD'HUI : D1 désigne son remplaçant (Material)
  await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, $2, $2, 'leitung')", [KONTEN.verwaltung.sub, H]);
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('fuhrpark_check', 'Fuhrpark-Check', 1, $1::jsonb), ('akte', 'Akte', 1, $2::jsonb), ('lohnlauf', 'Lohnlauf', 1, $3::jsonb)`,
  [J(FP_CHECK), J(AKTE), J(LOHN)]);
  // classes : l'Ablauf de paie, et l'étape 2 du Fuhrpark-Check (argent)
  await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values
    ('ablauf', 'lohnlauf', 'paie', 'Lohn bleibt Stufe 1', md5('lohnlauf')),
    ('schritt', 'fuhrpark_check#2', 'geld', 'Kostenfreigabe', md5('fuhrpark_check#2')),
    ('signal', 'fp_kosten_signal', 'geld', 'Kosten', null)
    on conflict (art, element) do update set kategorie = excluded.kategorie`);
  const D1 = dossier("fuhrpark_check", "a1", FP_CHECK);
  const D2 = dossier("fuhrpark_check", "a2", FP_CHECK);
  const D3 = dossier("akte", "b1", AKTE);
  const D4 = dossier("lohnlauf", "c1", LOHN);
  const D5 = dossier("akte", "b2", AKTE, { abgebrochen: { grund: "doppelt", am: zeit(-1) } });
  const D6 = dossier("akte", "b3", AKTE);
  const todos = [
    aufgabe(D1.id, 1, "offen"),                     // fp, étape 1 : visible pour le Fuhrpark
    aufgabe(D2.id, 1, "erledigt"), aufgabe(D2.id, 2, "in_arbeit"),   // fp, étape 2 = geld : jamais rendue
    aufgabe(D3.id, 1, "offen"),                     // vw : Verwaltung (titulaire) et Material (remplaçant du jour)
    aufgabe(D4.id, 1, "offen"),                     // lp, Ablauf de paie : jamais rendu
    aufgabe(D5.id, 1, "offen"),                     // dossier interrompu : jamais rendu
    aufgabe(D6.id, 1, "erledigt"), aufgabe(D6.id, 2, "storniert"),   // fait / annulé : jamais rendu
    { id: "tba-aaaaaaaa-0001", titel: "Reifen bestellen", status: "offen" },
    { id: "tba-bbbbbbbb-0001", titel: "Akte nachreichen", status: "offen" },
  ];
  await q(`insert into public.app_state (key, value, version) values ('state:ketten', $1, 1), ('state:koordination', $2, 1)
    on conflict (key) do update set value = excluded.value`, [J([D1, D2, D3, D4, D5, D6]), J({ todos })]);
  // rot-i 11.12 : les Aufträge naissent le jour FIGÉ (H, 08:00 Berlin), pas à now() — tagesbericht_auftrag_sicht ne garde
  // que erstellt_am (Berlin) <= tagesbericht_heute() : avec now(), le banc tombait dès le 10.12 (bombe à retardement du
  // décor du 05.12, rien de changé au serveur). La règle de quittung (now() >= erstellt_am + N h) ne joue pour aucun
  // compte lu ici : fp/vw titulaires (haupt), Material remplaçant DU JOUR (zu_vertreten), QM sans fonction ce jour.
  await q(`insert into public.tagesbericht_auftraege (id, funktion_id, rolle, frist, erstellt_am) values
    ('tba-aaaaaaaa-0001', 'fp', 'fuhrpark', (($1::date + 2) + time '08:00') at time zone 'Europe/Berlin', ($1::date + time '08:00') at time zone 'Europe/Berlin'),
    ('tba-bbbbbbbb-0001', 'vw', 'verwaltung', (($1::date + 2) + time '08:00') at time zone 'Europe/Berlin', ($1::date + time '08:00') at time zone 'Europe/Berlin')`, [H]);
  await q(`insert into public.tagesbericht_signale (typ, funktion_id, aktiv) values
    ('fp_tuev_faellig', 'fp', true), ('fp_lohn_abweichung', 'fp', true), ('fp_kosten_signal', 'fp', true),
    ('fp_alt', 'fp', false), ('vw_akte_offen', 'vw', true)`);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:auftrag": "an", "tagesbericht:vertretung": "an" });
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("Mein digitaler Zwilling · droits", () => {
  it("① Mitarbeiter 42501 clé ou pas ; clé absente, « aus », autre valeur : 55000 pour tout compte Büro ; anon 42501 ; inactif et sans profil 42501 ; module éteint 42501", async () => {
    for (const k of ["fuhrpark", "verwaltung", "material", "chefin"]) {
      expect(await lesen(k), k).toMatch(/^55000 Mein digitaler Zwilling ist ausgeschaltet/);
    }
    expect(await lesen("ma")).toMatch(/^42501 Keine Berechtigung/);   // Audit H : le garde du module passe avant la clé
    for (const w of ["aus", "AN", "ein", ""]) {
      await schalter({ [Z]: w });
      expect(await lesen("fuhrpark"), w).toMatch(/^55000 /);
    }
    await schalter({ [Z]: "an" });
    expect(await lesen("ma")).toMatch(/^42501 Keine Berechtigung/);
    expect(await lesen("ma2")).toMatch(/^42501 Keine Berechtigung/);
    expect(await lesen("anon")).toMatch(/^42501 permission denied/);
    expect(await lesen("inaktiv")).toMatch(/^42501 Keine Berechtigung/);
    expect(await lesen("ohne")).toMatch(/^42501 Keine Berechtigung/);
    await schalter({ "tagesbericht:modul": "aus" });
    expect(await lesen("fuhrpark")).toMatch(/^42501 Tagesbericht ist ausgeschaltet/);
    await schalter({ "tagesbericht:modul": "an" });
  });

  it("② Fuhrpark : sa part seulement — ni l'étape geld, ni l'Ablauf de paie, ni l'étape de la Verwaltung", async () => {
    await schalter({ [Z]: "an" });
    const r = await lesen("fuhrpark");
    expect(typeof r, String(r)).toBe("object");
    expect(r.heute).toBe(H);
    expect(r.funktionen.map((f) => f.funktion_id).sort()).toEqual(["fp", "lp"]);
    expect(schrittKeys(r)).toEqual(["fuhrpark_check#1"]);
    const st = r.schritte[0];
    expect(st).toMatchObject({ kette_id: "funktion_folge:fuhrpark_check:a1", aufgabe_id: "kette:funktion_folge:fuhrpark_check:a1:folge_1",
      name: "Ablauf fuhrpark_check", nr: 1, anzahl: 3, titel: "Fahrzeug prüfen", funktion_id: "fp", funktion: "Fuhrpark", frist: tag(2),
      naechster: { nr: 2, funktion_id: "fp", name: "Fuhrpark" } });
    expect(r.schritte_gelesen).toBe(true);
    expect(r.auftraege.map((a) => a.id)).toEqual(["tba-aaaaaaaa-0001"]);
    expect(r.auftraege[0]).toMatchObject({ titel: "Reifen bestellen", funktion: "Fuhrpark", als: "haupt" });
    expect(r.signale.map((x) => x.typ)).toEqual(["fp_tuev_faellig"]);
    expect(r.vertretung.ich_vertrete).toEqual([]);
    expect(r.vertretung.mich_vertreten).toEqual([{ funktion_id: "fp", funktion: "Fuhrpark", rang: 1, name: "Quentin Qualität", heute: false }]);
  });

  it("② Verwaltung (absente aujourd'hui, titulaire) : son étape et son Auftrag ; son remplaçant du jour", async () => {
    const r = await lesen("verwaltung");
    expect(r.funktionen).toEqual([{ funktion_id: "vw", name: "Verwaltung", als: "haupt" }]);
    expect(schrittKeys(r)).toEqual(["akte#1"]);
    expect(r.schritte[0].naechster).toEqual({ nr: 2, funktion_id: "fp", name: "Fuhrpark" });
    expect(r.auftraege.map((a) => a.id)).toEqual(["tba-bbbbbbbb-0001"]);
    expect(r.signale.map((x) => x.typ)).toEqual(["vw_akte_offen"]);
    expect(r.vertretung.mich_vertreten).toEqual([{ funktion_id: "vw", funktion: "Verwaltung", rang: 1, name: "Mia Material", heute: true }]);
  });

  it("② Material (remplaçant que D1 désigne aujourd'hui) : l'étape et l'Auftrag de vw, « ich vertrete » avec le seul nom affiché du titulaire", async () => {
    const r = await lesen("material");
    expect(r.funktionen).toEqual([{ funktion_id: "vw", name: "Verwaltung", als: "vertretung" }]);
    expect(schrittKeys(r)).toEqual(["akte#1"]);
    expect(r.auftraege.map((a) => a.id)).toEqual(["tba-bbbbbbbb-0001"]);
    expect(r.auftraege[0].als).toBe("vertretung");
    expect(r.vertretung.ich_vertrete).toEqual([{ funktion_id: "vw", funktion: "Verwaltung", datum: H, rang: 1, titular: "Vera Verwaltung" }]);   // M3 11:40Z : le nom affiché, rien d'autre
    expect(r.vertretung.mich_vertreten).toEqual([]);
    expect(J(r)).not.toContain(KONTEN.verwaltung.sub);
  });

  it("② QM (remplaçant affecté à fp, qui ne porte pas aujourd'hui) : rien de fp", async () => {
    const r = await lesen("qm");
    expect(r.funktionen).toEqual([]);
    expect(r.schritte).toEqual([]);
    expect(r.auftraege).toEqual([]);
    expect(r.signale).toEqual([]);
    expect(r.vertretung).toEqual({ ich_vertrete: [], mich_vertreten: [] });
  });

  it("③ sans fonction (Geschäftsführung, Statistiker, Master) : l'état vide propre", async () => {
    for (const k of ["chefin", "statistiker", "master"]) {
      const r = await lesen(k);
      expect(r, k).toEqual({ heute: H, funktionen: [], schritte: [], schritte_gelesen: true, auftraege: [], signale: [],
        vertretung: { ich_vertrete: [], mich_vertreten: [] } });
    }
  });

  it("④ jamais d'uuid, de Tagesbericht, de réglage, de paie ; aucune étape de dossier interrompu, faite ou annulée", async () => {
    for (const k of ["fuhrpark", "verwaltung", "material", "qm", "chefin"]) {
      const r = await lesen(k);
      const t = J(r);
      expect(t, k).not.toMatch(UUID);
      expect(t, k).not.toMatch(/lohnlauf|Lohn prüfen|Kosten freigeben|fp_lohn|fp_kosten|:b2|:b3|:c1|:a2/);
      expect(Object.keys(r).sort()).toEqual(["auftraege", "funktionen", "heute", "schritte", "schritte_gelesen", "signale", "vertretung"]);
    }
  });

  it("⑤ la fonction : STABLE, definer, search_path vide ; anon sans EXECUTE ; un seul objet neuf ; rien n'est écrit", async () => {
    const f = await eins(`select p.provolatile v, p.prosecdef d, p.proconfig c,
      has_function_privilege('anon', p.oid, 'execute') a, has_function_privilege('authenticated', p.oid, 'execute') au
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'tagesbericht_mein_zwilling_lesen'`);
    expect(f).toMatchObject({ v: "s", d: true, a: false, au: true });
    expect(f.c).toEqual(["search_path=\"\""]);
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    expect((sql.match(/create or replace function/gi) || []).length).toBe(1);
    expect(sql).not.toMatch(/\b(insert|update|delete|truncate|drop|alter)\b\s/i);
    const vor = await eins("select md5(string_agg(key || value::text, '|' order by key)) m from public.app_state");
    await lesen("fuhrpark"); await lesen("material");
    expect((await eins("select md5(string_agg(key || value::text, '|' order by key)) m from public.app_state")).m).toBe(vor.m);
  });

  it("⑦ aucune table de paie n'est lue : ni dans le corps (analyse statique), ni à l'exécution (tables de paie retirées le temps de l'appel)", async () => {
    const PAIE = /(lohn|gehalt|urlaub|abwesenheit|zeitbefund|stundenzettel|abrechnung|zeitkonto|zuschlag|payroll)/i;
    const tabellen = (await q(`select c.relname n from pg_class c join pg_namespace s on s.oid = c.relnamespace
      where s.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm') order by 1`)).map((x) => x.n).filter((n) => PAIE.test(n) && !/^tagesbericht_/.test(n));
    expect(tabellen.length).toBeGreaterThan(5);   // le monde porte bien des tables de paie
    const koerper = (await eins("select prosrc from pg_proc where proname = 'tagesbericht_mein_zwilling_lesen'")).prosrc;
    for (const t of tabellen) expect(koerper, t).not.toMatch(new RegExp(`\\b${t}\\b`));
    expect(koerper).not.toMatch(/\b(public\.)?(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)[a-z_]*\b/i);
    const hier = { fuhrpark: await lesen("fuhrpark"), material: await lesen("material"), verwaltung: await lesen("verwaltung") };
    for (const k of Object.keys(hier)) {
      await db.exec("begin");
      try {
        for (const t of tabellen) await db.exec(`alter table if exists public."${t}" rename to "${t}__paie_weg"`);
        await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
        await db.exec("set local role authenticated");
        const r = (await q("select public.tagesbericht_mein_zwilling_lesen() r"))[0].r;
        expect(r, k).toEqual(hier[k]);
      } finally { await db.exec("rollback"); }
    }
  });

  it("⑥ l'inverse : 55000 tant que la clé est « an », puis retire la seule fonction", async () => {
    await schalter({ [Z]: "an" });
    let e = null; try { await db.exec(INV); } catch (x) { e = x; }
    expect(e && e.code).toBe("55000");
    expect((await eins("select to_regprocedure('public.tagesbericht_mein_zwilling_lesen()') is not null r")).r).toBe(true);
    await schalter({ [Z]: "aus" });
    await db.exec(INV);
    expect((await eins("select to_regprocedure('public.tagesbericht_mein_zwilling_lesen()') is not null r")).r).toBe(false);
    await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8")));   // rejouable
    expect((await eins("select to_regprocedure('public.tagesbericht_mein_zwilling_lesen()') is not null r")).r).toBe(true);
  });
});
