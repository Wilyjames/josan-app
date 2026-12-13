// ============================================================
//  Z1 · HF4 contre-audit (13.12.2026), ligne 184 du tableau final — « Fin du masquage : l'étape d'argent arrive à son
//  titulaire selon le catalogue ; qui n'a pas le droit de voir un montant ne le voit toujours pas » (AUFTRAG-Z1 §4 étape 1).
//  Le mécanisme existe depuis 20261213030000 (zwilling_meine_ablaeufe, l. 374 : « les étapes paie / geld NE SONT PLUS
//  MASQUÉES à leur titulaire : titre, nom de l'Ablauf, Frist ») ; aucun banc ne le prouvait pour une étape `geld`. Ce banc
//  le prouve, sur l'arbre ENTIER des migrations (PGlite), clé zwilling:katalog_verteilung_1213 :
//   ① un Ablauf classé `geld` par netz_schutz_klassen (Eingangsrechnung, Tankbeleg) : l'étape ouverte arrive au profil
//      que sa ligne du catalogue nomme — titre, n°, Frist ; AUCUNE autre clé (ni montant, ni texte libre, ni personne) ;
//   ② un profil que la ligne ne nomme pas : rien ;
//   ③ avec fix:nur_hauptprofil_1213 : le Träger résolu (zwilling_verteil_profile) reçoit, la règle n'est pas refaite ;
//   ④ contrôle de paie IDENTIQUE : les tables de paie (lohn*) à l'octet avant/après, et le corps de la fonction ne lit
//      aucune table ni fonction de paie ;
//   ⑤ clé AUS : 55000 (rien ne part) ;
//   ⑥ étapes `paie` (décision de 030000, acceptée par Z1 le 13.12) : titre seul aussi — ni montant, ni personne — et le
//      même contrôle de paie (tables lohn* à l'octet).
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune personne réelle, aucun montant.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "zwilling:katalog_verteilung_1213";
const HP = "fix:nur_hauptprofil_1213";
const TITEL_SEUL = ["ablauf_id", "anzahl", "aufgabe_id", "frist", "funktion", "kette_id", "name", "nr", "profil", "titel", "vertretung", "via"].sort();
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, als, schalter, ohne };
};

// un Ablauf en cours avec deux étapes ; la première ouverte (Frist), la seconde faite
async function ablaufPosen(H, modell) {
  const ketten = [{ id: `funktion_folge:${modell}:g1`, kette: "funktion_folge",
    kontext: { folge: { modell: { id: modell }, schritte: [{ nr: 1, titel: "Beleg prüfen" }, { nr: 2, titel: "Freigeben" }] } } }];
  const todos = { todos: [{ id: `kette:funktion_folge:${modell}:g1:folge_1`, status: "offen", deadline: "2026-12-16T09:00" },
    { id: `kette:funktion_folge:${modell}:g1:folge_2`, status: "erledigt" }] };
  await H.q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value", [J(ketten)]);
  await H.q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [J(todos)]);
}
const klasse = async (H, modell) => (await H.q("select kategorie from public.netz_schutz_klassen where art = 'ablauf' and element = $1", [modell]))[0]?.kategorie;
const zeile = async (H, modell) => (await H.q(`select k.profile from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
  where a.art = 'modell' and a.element = $1`, [modell]))[0]?.profile;

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("ligne 184 · l'étape d'argent arrive à son titulaire (catalogue), titre seul", () => {
  it("① ② Eingangsrechnung (geld) : la Verwaltung (sa ligne) reçoit titre, n°, Frist — rien d'autre ; un profil hors ligne : rien", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    expect(await klasse(H, "eingangsrechnung")).toBe("geld");
    const profile = await zeile(H, "eingangsrechnung");
    expect(profile).toEqual(["verwaltung"]);
    await ablaufPosen(H, "eingangsrechnung");
    const r = await H.als("verwaltung", "select public.zwilling_meine_ablaeufe() r");
    expect(r.gelesen).toBe(true);
    expect(r.schritte).toHaveLength(1);
    expect(r.schritte[0]).toMatchObject({ ablauf_id: "eingangsrechnung", nr: 1, anzahl: 2, titel: "Beleg prüfen", frist: "2026-12-16", via: "katalog", profil: "verwaltung" });
    expect(Object.keys(r.schritte[0]).sort(), "titre seul : aucun montant, aucune personne").toEqual(TITEL_SEUL);
    for (const fremd of ["teamleiter", "statistiker", "kraftstoff"]) {
      expect((await H.als(fremd, "select public.zwilling_meine_ablaeufe() r")).schritte, fremd).toEqual([]);
    }
  });

  it("① Tankbeleg (geld) : le Kraftstoff (sa ligne) reçoit ; la Verwaltung non", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    expect(await klasse(H, "tankbeleg")).toBe("geld");
    expect(await zeile(H, "tankbeleg")).toEqual(["kraftstoff"]);
    await ablaufPosen(H, "tankbeleg");
    const r = await H.als("kraftstoff", "select public.zwilling_meine_ablaeufe() r");
    expect(r.schritte.map((s) => [s.ablauf_id, s.nr, s.profil])).toEqual([["tankbeleg", 1, "kraftstoff"]]);
    expect(Object.keys(r.schritte[0]).sort()).toEqual(TITEL_SEUL);
    expect((await H.als("verwaltung", "select public.zwilling_meine_ablaeufe() r")).schritte).toEqual([]);
  });

  it("③ fix:nur_hauptprofil_1213 : le Träger résolu reçoit (zwilling_verteil_profile, règle lue et non refaite)", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an", [HP]: "an" });
    await ablaufPosen(H, "eingangsrechnung");
    const konten = (await H.q("select public.zwilling_verteil_konten('verwaltung') k"))[0].k;
    expect(konten).toContain(KONTEN.verwaltung.sub);
    const r = await H.als("verwaltung", "select public.zwilling_meine_ablaeufe() r");
    expect(r.schritte.map((s) => [s.ablauf_id, s.nr, s.profil])).toEqual([["eingangsrechnung", 1, "verwaltung"]]);
    expect(r.schritte[0].traeger_quelle).toBeTruthy();
    await H.ohne(HP);
  });

  it("④ contrôle de paie IDENTIQUE : tables lohn* à l'octet ; la fonction ne lit ni table ni fonction de paie", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const tabellen = (await H.q(`select table_name t from information_schema.tables where table_schema = 'public' and table_name like 'lohn%' order by 1`)).map((x) => x.t);
    expect(tabellen.length).toBeGreaterThan(0);
    const abdruck = async () => {
      const o = {};
      for (const t of tabellen) o[t] = (await H.q(`select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) h from public."${t}" x`))[0].h;
      return o;
    };
    const vorher = await abdruck();
    await ablaufPosen(H, "eingangsrechnung");
    await H.als("verwaltung", "select public.zwilling_meine_ablaeufe() r");
    await H.als("kraftstoff", "select public.zwilling_meine_ablaeufe() r");
    expect(await abdruck()).toEqual(vorher);
    const koerper = (await H.q("select p.prosrc s from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'zwilling_meine_ablaeufe'"))[0].s;
    expect(koerper).not.toMatch(/\blohn\w*/i);
    expect(koerper).not.toMatch(/\bbetrag\b|\bsumme\b|\bbrutto\b|\bnetto\b/i);
  });

  it("⑤ clé AUS : 55000, rien ne part", async () => {
    const H = helfer(W);
    await H.ohne(CLE);
    expect(await H.als("verwaltung", "select public.zwilling_meine_ablaeufe() r")).toBe("55000");
  });
  it("⑥ étape paie : titre seul à son titulaire, ni montant ni personne ; tables lohn* à l'octet", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const kand = await H.q(`select s.element m, k.profile p from public.netz_schutz_klassen s
      join public.zwilling_anker a on a.art = 'modell' and a.element = s.element join public.zwilling_katalog k on k.id = a.katalog_id
      where s.art = 'ablauf' and s.kategorie = 'paie' and cardinality(k.profile) > 0 order by 1 limit 1`);
    expect(kand.length, "au moins un Ablauf paie rattaché").toBe(1);
    const { m, p } = kand[0];
    const inhaber = p.find((x) => KONTEN[x]);
    expect(inhaber).toBeTruthy();
    const tabellen = (await H.q(`select table_name t from information_schema.tables where table_schema = 'public' and table_name like 'lohn%' order by 1`)).map((x) => x.t);
    const abdruck = async () => { const o = {}; for (const tb of tabellen) o[tb] = (await H.q(`select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) h from public."${tb}" x`))[0].h; return o; };
    const vorher = await abdruck();
    await ablaufPosen(H, m);
    const r = await H.als(inhaber, "select public.zwilling_meine_ablaeufe() r");
    expect(r.schritte.map((s) => [s.ablauf_id, s.nr])).toEqual([[m, 1]]);
    expect(Object.keys(r.schritte[0]).sort(), "titre seul").toEqual(TITEL_SEUL);
    expect(J(r.schritte[0])).not.toMatch(/betrag|summe|brutto|netto|€|iban/i);
    expect(r.schritte[0].vertretung == null || typeof r.schritte[0].vertretung !== "object" || !("name" in r.schritte[0].vertretung)).toBe(true);
    expect(await abdruck()).toEqual(vorher);
  });
});
