// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — 20261214120300_autopilot_mein_zwilling, sur l'arbre ENTIER (PGlite).
//  Les deux manques de « Mein digitaler Zwilling » (lecture servie par profil, 20261213731000), sous zwilling:autopilot_1214.
//   ① le fichier : additif, definer + search_path vide, REVOKE ; aucune table de paie lue ; l'inverse n'efface rien
//   ② clé AUS : la réponse d'hier À L'OCTET (inverse joué), pour chaque compte ; aucune clé neuve dans la réponse
//   ③ clé AN : les signaux servis PAR PROFIL (l'Abteilung de la Funktion), jamais paie/geld ; ceux d'hier restent
//   ④ clé AN : les étapes paie/geld servies à mon profil, en TITRE SEUL (ni aufgabe_id, ni Frist, ni Funktion) ;
//      « schritte » n'en contient toujours aucune
//   ⑤ droits : le complément est fermé à anon et authenticated
//  Scénario : celui du banc l144 (données inventées, aucune personne réelle, aucune donnée de paie).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const MIGRATION = "20261214120300_autopilot_mein_zwilling.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const MEISTER = "zwilling:autopilot_1214";
const J = (x) => JSON.stringify(x);

let db; const H = "2026-12-09";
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
const ohneZeit = (r) => (r && typeof r === "object" && r.schlange ? { ...r, schlange: { ...r.schlange, gelesen_am: null } } : r);
const lesen = async (k) => { await als(k, "select public.zwilling_mein_zwilling_spiegeln() r"); return ohneZeit(await als(k, "select public.zwilling_mein_zwilling_profil_lesen() r")); };
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const tag = (n) => { const d = new Date(`${H}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

const s = (nr, funktion_id, titel) => ({ nr, funktion_id, titel, frist_werktage: 2 });
const dossier = (modell, anlass, schritte) => ({ id: `funktion_folge:${modell}:${anlass}`, kette: "funktion_folge",
  kontext: { folge: { modell: { id: modell, version: 1, name: `Ablauf ${modell}` }, schritte }, anlass: "Anlass" },
  schritte: [], abgebrochen: null, eroeffnetAm: `${tag(-3)}T09:00:00.000Z` });
const aufgabe = (dossierId, nr, status) => ({ id: `kette:${dossierId}:folge_${nr}`, besitzerId: "profil-x", besitzerName: "Otto Beispiel",
  status, titel: "Aufgabe", refTabelle: "ketten", refId: dossierId, deadline: tag(2) });
const FP_CHECK = [s(1, "fp", "Fahrzeug prüfen"), s(2, "fp", "Kosten freigeben"), s(3, "vw", "Akte schließen")];
const AKTE = [s(1, "vw", "Akte anlegen"), s(2, "fp", "Fahrzeug zuordnen")];
const LOHN = [s(1, "lp", "Lohn prüfen")];
const D1 = dossier("fuhrpark_check", "a1", FP_CHECK);
const D2 = dossier("fuhrpark_check", "a2", FP_CHECK);
const D3 = dossier("akte", "b1", AKTE);
const D4 = dossier("lohnlauf", "c1", LOHN);
const KONTEN_LESEN = ["fuhrpark", "verwaltung", "material", "qm", "chefin"];
const nachId = (liste, id) => (Array.isArray(liste) ? liste.find((x) => x.aufgabe_id === id || x.id === id) : undefined);


beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = '' as $$ select date '2026-12-09' $$");
  expect((await eins("select to_char(public.tagesbericht_heute(), 'YYYY-MM-DD') h")).h).toBe(H);
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values
    ('fp', 'Fuhrpark', 1), ('vw', 'Verwaltung', 2), ('lp', 'Lohnprüfung', 3), ('qq', 'Qualitätsprüfung', 4)`);
  await q(`insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values
    ('fp', 'fuhrpark'), ('vw', 'verwaltung'), ('qq', 'qm') on conflict (funktion_id) do update set rolle = excluded.rolle`);
  const zu = (k, f, art, rang = null) => q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang)
    values (gen_random_uuid(), $1, $2, $3, '2026-01-01', $4)`, [KONTEN[k].sub, f, art, rang]);
  await zu("fuhrpark", "fp", "haupt"); await zu("fuhrpark", "lp", "haupt");
  await zu("verwaltung", "vw", "haupt");
  await zu("material", "vw", "vertretung", 1);
  await q("update public.profiles set name = $2 where id = $1", [KONTEN.verwaltung.sub, "Vera Verwaltung"]);
  await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, $2, $2, 'leitung')", [KONTEN.verwaltung.sub, H]);
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('fuhrpark_check', 'Fuhrpark-Check', 1, $1::jsonb), ('akte', 'Akte', 1, $2::jsonb), ('lohnlauf', 'Lohnlauf', 1, $3::jsonb)`,
  [J(FP_CHECK), J(AKTE), J(LOHN)]);
  await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values
    ('ablauf', 'lohnlauf', 'paie', 'Lohn bleibt Stufe 1', md5('lohnlauf')),
    ('schritt', 'fuhrpark_check#2', 'geld', 'Kostenfreigabe', md5('fuhrpark_check#2'))
    on conflict (art, element) do update set kategorie = excluded.kategorie`);
  // deux lignes de catalogue inventées : Fuhrpark-Check → fuhrpark ; Akte → qm (la ligne décide, pas la Funktion vw)
  await q(`insert into public.zwilling_katalog (id, domaene, modul, eintrag, art, profile, profile_vorschlag, herkunft) values
    ('abcdef0001', 'ablaeufe', 'banc', 'Fuhrpark-Check (Banc)', 'aktion', '{fuhrpark}', '{fuhrpark}', 'vorschlag'),
    ('abcdef0002', 'ablaeufe', 'banc', 'Akte (Banc)', 'aktion', '{qm}', '{qm}', 'vorschlag'),
    ('abcdef0003', 'ablaeufe', 'banc', 'Lohnlauf (Banc)', 'aktion', '{fuhrpark}', '{fuhrpark}', 'vorschlag')`);
  await q(`insert into public.zwilling_anker (art, element, katalog_id) values
    ('modell', 'fuhrpark_check', 'abcdef0001'), ('modell', 'akte', 'abcdef0002'), ('modell', 'lohnlauf', 'abcdef0003')
    on conflict (art, element) do update set katalog_id = excluded.katalog_id`);
  await q("insert into public.zwilling_vertretung (profil, vertretung) values ('verwaltung', 'material') on conflict (profil) do update set vertretung = excluded.vertretung");
  const todos = [
    aufgabe(D1.id, 1, "offen"),
    aufgabe(D2.id, 1, "erledigt"), aufgabe(D2.id, 2, "in_arbeit"),
    aufgabe(D3.id, 1, "offen"),
    aufgabe(D4.id, 1, "offen"),
    { id: "tba-aaaaaaaa-0001", titel: "Reifen bestellen", status: "offen" },
    { id: "tba-bbbbbbbb-0001", titel: "Akte nachreichen", status: "offen" },
    { id: "tba-cccccccc-0001", titel: "Prüfbericht ansehen", status: "offen" },
  ];
  await q(`insert into public.app_state (key, value, version) values ('state:ketten', $1, 1), ('state:koordination', $2, 1)
    on conflict (key) do update set value = excluded.value`, [J([D1, D2, D3, D4]), J({ todos })]);
  await q(`insert into public.tagesbericht_auftraege (id, funktion_id, rolle, frist, erstellt_am) values
    ('tba-aaaaaaaa-0001', 'fp', 'fuhrpark', (($1::date + 2) + time '08:00') at time zone 'Europe/Berlin', ($1::date + time '08:00') at time zone 'Europe/Berlin'),
    ('tba-bbbbbbbb-0001', 'vw', 'verwaltung', (($1::date + 2) + time '08:00') at time zone 'Europe/Berlin', ($1::date + time '08:00') at time zone 'Europe/Berlin'),
    ('tba-cccccccc-0001', 'qq', 'qm', (($1::date + 2) + time '08:00') at time zone 'Europe/Berlin', ($1::date + time '08:00') at time zone 'Europe/Berlin')`, [H]);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:auftrag": "an", "tagesbericht:vertretung": "an",
    "zwilling:mein_zwilling_1205": "an", "zwilling:ein_zustand_1213": "an" });
  await q(`insert into public.tagesbericht_signale (typ, funktion_id, aktiv) values
    ('banc_fp_signal', 'fp', true), ('banc_qm_signal', 'qq', true), ('banc_qm_lohn', 'qq', true), ('banc_qm_aus', 'qq', false)
    on conflict (typ) do nothing`);
  await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values
    ('signal', 'banc_qm_lohn', 'paie', 'Lohn bleibt Mensch', null) on conflict (art, element) do update set kategorie = excluded.kategorie`);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:auftrag": "an", "tagesbericht:vertretung": "an",
    "zwilling:mein_zwilling_1205": "an", "zwilling:ein_zustand_1213": "an", "zwilling:q2_konzept_1213": "an" });
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("AUTO-1214 · Mein Zwilling, les deux manques (20261214120300)", () => {
  it("① le fichier : additif, definer + search_path vide, REVOKE ; aucune table de paie ; l'inverse n'efface rien", () => {
    const code = MIG.replace(/--[^\n]*/g, "");
    expect(code).not.toMatch(/\bcreate\s+table\b|\balter\s+table\b|\bdrop\b|\bdelete\b|\btruncate\b/i);
    expect(code).not.toMatch(/public\.(lohn|abwesenheit|stundenzettel|zeitbefund|urlaub)|lohnsaetze|kvs:/i);
    expect((code.match(/security definer/g) || []).length).toBe((code.match(/set search_path = ''/g) || []).length);
    expect(code).toMatch(/revoke all on function public\.autopilot_mz_ergaenzen\(jsonb, text\[\], text\[\], jsonb, jsonb\) from public, anon, authenticated/);
    expect(code).toMatch(/revoke all on function public\.zwilling_mein_zwilling_profil_lesen\(\) from public, anon/);
    const inv = INV.replace(/--[^\n]*/g, "");
    expect(inv).not.toMatch(/\bdelete\b|\btruncate\b|drop\s+table/i);
    // le corps de 731000, à l'octet, sauf le retour
    const alt = lies("supabase/migrations/20261213731000_q2_mein_zwilling_profil.sql");
    const koerper = (t) => t.slice(t.indexOf("create or replace function public.zwilling_mein_zwilling_profil_lesen()"), t.indexOf("grant execute on function public.zwilling_mein_zwilling_profil_lesen()"));
    expect(koerper(INV)).toBe(koerper(alt));
    expect(koerper(MIG).replace(/return public\.autopilot_mz_ergaenzen\(([\s\S]*?)\),\n {4}meine, vertr, v_ketten, v_tmap\);/, "return $1);")).toBe(koerper(alt));
  });

  it("② clé AUS : la réponse d'hier à l'octet (inverse joué), pour chaque compte", async () => {
    await ohne(MEISTER);
    const KONTEN_LESEN = ["fuhrpark", "verwaltung", "material", "qm", "chefin"];
    const jetzt = {};
    for (const k of KONTEN_LESEN) {
      jetzt[k] = await lesen(k);
      expect(typeof jetzt[k], k).toBe("object");
      expect(jetzt[k], k).not.toHaveProperty("schritte_nur_titel");
      expect(jetzt[k], k).not.toHaveProperty("autopilot");
    }
    await db.exec(INV);
    for (const k of KONTEN_LESEN) expect(await lesen(k), k).toEqual(jetzt[k]);
    await db.exec(MIG);
  });

  it("③ clé AN : les signaux servis par profil ; jamais paie/geld ; ceux d'hier restent", async () => {
    await ohne(MEISTER);
    const vorQm = await lesen("qm"), vorFp = await lesen("fuhrpark");
    expect((vorQm.signale || []).map((g) => g.typ)).not.toContain("banc_qm_signal");
    await schalter({ [MEISTER]: "an" });
    const qm = await lesen("qm"), fp = await lesen("fuhrpark");
    const typen = qm.signale.map((g) => g.typ);
    expect(typen).toContain("banc_qm_signal");
    expect(typen).not.toContain("banc_qm_lohn");      // paie : jamais
    expect(typen).not.toContain("banc_qm_aus");       // inactif
    expect(qm.signale.find((g) => g.typ === "banc_qm_signal")).toMatchObject({ profil: "qm", aus_schlange: true, funktion_id: "qq" });
    for (const g of vorFp.signale) expect(fp.signale).toContainEqual(g);          // ceux d'hier, intacts
    expect(fp.signale.filter((g) => g.typ === "banc_fp_signal")).toHaveLength(1); // pas de doublon
    expect(J(qm)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    await ohne(MEISTER);
  });

  it("④ clé AN : les étapes paie/geld servies à mon profil, en titre seul ; « schritte » n'en contient aucune", async () => {
    await schalter({ [MEISTER]: "an" });
    const fp = await lesen("fuhrpark");
    expect(J(fp.schritte)).not.toMatch(/lohnlauf/);
    const titel = fp.schritte_nur_titel;
    expect(Array.isArray(titel)).toBe(true);
    const lohn = titel.find((x) => x.titel === "Lohn prüfen");
    expect(lohn).toMatchObject({ name: "Ablauf lohnlauf", nr: 1, anzahl: 1, klasse: "paie" });
    const geld = titel.find((x) => x.titel === "Kosten freigeben");
    expect(geld).toMatchObject({ nr: 2, anzahl: 3, klasse: "geld" });
    for (const x of titel) {
      expect(Object.keys(x).sort()).toEqual(["anzahl", "klasse", "name", "nr", "schluessel", "titel"]);
      expect(x.schluessel).toMatch(/^[0-9a-f]{16}$/);
    }
    expect(J(fp.schritte.map((z) => z.titel))).not.toMatch(/Kosten freigeben|Lohn prüfen/);
    const qm = await lesen("qm");                     // l'étape paie n'est servie qu'à fuhrpark (ligne du catalogue)
    expect(J(qm.schritte_nur_titel)).not.toMatch(/Lohn prüfen/);
    await ohne(MEISTER);
  });

  it("⑤ droits : le complément est fermé à anon et authenticated", async () => {
    for (const k of ["anon", "master", "ma"]) {
      expect(await als(k, "select public.autopilot_mz_ergaenzen('{}'::jsonb, '{}', '{}', '[]', '{}')::text r"), k).toMatch(/^42501/);
    }
  });
});
