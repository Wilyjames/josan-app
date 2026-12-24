// ============================================================
//  NETZ — NOUVELLE DÉCISION ÉCRITE DU 02.12 : « active donc le niveau 3 de tous les Ablauf … tu laisses juste la paie au
//  niveau 1 » (M9, 02.12, lot « netz-echt-alles », 20261202000520, clé serveur et client netz:echt_alles_1202).
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations) ; le monde « base » est le même SANS 000520
//  (l'arbre de 35c22e004f).
//   ① AUS : la porte répond 55000 et n'écrit rien ; niveaux (les 275 éléments du modèle prod × 4 actions), verlauf (et
//      son empreinte), état de l'écran, versions : À L'OCTET de la base — avant ET après la décision « echt_anwenden » ;
//   ② les refus : sans la décision du 02.12 appliquée, sans netz:schutz_erweitert_1202 → 55000 ; puis UNE version
//      (wer, grund = la citation, simulation_bericht ; aucun uuid de personne), idempotente ;
//   ③ AN : modèle prod, 275 éléments × 4 actions : 3 partout, la paie (table OU mots) à 1 ; un Ablauf créé APRÈS (non
//      classé), une étape renommée (empreinte périmée), une étape ajoutée, un signal neuf : 3 ; un Ablauf neuf de paie : 1 ;
//   ④ les lignes par élément gardent leur ordre (signal > étape > Ablauf > défaut) ; la paie plafonnée à 1 partout
//      (netz_motor_stufe, déclencheur, netz_motor_stufe_setzen) ; les autres garde-fous ne plafonnent plus ;
//   ⑤ la paie suivie et PROPOSÉE (niveau 1), JAMAIS exécutée par le moteur (ni ⓖ, ni netz_motor_ausfuehren 'motor') ;
//   ⑥ premiers passages réels : pas de salve (R3a, ≤ 10 cloches / passage, ≤ 3 / personne / jour, tranches de 3) ;
//   ⑦ R3 : une instruction sur tous les éléments et un passage = UNE évaluation de la décision ; app_config lue un
//      nombre de fois indépendant du nombre d'éléments ;
//   ⑧ le jumeau (reglerSimulation, schalter.alles) résout les mêmes niveaux ; l'écran : netz_echt_status.alles ;
//   ⑨ retour en un clic : sur la version d'avant echt_anwenden (testmodus, défaut 1, §7 d'avant) et sur la version
//      d'avant echt_alles (la décision du 02.12 telle quelle : 3 ⇔ darf_3, §7 ≤ 1, paie 0) ; aucun nouvel effet ;
//   ⑩ inverse : 55000 sous la clé ; corps d'avant à l'octet ; fonctions neuves retirées ; aucune version effacée.
//  ROUGE sans 20261202000520 (base : la porte n'existe pas, la paie reste à 0, rien à 3 hors darf_3). DONNÉES INVENTÉES
//  (modèle prod du 28.11 : libellés seulement, aucun nom de personne, aucune donnée de paie).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { stufeVon, einstellungVon } from "../reglerSimulation.js";

const MIG = "20261202000520_netz_echt_alles.sql";
const lies = (d, f) => {
  const p = path.join(process.cwd(), "supabase", d, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
};
const INV = lies("rollback", "20261202000520_netz_echt_alles_inverse.sql");
const korpus = (text, name) => {
  const i = text.indexOf(`create or replace function public.${name}(`);
  if (i < 0) return null;
  const a = text.indexOf("as $$", i) + "as $$".length;
  return text.slice(a, text.indexOf("$$;", a));
};

const VW = KONTEN.teamleiter.sub;
const VT = KONTEN.unterkunft.sub;
const UUID = /[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}/i;
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const WER = "Eigentümerin, schriftliche Entscheidung 02.12";
const ZITAT = "« active donc le niveau 3 de tous les Ablauf, c'est ça que je te demande... tu laisses juste la paie au niveau 1 »";
const J = (x) => JSON.stringify(x);
const CLE = "netz:echt_alles_1202";

const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json"), "utf8")).ablaeufe;
/** { a, n } : chaque Ablauf du modèle prod et chacune de ses étapes (275) */
const ELEMENTE = PROD.flatMap((a) => [{ a: a.id, n: null }, ...a.schritte.map((s, i) => ({ a: a.id, n: s.nr ?? i + 1 }))]);
const PAIE_ABL = ["urlaub_antrag", "vorschuss", "monatsabschluss_lohn"];
const PROBLEM = (() => { const a = PROD.find((x) => x.id === "problem_baustelle"); return a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 })); })();

const helfer = (db) => {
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
  const roh = async (sql, p) => { try { return (await q(sql, p))[0].r; } catch (e) { return `${e.code} ${e.message}`; } };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  /** tous les niveaux du modèle prod (× 4 actions) en UNE instruction */
  const alle = async (el = ELEMENTE) => (await eins(`select coalesce(jsonb_agg(jsonb_build_object('a', e.a, 'n', e.n, 'k', k.k, 'r', public.netz_motor_stufe(k.k, e.a, e.n, null, false))
      order by e.o, k.o), '[]'::jsonb) r from jsonb_to_recordset($1::jsonb) e(a text, n int, o int)
      cross join unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) with ordinality k(k, o)`, [J(el.map((x, i) => ({ ...x, o: i })))])).r;
  return { q, eins, als, roh, schalter, alle };
};

const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" };   // l'état visé par la fiche 000500/000510 (les deux décisions dans l'ordre)
async function seed(db) {
  const { q, schalter } = helfer(db);
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-02', false)");
  await schalter(KEYS);
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1) on conflict do nothing");
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'verwaltung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'vertretung', '2026-01-01', 1)`, [VW, VT]);
  for (const a of PROD) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing",
      [a.id, a.name, J(a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 })))]);
  }
}
const ohneZeit = (x) => JSON.parse(J(x), (k, v) => (["geaendert_am", "angewendet_am"].includes(k) ? "<zeit>" : v));
const SRC = async (W, n) => (await W.eins("select prosrc from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace order by pronargs desc limit 1", [n])).prosrc;

let db; let base; let H; let B;
const aus = {};
beforeAll(async () => {
  db = await weltAufbauen();
  base = await weltAufbauen({ ohne: [MIG, "20261213120000_zwilling_alle_sinne.sql", "20261213122000_rouge_t4_alle_sinne_einmal.sql", "20261214120100_autopilot_netz.sql", "20261214120500_autopilot_glocken.sql", "20261214120600_autopilot_je_bereich.sql", "20261215121500_chiffres_regler_autopilot_einmal.sql", "20261202000530_netz_echt_alles_woerter.sql", "20261204200000_netz_geld_stufe1.sql", "20261204200010_netz_zwilling_verlauf_g2_t0.sql", "20261204200300_netz_paie_schritt.sql", "20261204200310_netz_kunde_stufe3.sql", "20261204200320_netz_stufe3_vorschlag.sql", "20261204200500_netz_verteilung.sql", "20261204201970_netz_geld_stufe_setzen.sql", "20261204201980_netz_verteilung_paie_vorsicht.sql", "20261205100700_netz_steuerung_zurueck_garde.sql", "20261205101100_netz_steuerung_zurueck_garde_bis.sql", "20261208020500_netz_vorgang_eindeutig.sql", "20261221900000_planspiel_eingestellt_real.sql"] });   /* 24.12 (A5) : 20261221900000 greffe « eing:1 » (le délai réglé) dans netz_motor_vorgang_oeffnen de 000400 ; la base juge le corps d'avant, elle est aussi sans lui (ajout à la liste, aucune assertion touchée) */   /* rot-k (11.12) : 20261208020500 (lot VE, d617c42905) repose netz_motor_vorgang_oeffnen = corps de 000520 (appel netz_echt_alles_tx) + 1 ligne VE — elle dépend de 000520, la base est aussi sans elle (ajout à la liste, aucune assertion touchée) */   /* M10-A16b (04.12) intégration 6 : 201970 (décision 28) = corps de 000520 + 1 ligne, et 200500 (T16) appelle netz_echt_alles_lohnwort de 000520 — absentes de la base sans 000520, elles et 201980 (qui la suit) en sont aussi exclues (ajout à la liste, aucune assertion touchée) */   // M40-NZ (05.12) lot 29-bis : 20261205101100 repose netz_steuerung_zurueck après 100700 — la base est aussi sans elle (ajout à la liste)   // M40-NZ (05.12) lot 29 : 20261205100700 repose netz_steuerung_zurueck (corps de 000520 + bloc « lot 29 ») — elle dépend de 000520, la base est aussi sans elle (ajout à la liste, aucune assertion touchée)   // M10-A1 (04.12) intégration 4 : 20261204200010 dépend de 200000 (elle refuse 55000 sans elle) — la base est aussi sans elle (ajout à la liste, aucune assertion touchée)     // M9 (02.12) 000530 : la base reste l'arbre SANS 000520 ni ce qui en dépend (hier : sans 000520 seule)   // M10 (04.12) lot T0 : 20261204200000 repose netz_motor_stufe (corps de 000520 + lignes « -- lot T0 ») — elle dépend de 000520, la base est aussi sans elle (hier : —)   // M10-A16c (04.12) intégration 6 : + 200300 / 200310 / 200320 (lot T14 : elles dépendent de 000520 — reprises de la branche T14) (hier : sans)   // N1 (13.12, ordre Z1) : + 20261213120000 (repose netz_motor_stufe, appelle netz_echt_alles_tx de MIG) : sans elle, comme la base   // Z1 fusion : + 20261213122000 (rouge-t4, repose netz_motor_stufe après 120000 ; présente sur la fusion)
  H = helfer(db); B = helfer(base);
  await seed(db); await seed(base);
  // ① AUS, avant la décision du 02.12 : tout ce qui se lit, des deux côtés
  const lesen = async (W) => ({ stufen: await W.alle(), roh: (await W.eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r,
    status: await W.als("chefin", "select public.netz_echt_status() r"), versionen: await W.als("chefin", "select public.netz_steuerung_versionen() r") });
  aus.vor = [await lesen(H), await lesen(B)];
  aus.porte = await H.roh("select public.netz_echt_alles_anwenden() r");
  aus.porteBase = await B.roh("select public.netz_echt_alles_anwenden() r");
  // la porte refuse sans la décision du 02.12 (clé AN, toutes les autres gardes remplies)
  await H.schalter({ [CLE]: "an" });
  aus.ohneEchtAnwenden = await H.roh("select public.netz_echt_alles_anwenden() r");
  await H.q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
  // la décision du 02.12 (000500/000510), des deux côtés
  aus.echt = [await H.roh("select public.netz_echt_anwenden() r"), await B.roh("select public.netz_echt_anwenden() r")];
  aus.nach = [await lesen(H), await lesen(B)];
}, 1_800_000);
afterAll(async () => { await db?.close(); await base?.close(); });

describe("NETZ · netz-echt-alles — ① clé AUS : 55000, rien écrit, tout à l'octet de la base (35c22e004f)", () => {
  it("① la porte : 55000 (service) ; un compte de l'app ne l'exécute pas ; la base ne la connaît pas (rouge sans 000520)", async () => {
    expect(aus.porte).toMatch(/^55000 .*netz:echt_alles_1202/);
    expect(aus.porteBase).toMatch(/^42883 /);
    expect(await H.als("chefin", "select public.netz_echt_alles_anwenden() r")).toMatch(/^42501 /);
    expect(aus.ohneEchtAnwenden).toMatch(/^55000 Erst die Entscheidung vom 02\.12 anwenden/);
    expect((await H.eins("select version from public.netz_echt_alles where id = 1")).version).toBe(null);
  });
  it("① avant ET après la décision du 02.12 : 275 éléments × 4 niveaux, verlauf (empreinte), état de l'écran, versions — à l'octet", () => {
    expect(aus.echt[0]).toMatchObject({ version: 2, schon_angewendet: false });
    expect(ohneZeit(aus.echt[0])).toEqual(ohneZeit(aus.echt[1]));
    for (const [h, b] of [aus.vor, aus.nach]) {
      expect(h.stufen.length).toBe(4 * 275);
      expect(J(h.stufen)).toBe(J(b.stufen));
      expect(J(ohneZeit(h.roh))).toBe(J(ohneZeit(b.roh)));
      expect(h.roh.schalter).not.toHaveProperty("alles");
      expect(J(h.status)).toBe(J(b.status));
      expect(J(ohneZeit(h.versionen))).toBe(J(ohneZeit(b.versionen)));
    }
    // la base, sous la décision du 02.12 : la paie à 0, rien à 3 hors darf_3 — ce que 000520 change (rouge sans elle)
    const b = aus.nach[1].stufen;
    expect(b.filter((x) => PAIE_ABL.includes(x.a)).every((x) => x.r.stufe === 0)).toBe(true);
    expect(b.filter((x) => x.r.stufe === 3).every((x) => x.r.darf_3 === true)).toBe(true);
    expect(b.some((x) => x.r.stufe === 1 && x.r.schutz !== "paie")).toBe(true);
  });
});

describe("NETZ · netz-echt-alles — ② la porte : refus, UNE version, idempotente", () => {
  let antwort; let ohneSchutz; let vorher;
  beforeAll(async () => {
    vorher = (await H.eins("select public.netz_motor_werte() r")).r;
    await H.schalter({ [CLE]: "an", "netz:schutz_erweitert_1202": "aus" });
    ohneSchutz = await H.roh("select public.netz_echt_alles_anwenden() r");
    await H.schalter({ "netz:schutz_erweitert_1202": "an" });
    antwort = await H.roh("select public.netz_echt_alles_anwenden() r");
  });
  it("② sans netz:schutz_erweitert_1202 : 55000 (le refus de 000510 R4, même texte) ; rien écrit", () => {
    expect(ohneSchutz).toMatch(/^55000 Erst netz:schutz_erweitert_1202 einschalten/);
  });
  it("② la version : wer, grund = la citation, simulation_bericht ; geaendert_von nul ; aucun uuid ; ausgangslage gardée", async () => {
    expect(antwort, J(antwort)).toMatchObject({ version: 3, vorher_version: 2, schon_angewendet: false, in_kraft: true, testmodus: false, ausnahmen: [] });
    const v = await H.q("select version, art, grund, wer, simulation_bericht, geaendert_von, simulation_id, werte from public.netz_steuerung_versionen order by version");
    expect(v.map((x) => `${x.version}:${x.art}`)).toEqual(["1:ausgangslage", "2:anwenden", "3:anwenden"]);
    expect(v[2]).toMatchObject({ wer: WER, grund: ZITAT, geaendert_von: null, simulation_id: null });
    expect(v[2].simulation_bericht).toMatch(/Stufe 3 für alle Abläufe, Lohn Stufe 1/);
    expect(J(v[2])).not.toMatch(UUID);
    expect(v[2].werte).toEqual(vorher);   // la décision du 02.12 avait déjà posé testmodus=false, stufe_max 3, défaut 3
    expect((await H.eins("select version, vorher_version from public.netz_echt_alles where id = 1"))).toEqual({ version: 3, vorher_version: 2 });
    expect((await H.eins("select count(*)::int n from public.netz_motor_stufen")).n).toBe(0);   // aucune copie ligne par ligne
    const w = (await H.eins("select public.netz_motor_werte() r")).r;
    expect(w).toMatchObject({ testmodus: false, stufe_max: 3, max_glocken_pro_empfaenger_tag: 3, max_glocken_pro_lauf: 10 });
  });
  it("② second appel : rien (même version) ; objets : SECURITY DEFINER, search_path '', service_role seul ; table RLS", async () => {
    expect(await H.roh("select public.netz_echt_alles_anwenden() r")).toMatchObject({ version: 3, schon_angewendet: true, in_kraft: true });
    expect((await H.eins("select count(*)::int n from public.netz_steuerung_versionen")).n).toBe(3);
    const r = await H.q(`select p.proname, p.prosecdef, p.proconfig, has_function_privilege('authenticated', p.oid, 'execute') auth,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('service_role', p.oid, 'execute') srv
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'netz_echt_alles%' order by 1`);
    expect(r.map((x) => x.proname)).toEqual(["netz_echt_alles_an", "netz_echt_alles_anwenden", "netz_echt_alles_frei", "netz_echt_alles_lohn_gespeichert", "netz_echt_alles_lohn_modell", "netz_echt_alles_lohnwort", "netz_echt_alles_norm", "netz_echt_alles_tx"]);   // M9 (02.12) relecture M3 : + les aides de la paie (hier : quatre, puis six)
    for (const x of r) expect(x, J(x)).toMatchObject({ prosecdef: true, proconfig: ['search_path=""'], auth: false, anon: false, srv: true });
    expect(await H.eins(`select has_table_privilege('authenticated', 'public.netz_echt_alles', 'select') a, has_table_privilege('anon', 'public.netz_echt_alles', 'select') n,
        (select relrowsecurity from pg_class where oid = 'public.netz_echt_alles'::regclass) rls`)).toEqual({ a: false, n: false, rls: true });
  });
});

describe("NETZ · netz-echt-alles — ③ AN : 3 partout, la paie à 1", () => {
  it("③ modèle prod (275 éléments × 4 actions) : 3 pour tout, sauf la paie (table OU mots) à 1 — urlaub_antrag, vorschuss, monatsabschluss_lohn compris", async () => {
    const r = await H.alle();
    expect(r.length).toBe(4 * 275);
    const falsch = []; let drei = 0; let paie = 0; let geschuetzt = 0;
    for (const x of r) {
      const soll = x.r.schutz === "paie" ? { stufe: 1, gewollt: 3, darf_3: false } : { stufe: 3, gewollt: 3, darf_3: true };
      if (Object.entries(soll).some(([k, v]) => x.r[k] !== v)) falsch.push(J(x));
      if (x.r.schutz === "paie") paie += 1; else { drei += 1; if (x.r.schutz) geschuetzt += 1; }
    }
    expect(falsch).toEqual([]);
    for (const a of PAIE_ABL) expect(r.filter((x) => x.a === a).every((x) => x.r.stufe === 1 && x.r.schutz === "paie"), a).toBe(true);
    // la paie reconnue : la même que sous la décision du 02.12 (où elle valait 0) — rien de plus, rien de moins
    // relecture M3 n° 4 : AUCUN ajout hors paie — materialbestellung (« Materialbestellung auslösen », le verbe) reste à 3 (hier, n° 3 : à 1)
    const vorPaie = aus.nach[0].stufen.filter((x) => x.r.schutz === "paie").map((x) => `${x.a}#${x.n}#${x.k}`);
    expect(r.filter((x) => x.r.schutz === "paie").map((x) => `${x.a}#${x.n}#${x.k}`)).toEqual(vorPaie);
    expect(geschuetzt).toBeGreaterThan(0);   // les garde-fous (person, kunde, geld, plan, …) restent NOMMÉS (Einstufung), mais à 3
    console.log(`③ modèle prod : ${r.length / 4} éléments × 4 — ${drei} niveaux à 3 (dont ${geschuetzt} sous un garde-fou nommé), ${paie} niveaux de paie à 1`);
  });

  it("③ (A, relecture M3 n° 6) créés APRÈS, NON CLASSÉS : un Ablauf neuf, une étape renommée (empreinte périmée), une étape ajoutée, un signal neuf, un geste sans sujet : « neu », ≤ 1 ; classés non-paie par la Leitung (Einstufung) : 3 ; un Ablauf neuf de paie (mots) : 1 même classé « frei »", async () => {
    await H.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
      ('banc_neu', 'Fotodokumentation', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Fotos ablegen","frist_werktage":1}]'),
      ('banc_kunde', 'Angebot an den Kunden', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Angebot schicken","frist_werktage":1}]'),
      ('banc_lohn', 'Löhne überweisen', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Überweisung","frist_werktage":1}]')`);
    // l'étape 1 renommée : son empreinte ne correspond plus au classement (« neu ») ; une étape 4 ajoutée, jamais classée
    await H.q(`update public.tagesbericht_ablaeufe set schritte = jsonb_set(schritte, '{0,titel}', '"Umbenannt im Banc"') || '[{"nr":4,"funktion_id":"verwaltung","titel":"Nachfassen","frist_werktage":1}]'::jsonb where id = 'problem_baustelle'`);
    const NEU = [["banc_neu", null, null], ["banc_neu", 1, null], ["banc_kunde", 1, null], ["problem_baustelle", 1, null], ["problem_baustelle", 4, null],
      [null, null, "regel:banc_neu"], [null, null, "regel:paiement_fournisseur"], [null, null, null], ["banc_neu", 1, "glocke:s98_qe"]];
    for (const [a, n, s] of NEU) {
      for (const k of AKT) expect((await H.eins("select public.netz_motor_stufe($1, $2, $3, $4, false) r", [k, a, n, s])).r, J([k, a, n, s])).toMatchObject({ stufe: 1, schutz: "neu", darf_3: false });
    }
    expect((await H.eins("select public.netz_motor_stufe('starten', 'problem_baustelle', 2, null, false) r")).r).toMatchObject({ stufe: 3 });   // l'étape classée, intacte : 3
    // la base (sans 000520) : les mêmes éléments restent à 1
    await B.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
      ('banc_neu', 'Fotodokumentation', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Fotos ablegen","frist_werktage":1}]') on conflict do nothing`);
    expect((await B.eins("select public.netz_motor_stufe('starten', 'banc_neu', 1, null, false) r")).r).toMatchObject({ stufe: 1, schutz: "neu", darf_3: false });
    for (const k of AKT) expect((await H.eins("select public.netz_motor_stufe($1, 'banc_lohn', 1, null, false) r", [k])).r, k).toMatchObject({ stufe: 1, schutz: "paie", darf_3: false });
    // l'Einstufung montre toujours la paie et le non classé : elle sert à repérer la paie
    const e = await H.als("chefin", "select public.netz_schutz_einstufung() r");
    expect(e.offen.map((z) => `${z.art}:${z.element}`)).toEqual(expect.arrayContaining(["ablauf:banc_neu", "ablauf:banc_lohn"]));
    // la Leitung classe (le flux existant, netz_schutz_einstufen) : non-paie ⇒ 3 ; « frei » sur un Ablauf de paie ⇒ reste 1
    const einstufen = (art, el, kat) => H.als("chefin", "select public.netz_schutz_einstufen($1, $2, $3, 0, true, 'Banc A, relecture M3 n° 6') r", [art, el, kat]);
    for (const [art, el, kat] of [["ablauf", "banc_neu", "frei"], ["schritt", "banc_neu#1", "frei"], ["ablauf", "banc_kunde", "kunde"], ["schritt", "banc_kunde#1", "plan"],
      ["signal", "regel:banc_neu", "frei"], ["signal", "regel:paiement_fournisseur", "frei"], ["ablauf", "banc_lohn", "frei"], ["schritt", "banc_lohn#1", "frei"]]) {
      expect(await einstufen(art, el, kat), `${art}:${el}`).toMatchObject({ kategorie: kat, version: 1 });
    }
    for (const [a, n, s, schutz] of [["banc_neu", null, null, null], ["banc_neu", 1, null, null], ["banc_kunde", 1, null, "kunde"], [null, null, "regel:banc_neu", null],
      [null, null, "regel:paiement_fournisseur", null]]) {
      for (const k of AKT) expect((await H.eins("select public.netz_motor_stufe($1, $2, $3, $4, false) r", [k, a, n, s])).r, J([k, a, n, s])).toMatchObject({ stufe: 3, schutz, darf_3: true });
    }
    for (const k of AKT) expect((await H.eins("select public.netz_motor_stufe($1, 'banc_lohn', 1, null, false) r", [k])).r, k).toMatchObject({ stufe: 1, schutz: "paie" });
    // une étape MODIFIÉE dans un Ablauf classé redevient « neu » (≤ 1) ; problem_baustelle#1 (renommée) et #4 (ajoutée) le restent
    const geaendert = await inTx(db, async () => {
      await H.q(`update public.tagesbericht_ablaeufe set schritte = jsonb_set(schritte, '{0,titel}', '"Fotos ablegen und benennen"') where id = 'banc_neu'`);
      return (await H.eins("select public.netz_motor_stufe('starten', 'banc_neu', 1, null, false) r")).r;
    });
    expect(geaendert).toMatchObject({ stufe: 1, schutz: "neu" });
    for (const n of [1, 4]) expect((await H.eins("select public.netz_motor_stufe('starten', 'problem_baustelle', $1, null, false) r", [n])).r).toMatchObject({ stufe: 1, schutz: "neu" });
  });

  it("③ l'écran : netz_echt_status rend alles ; le verlauf porte schalter.alles ; stufe_max et netz:stufen_1201 plafonnent toujours", async () => {
    expect(await H.als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: true, automatisch: true, alles: true });
    expect(await H.als("ma", "select public.netz_echt_status() r")).toMatch(/^42501 /);
    expect((await H.eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r.schalter).toMatchObject({ standard_frei: true, alles: true });
    await H.schalter({ "netz:stufen_1201": "aus" });
    expect((await H.eins("select public.netz_motor_stufe('starten', 'banc_neu', 1, null, false) r")).r.stufe).toBe(1);
    await H.schalter({ "netz:stufen_1201": "an" });
    expect((await H.eins("select public.netz_motor_stufe('starten', 'banc_neu', 1, null, false) r")).r.stufe).toBe(3);
  });
});

describe("NETZ · netz-echt-alles — ④ lignes par élément : l'ordre tient, la paie plafonnée à 1", () => {
  it("④ signal > étape > Ablauf > défaut ; un 0 quelque part = 0 ; une ligne de paie à 3 → 1 (déclencheur) ; un garde-fou à 3 reste 3", async () => {
    await H.q(`insert into public.netz_motor_stufen (art, element, aktion, stufe) values
      ('ablauf', 'banc_neu', 'alle', 1), ('schritt', 'banc_neu#1', 'starten', 2), ('signal', 'regel:banc_sig', 'alle', 1),
      ('ablauf', 'urlaub_antrag', 'alle', 3), ('ablauf', 'banc_kunde', 'alle', 3), ('ablauf', 'vorschuss', 'erinnern', 0)`);
    const z = await H.q("select element, aktion, stufe, gewollt, schutz from public.netz_motor_stufen order by element, aktion");
    expect(z.find((x) => x.element === "urlaub_antrag")).toMatchObject({ stufe: 1, gewollt: 3, schutz: "paie" });
    expect(z.find((x) => x.element === "banc_kunde")).toMatchObject({ stufe: 3, gewollt: null, schutz: "kunde" });
    const st = async (k, a, n, s = null) => (await H.eins("select public.netz_motor_stufe($1, $2, $3, $4, false) r", [k, a, n, s])).r.stufe;
    expect(await st("erinnern", "banc_neu", 1)).toBe(1);                       // Ablauf (1) sur le défaut (3)
    expect(await st("starten", "banc_neu", 1)).toBe(2);                        // étape (2) sur l'Ablauf
    expect(await st("starten", "banc_neu", 1, "regel:banc_sig")).toBe(1);      // signal (1) sur l'étape
    expect(await st("starten", "urlaub_antrag", 1)).toBe(1);                   // paie : jamais au-dessus de 1
    expect(await st("erinnern", "vorschuss", 1)).toBe(0);                      // un 0 : 0
    expect(await st("starten", "banc_kunde", 1)).toBe(3);
    await H.q("delete from public.netz_motor_stufen where element in ('banc_neu', 'banc_neu#1', 'regel:banc_sig', 'urlaub_antrag', 'banc_kunde', 'vorschuss')");
  });
  it("④ netz_motor_stufe_setzen (la Leitung) : paie > 1 → 22023 « höchstens auf Stufe 1 » ; paie 1 et un garde-fou à 3 acceptés", async () => {
    await H.schalter({ "netz:steuerung_1201": "aus" });   // le setter direct (sans le jeton de la Steuerung) — rétabli plus bas
    const set = (a, s) => H.als("chefin", `select public.netz_motor_stufe_setzen('ablauf', $1, 'alle', $2, 'banc') r`, [a, s]);
    expect(await set("urlaub_antrag", 2)).toMatch(/^22023 Schutz \(paie\): dieses Element bleibt höchstens auf Stufe 1 \(Vorschlagen\)/);
    expect(await set("urlaub_antrag", 1)).toMatchObject({ stufe: 1, schutz: "paie" });
    expect(await set("banc_kunde", 3)).toMatchObject({ stufe: 3, schutz: "kunde" });
    // la base (sans 000520) : la paie au-dessus de 0 refusée, le garde-fou au-dessus de 1 refusé
    await B.schalter({ "netz:steuerung_1201": "aus" });
    expect(await B.als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'urlaub_antrag', 'alle', 1, 'banc') r")).toMatch(/^22023 Schutz \(paie\): .*Stufe 0 \(Aus\)/);
    await B.schalter({ "netz:steuerung_1201": "an" });
    await H.schalter({ "netz:steuerung_1201": "an" });
    await H.q("delete from public.netz_motor_stufen where element in ('urlaub_antrag', 'banc_kunde')");
  });
});

describe("NETZ · netz-echt-alles — ⑤⑥ la paie suivie, proposée, jamais exécutée ; pas de salve", () => {
  const notif = [];
  beforeAll(async () => {
    // un arriéré : 6 étapes « frei »/garde-fou, 3 étapes de paie, échéance passée (herkunft motor : sans dossier)
    const rows = [["problem_baustelle", 2], ["nachtrag", 1], ["neue_baustelle", 1], ["banc_neu", 1], ["banc_kunde", 1], ["fahrzeug", 1],
      ["urlaub_antrag", 1], ["vorschuss", 1], ["monatsabschluss_lohn", 1]];
    for (const [a, n] of rows) {
      for (let i = 0; i < 2; i += 1) {
        await H.q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
          values ($1, $2, $3, 'motor', 'verwaltung', $4, '2026-10-01', '2026-10-01 08:00+00')`, [a, n, `banc${i}`, VW]);
      }
    }
    const heute0 = (await H.eins("select (now() at time zone 'Europe/Berlin')::date::text t")).t;
    notif.vorUhr = await H.eins("select echt_seit from public.netz_motor_uhr where id = 1");
    const proEmpf = async () => new Map((await H.q("select empfaenger_id::text e, count(*)::int n from public.notifications where typ = 'netz_motor' group by 1")).map((x) => [x.e, x.n]));
    for (let d = 0; d < 8; d += 1) {
      const tag = (await H.eins("select ($1::date + $2::int)::text t", [heute0, d])).t;
      await H.q("select set_config('tb.heute', $1, false)", [tag]);
      const vorE = await proEmpf();
      for (let k = 0; k < 2; k += 1) {
        const n0 = (await H.eins("select count(*)::int n from public.notifications where typ = 'netz_motor'")).n;
        const z = (await H.eins("select public.netz_motor_ticken() r")).r;
        const n1 = (await H.eins("select count(*)::int n from public.notifications where typ = 'netz_motor'")).n;
        notif.push({ tag, k, z, neu: n1 - n0 });
      }
      const nachE = await proEmpf();
      notif.push({ tag, tagSumme: true, proPerson: [...nachE].map(([e, n]) => n - (vorE.get(e) || 0)) });
    }
    await H.q("select set_config('tb.heute', '2026-12-02', false)");
  }, 600_000);

  it("⑥ R3a : le premier passage réel fixe echt_seit et ne sonne pas ; ≤ 10 cloches / passage, ≤ 3 / personne / jour", async () => {
    expect(notif.vorUhr.echt_seit).toBe(null);
    const p = notif.filter((x) => !x.tagSumme); const t = notif.filter((x) => x.tagSumme);
    expect(p.every((x) => x.z.lauf === "echt")).toBe(true);
    expect(p.filter((x) => x.tag === p[0].tag).map((x) => x.neu)).toEqual([0, 0]);
    expect(p.map((x) => x.neu).reduce((a, b) => a + b, 0)).toBeGreaterThan(0);   // le réel sonne vraiment ensuite
    for (const x of p) expect(x.neu, J(x)).toBeLessThanOrEqual(10);
    for (const x of t) for (const n of x.proPerson) expect(n, J(x)).toBeLessThanOrEqual(3);
  });

  it("⑤ paie : des gestes PROPOSÉS (niveau 1, « vorgeschlagen »), AUCUN exécuté par le moteur ; les garde-fous d'hier, eux, exécutés", async () => {
    const paie = await H.q(`select ablauf_id, aktion, stufe, zustand, erledigt_von, schutz from public.netz_motor_aktionen
      where ablauf_id = any ($1) and not simuliert`, [PAIE_ABL]);
    expect(paie.length).toBeGreaterThan(0);
    expect(paie.every((x) => x.stufe === 1 && x.schutz === "paie"), J(paie)).toBe(true);
    expect(paie.filter((x) => x.zustand === "ausgefuehrt" || x.erledigt_von === "motor")).toEqual([]);
    expect(paie.some((x) => x.zustand === "vorgeschlagen")).toBe(true);
    // la base n'en crée aucun (paie = 0) — c'est 000520 qui la fait suivre
    const k = await H.eins(`select count(*) filter (where zustand = 'ausgefuehrt' and stufe = 3)::int n from public.netz_motor_aktionen where ablauf_id in ('nachtrag', 'banc_kunde', 'banc_neu') and not simuliert`);
    expect(k.n).toBeGreaterThan(0);
  });

  it("⑤ aucun chemin d'exécution du moteur pour la paie : un geste de paie forcé « wartet » échu → netz_motor_ausfuehren(…, 'motor') = « vorgeschlagen »", async () => {
    const id = (await H.eins(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand, simuliert, faellig_ab, erstellt_am)
      values ('erinnern:banc:paie_forciert', 'erinnern', 'urlaub_antrag', 1, 'banc', 3, 'wartet', false, now() - interval '1 hour', now()) returning id`)).id;
    expect((await H.eins("select public.netz_motor_ausfuehren($1, 'motor') r", [id])).r).toBe("vorgeschlagen");
    expect(await H.eins("select stufe, zustand, empfaenger from public.netz_motor_aktionen where id = $1", [id])).toEqual({ stufe: 1, zustand: "vorgeschlagen", empfaenger: null });
    // un passage complet ne l'exécute pas non plus
    await H.q("select public.netz_motor_ticken()");
    expect((await H.eins("select zustand from public.netz_motor_aktionen where id = $1", [id])).zustand).toBe("vorgeschlagen");
    // l'étape de paie s'ouvre (suivie) ; la base ne l'ouvre pas
    expect((await H.eins("select public.netz_motor_vorgang_oeffnen('vorschuss', 2, 'banc_offen', null, 'motor', null) r")).r).toMatch(UUID);
    expect((await B.eins("select public.netz_motor_vorgang_oeffnen('vorschuss', 2, 'banc_offen', null, 'motor', null) r")).r).toBe(null);
  });
});

describe("NETZ · netz-echt-alles — ⑦ R3 : une évaluation par transaction, rien par élément", () => {
  it("⑦ tous les niveaux (275 × 4) en une instruction : UNE évaluation de la décision ; app_config lue autant de fois pour 20 que pour 275 éléments ; un passage : UNE", async () => {
    const scans = "(select sum(pg_stat_get_xact_numscans(x))::int from (select 'public.app_config'::regclass::oid x union all select i.indexrelid from pg_index i where i.indrelid = 'public.app_config'::regclass) y)";
    const zaehlen = async (sql, p) => {
      // 24.12 : 20261223636000 garde le verdict d'une demande à l'autre (« elle peut être vidée à tout moment ») ; on mesure ici le jugement lui-même
      await db.exec("do $$ begin if to_regclass('public.netz_schutz_urteile_1223') is not null then delete from public.netz_schutz_urteile_1223; end if; end $$");
      await db.exec("begin");
      try {
        const v = (await H.eins(`select ${scans} ac`)).ac;
        const r = await H.eins(sql, p);
        const n = await H.eins(`select ${scans} ac, current_setting('josan.netz_echt_alles_lesungen', true) a, current_setting('josan.netz_echt_lesungen', true) e,
          current_setting('josan.netz_schutz_lesungen', true) l, current_setting('josan.netz_echt_alles_lohn_lesungen', true) p`);
        return { ac: n.ac - v, a: n.a, e: n.e, l: n.l, p: n.p, r };
      } finally { await db.exec("commit"); }
    };
    const sql = `select count(*)::int n, count(*) filter (where (s ->> 'stufe')::int = 3)::int drei from (select public.netz_motor_stufe(k.aktion, e.a, e.n, null, false) s
      from jsonb_to_recordset($1::jsonb) e(a text, n int) cross join unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) k(aktion)) x`;
    const klein = await zaehlen(sql, [J(ELEMENTE.slice(0, 20))]);
    const gross = await zaehlen(sql, [J(ELEMENTE)]);
    expect(gross.r.n).toBe(4 * 275);
    for (const z of [klein, gross]) expect({ a: z.a, e: z.e, l: z.l, p: z.p }, J(z)).toEqual({ a: "1", e: "1", l: "1", p: "1" });   // p : la classe paie gardée (relecture M3 F2), UNE lecture
    expect(gross.ac).toBe(klein.ac);
    // un passage avec du travail : des étapes échues (paie, garde-fou, non classé) à juger
    for (const [i, a] of ["urlaub_antrag", "nachtrag", "banc_neu", "fahrzeug", "vorschuss", "banc_kunde"].entries()) {
      await H.q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ($1, 1, $2, 'motor', 'verwaltung', $3, '2026-11-20', '2026-11-20 08:00+00')`, [a, `r3_${i}`, VW]);
    }
    const a0 = (await H.eins("select count(*)::int n from public.netz_motor_aktionen")).n;
    // Bombe de date (rot-k, 11.12) : l'origine d'un rappel est greatest(frist, jour de l'époque) et l'époque = echt_seit = now()
    // RÉEL (netz_motor_ticken, « origine lissée ») ; un « aujourd'hui » figé au 14.12 ne laissait plus, le 11.12, qu'UN jour ouvré
    // depuis l'époque — sous le seuil des paliers, aucun rappel. Le jour du passage suit donc l'horloge : J+14 de Berlin (hier : '2026-12-14').
    await H.q("select set_config('tb.heute', ((now() at time zone 'Europe/Berlin')::date + 14)::text, false)");
    const lauf = await zaehlen("select public.netz_motor_ticken() r");
    await H.q("select set_config('tb.heute', '2026-12-02', false)");
    expect((await H.eins("select count(*)::int n from public.netz_motor_aktionen")).n - a0, J(lauf.r)).toBeGreaterThan(1);
    expect(lauf.a, J(lauf)).toBe("1");
    expect(lauf.p, J(lauf)).toBe("1");
    console.log(`⑦ ${gross.r.n} niveaux en une instruction : décision évaluée ${gross.a} fois, app_config ${gross.ac} lecture(s) (${klein.r.n} niveaux : ${klein.ac}) ; un passage : ${lauf.a}`);
  });
});

describe("NETZ · netz-echt-alles — ⑧ le jumeau suit (schalter.alles)", () => {
  it("⑧ reglerSimulation résout les mêmes niveaux que le serveur (paie 1, garde-fous et « neu » 3) ; sans le drapeau, l'ancien plafond", async () => {
    const v = await H.als("chefin", "select public.netz_zwilling_verlauf(28) r");
    expect(v.schalter).toMatchObject({ alles: true, standard_frei: true, testmodus: false });
    expect(v.stand).toBe((await H.eins("select md5(public.netz_zwilling_verlauf_roh(28, null)::text) s")).s);
    const ein = einstellungVon(v, { werte: v.einstellungen.werte, stufen: v.stufen });
    const raster = [...ELEMENTE.filter((e) => ["urlaub_antrag", "nachtrag", "problem_baustelle", "fahrzeug", "austritt"].includes(e.a)), { a: "banc_neu", n: 1 }, { a: "banc_kunde", n: 1 }];
    const srv = await H.alle(raster);
    const falsch = srv.filter((x) => stufeVon(v, ein, { aktion: x.k, ablauf: x.a, nr: x.n, signal: null }, { stufenSchalter: v.schalter.stufen_an }).stufe !== x.r.stufe);
    expect(falsch.map(J)).toEqual([]);
    expect(srv.some((x) => x.r.stufe === 1) && srv.some((x) => x.r.stufe === 3)).toBe(true);
    const ohne = { ...v, schalter: { ...v.schalter, alles: undefined } };
    expect(stufeVon(ohne, ein, { aktion: "starten", ablauf: "urlaub_antrag", nr: 1 }).stufe).toBe(0);
  });
});

// ============================================================
//  ⑪ RELECTURE M3 (02.12) — deux chemins par lesquels la paie atteignait 3 sous la décision, et la liste de mots :
//   S2  F1 « extra » avant la paie : urlaub_antrag dans schutz_extra ⇒ ≤ 1 pour toutes les actions, jamais exécuté ;
//   S3  F1 sur une étape et un signal : schritt:vorschuss#1, un signal de paie, une étape de paie ajoutée à jahresabschluss ⇒ ≤ 1 ;
//   S9  F2 empreinte : les 10 Abläufe paie par la table seule, renommés « (2027) » (et leurs étapes retitrées) ⇒ ≤ 1 ;
//   MOTS les mots de paie de la décision dans un élément créé après ⇒ ≤ 1 ; « Abrechnung Mitarbeiter », « Sonderzahlung » ⇒ paie ;
//   le jumeau rend les mêmes niveaux (gleichlauf) ; AUS (clé retirée) : à l'octet de la base. Chaque cas dans une transaction
//   annulée (le monde reste celui des blocs suivants).
// ============================================================
const S9 = ["arbeitsunfall", "auslagen", "austritt", "fahrzeug_schaden", "material_verlust", "neueinstellung", "projekt_controlling", "strafzettel", "tank_beleg_fehlt", "unterkunft_problem"];
const WOERTER = ["Freie Tage beantragen", "Arbeitszeitnachweis", "Zeitausgleich", "Payroll", "Stempelzeiten", "Tagegeld", "Congés", "Fiche de paie", "Abrechnung Mitarbeiter", "Sonderzahlung"];
const elementeVon = (ids) => ELEMENTE.filter((e) => ids.includes(e.a));
async function inTx(welt, fn) {
  await welt.exec("begin");
  try { return await fn(); } finally { await welt.exec("rollback"); }
}
/** relecture M3 n° 6 (A) : le classement de la Leitung, écrit directement (dans une transaction annulée) — Ablauf et étapes, empreintes vivantes */
const klassieren = (W, ids, kat = "frei") => W.q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
  select 'ablauf', a.id, $2, 'Banc A', md5(a.name) from public.tagesbericht_ablaeufe a where a.id = any ($1)
  union all
  select 'schritt', a.id || '#' || (s ->> 'nr'), $2, 'Banc A', md5((s ->> 'funktion_id') || '|' || (s ->> 'titel'))
    from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s where a.id = any ($1)
  on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`, [ids, kat]);
const extraSetzen = (W, liste) => W.q("update public.netz_motor_einstellungen set werte = werte || jsonb_build_object('schutz_extra', $1::jsonb) where id = 1", [J(liste)]);
const umbenennen = (W) => W.q(`update public.tagesbericht_ablaeufe a set name = a.name || ' (2027)',
    schritte = (select jsonb_agg(s || jsonb_build_object('titel', (s ->> 'titel') || ' (2027)') order by o) from jsonb_array_elements(a.schritte) with ordinality x(s, o))
  where a.id = any ($1)`, [S9]);
const woerterAnlegen = (W) => W.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte)
  select 'banc_wort_' || o, w, 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Vorgang bearbeiten","frist_werktage":1}]'::jsonb from unnest($1::text[]) with ordinality u(w, o)
  union all
  select 'banc_wortschritt_' || o, 'Ablage', 1, jsonb_build_array(jsonb_build_object('nr', 1, 'funktion_id', 'verwaltung', 'titel', w, 'frist_werktage', 1)) from unnest($1::text[]) with ordinality u(w, o)`, [WOERTER]);
const WORT_EL = WOERTER.flatMap((_, i) => [{ a: `banc_wort_${i + 1}`, n: null }, { a: `banc_wort_${i + 1}`, n: 1 }, { a: `banc_wortschritt_${i + 1}`, n: 1 }]);
const jahresSchritt = (W) => W.q(`update public.tagesbericht_ablaeufe set schritte = schritte || '[{"nr":7,"funktion_id":"personal_lohn","titel":"Lohnsteuer und Sonderzahlungen zum Jahresende abstimmen","frist_werktage":1}]'::jsonb where id = 'jahresabschluss'`);
/** niveaux (× 4 actions) d'une liste { a, n, s } en une instruction, avec le signal */
const stufenMit = async (W, el) => (await W.eins(`select coalesce(jsonb_agg(jsonb_build_object('a', e.a, 'n', e.n, 's', e.s, 'k', k.k, 'r', public.netz_motor_stufe(k.k, e.a, e.n, e.s, false))
    order by e.o, k.o), '[]'::jsonb) r from jsonb_to_recordset($1::jsonb) e(a text, n int, s text, o int)
    cross join unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) with ordinality k(k, o)`, [J(el.map((x, i) => ({ s: null, ...x, o: i })))])).r;
/** le jumeau, sur le verlauf de CET instant (sel nul : les signaux en clair), contre le serveur */
const zwilling = async (W, srv) => {
  const v = (await W.eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r;
  const ein = einstellungVon(v, { werte: v.einstellungen.werte, stufen: v.stufen });
  return srv.filter((x) => stufeVon(v, ein, { aktion: x.k, ablauf: x.a, nr: x.n, signal: x.s }, { stufenSchalter: v.schalter.stufen_an }).stufe !== x.r.stufe).map(J);
};
const hoechstens1 = (r) => r.filter((x) => !(x.r.stufe <= 1 && x.r.schutz === "paie")).map(J);

describe("NETZ · netz-echt-alles — ⑪ relecture M3 : la paie gagne toujours (F1 extra, F2 empreinte, mots)", () => {
  it("⑪ S2 (F1) : urlaub_antrag dans schutz_extra ⇒ Ablauf et étapes ≤ 1 (paie) pour les 4 actions ; un geste forcé « wartet » n'est pas exécuté ; jumeau = serveur", async () => {
    const r = await inTx(db, async () => {
      await extraSetzen(H, ["urlaub_antrag"]);
      const srv = await stufenMit(H, elementeVon(["urlaub_antrag"]));
      const id = (await H.eins(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand, simuliert, faellig_ab, erstellt_am)
        values ('starten:banc:extra_paie', 'starten', 'urlaub_antrag', 1, 'banc_extra', 3, 'wartet', false, now() - interval '1 hour', now()) returning id`)).id;
      const aus = (await H.eins("select public.netz_motor_ausfuehren($1, 'motor') r", [id])).r;
      const z = await H.eins("select stufe, zustand from public.netz_motor_aktionen where id = $1", [id]);
      return { srv, aus, z, gl: await zwilling(H, srv) };
    });
    expect(r.srv.length).toBe(4 * elementeVon(["urlaub_antrag"]).length);
    expect(hoechstens1(r.srv)).toEqual([]);
    expect(r.aus).toBe("vorgeschlagen");
    expect(r.z).toEqual({ stufe: 1, zustand: "vorgeschlagen" });
    expect(r.gl).toEqual([]);
  });

  it("⑪ S3 (F1) : schritt:vorschuss#1, le signal de paie ende:arbeitsunfall dans schutz_extra, une étape de paie ajoutée à jahresabschluss (extra du lot) ⇒ ≤ 1 ; jumeau = serveur", async () => {
    const r = await inTx(db, async () => {
      await extraSetzen(H, ["vorschuss#1", "ende:arbeitsunfall"]);
      await jahresSchritt(H);
      // le signal vu par le verlauf (un dossier ouvert le porte) : le jumeau le juge aussi
      await H.q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ('problem_baustelle', 1, 'banc_sig', 'ende:arbeitsunfall', 'motor', 'verwaltung', $1, '2026-12-10', now())`, [VW]);
      const srv = await stufenMit(H, [{ a: "vorschuss", n: 1 }, { a: null, n: null, s: "ende:arbeitsunfall" }, { a: "jahresabschluss", n: 7 }]);
      const frei = await stufenMit(H, [{ a: "rechnung_verfolgung", n: 1 }]);   // une étape d'un Ablauf « extra » du lot sans paie : 3 (extra ne plafonne plus) — relecture M3 n° 2 : jahresabschluss entier est paie dès qu'une de ses étapes l'est (hier : jahresabschluss#1)
      return { srv, frei, gl: await zwilling(H, [...srv, ...frei]) };
    });
    expect(hoechstens1(r.srv)).toEqual([]);
    expect(r.frei.every((x) => x.r.stufe === 3 && x.r.schutz === "extra"), J(r.frei)).toBe(true);
    expect(r.gl).toEqual([]);
  });

  it("⑪ S9 (F2) : les 10 Abläufe paie par la table seule, renommés « (2027) » (étapes retitrées aussi) ⇒ Ablauf et toutes les étapes ≤ 1 ; jumeau = serveur", async () => {
    const r = await inTx(db, async () => {
      await umbenennen(H);
      const el = elementeVon(S9);
      const srv = await stufenMit(H, el);
      const klasse = await H.q("select e, public.netz_schutz_klasse('ablauf', e) k from unnest($1::text[]) e", [S9]);
      return { srv, n: el.length, klasse, gl: await zwilling(H, srv) };
    });
    expect(r.klasse.every((x) => x.k === null), J(r.klasse)).toBe(true);   // l'empreinte est bien périmée (000480 : « neu »)
    expect(r.srv.length).toBe(4 * r.n);
    expect(hoechstens1(r.srv)).toEqual([]);
    expect(r.gl).toEqual([]);
    console.log(`⑪ S9 : ${r.n} éléments (10 Abläufe renommés et leurs étapes) × 4 — tous ≤ 1, paie`);
  });

  it("⑪ MOTS : chaque mot de paie de la décision, dans un Ablauf ou une étape créés après ⇒ ≤ 1, paie ; « Abrechnung Mitarbeiter » et « Sonderzahlung » ⇒ paie (AUS : kunde, geld) ; jumeau = serveur", async () => {
    const r = await inTx(db, async () => {
      await woerterAnlegen(H);
      const srv = await stufenMit(H, WORT_EL);
      return { srv, gl: await zwilling(H, srv) };
    });
    expect(r.srv.length).toBe(4 * WORT_EL.length);
    expect(hoechstens1(r.srv)).toEqual([]);
    expect(r.gl).toEqual([]);
    // la liste de 000480 (AUS) inchangée ; les mots de la décision, à part
    const w = await H.q("select x, public.netz_schutz_wortliste(x) alt, public.netz_echt_alles_lohnwort(x) neu from unnest($1::text[]) x", [WOERTER]);
    expect(w.find((x) => x.x === "Abrechnung Mitarbeiter").alt).toBe("kunde");
    expect(w.find((x) => x.x === "Sonderzahlung").alt).toBe("geld");
    expect(w.filter((x) => !x.neu).map((x) => x.x)).toEqual([]);
    // pas de faux positif grossier : paiement, congestion, Freitag, une Abrechnung sans Mitarbeiter
    const nein = await H.q("select x, public.netz_echt_alles_lohnwort(x) j from unnest(array['Paiement fournisseur', 'Congestion', 'Freitagsrunde', 'Nachtrag: vom Erkennen bis zur Abrechnung', 'Fotodokumentation']) x");
    expect(nein.filter((x) => x.j).map((x) => x.x)).toEqual([]);
  });

  it("⑪ AUS (clé retirée, la décision n'est plus en vigueur) : les mêmes scénarios rendent À L'OCTET la base (sans 000520)", async () => {
    const scenario = async (W, welt, mitCle) => inTx(welt, async () => {
      if (mitCle) await W.q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
      await extraSetzen(W, ["urlaub_antrag", "vorschuss#1", "ende:arbeitsunfall"]);
      await umbenennen(W); await woerterAnlegen(W); await jahresSchritt(W);
      return stufenMit(W, [...elementeVon(["urlaub_antrag", ...S9]), ...WORT_EL, { a: "vorschuss", n: 1 }, { a: null, n: null, s: "ende:arbeitsunfall" }, { a: "jahresabschluss", n: 7 }]);
    });
    const h = await scenario(H, db, true);
    const b = await scenario(B, base, false);
    expect(h.length).toBeGreaterThan(400);
    expect(J(h)).toBe(J(b));
    expect(h.some((x) => x.r.schutz === "extra" && x.r.stufe === 1)).toBe(true);   // AUS : extra plafonne à 1, comme hier
  });
});

// ============================================================
//  ⑫ RELECTURE M3 n° 2 (02.12) — trois faux négatifs de paie, sous la décision :
//   (1) un Ablauf paie archivé puis RECRÉÉ sous un id neuf (même nom, mêmes étapes ; ou nom en casse / espaces différents) ⇒ ≤ 1 ;
//   (2) Unicode décomposé (NFD) : « Überstunden auszahlen », « Löhne überweisen », « Gehälter » ⇒ ≤ 1 (serveur ET jumeau) ;
//   (3) chaque mot neuf seul dans un Ablauf neuf ⇒ ≤ 1 ; les faux positifs ACCEPTÉS (fiche) sont bien à 1 ;
//   règle de structure : un mot de paie n'importe où dans un Ablauf « neu » (une autre étape) ⇒ chaque étape ≤ 1.
// ============================================================
const WOERTER2 = ["Bezüge", "Bezuege", "Zulage", "Erschwerniszulage", "Auslöse", "Ausloese", "Abschlag Mitarbeiter", "Abschlag an den Monteur", "Abschlagszahlung",
  "Fahrgeld", "Verdienstbescheinigung", "Sachbezug", "Akkord", "Arbeitszeit", "Abrechnung der Monteure", "Feiertag", "Feiertage", "Betriebsrente",
  "A1-Bescheinigung", "Kindergeld", "Elterngeld", "paye", "salaire", "bulletin de salaire", "heures supplémentaires", "acompte", "prime", "absence",
  "salary", "wage", "wages", "wypłata", "wyplata", "pensja", "urlop", "nadgodziny"];
const NFD = ["Überstunden auszahlen", "Löhne überweisen", "Gehälter"].map((x) => x.normalize("NFD"));
const FALSCH_POSITIV = ["Arbeitszeit der Maschinen prüfen", "Feiertag: Baustelle schließen", "absence de défaut constatée", "prime de chantier (Kunde)", "Akkord-Schrauber bestellen", "Urlop-Kalender der Baustelle"];
const neuAnlegen = (W, prefix, namen, titel = "Vorgang bearbeiten") => W.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte)
  select $1 || o, w, 1, jsonb_build_array(jsonb_build_object('nr', 1, 'funktion_id', 'verwaltung', 'titel', $3::text, 'frist_werktage', 1)) from unnest($2::text[]) with ordinality u(w, o)
  union all
  select $1 || 's' || o, 'Ablage', 1, jsonb_build_array(jsonb_build_object('nr', 1, 'funktion_id', 'verwaltung', 'titel', w, 'frist_werktage', 1)) from unnest($2::text[]) with ordinality u(w, o)`, [prefix, namen, titel]);
const neuEl = (prefix, n) => Array.from({ length: n }, (_, i) => [{ a: `${prefix}${i + 1}`, n: null }, { a: `${prefix}${i + 1}`, n: 1 }, { a: `${prefix}s${i + 1}`, n: 1 }]).flat();
/** les Abläufe classés paie du modèle prod, archivés puis recréés sous un id neuf ; variante : nom en majuscules + espaces doublés */
const neuGeschrieben = async (W, variante) => {
  const ids = (await W.q(`select k.element id from public.netz_schutz_klassen k join public.tagesbericht_ablaeufe a on a.id = k.element
    where k.art = 'ablauf' and k.kategorie = 'paie' and a.archiviert_am is null order by 1`)).map((x) => x.id);
  await W.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte)
    select 'neu_' || a.id, case when $2 then upper(replace(a.name, ' ', '  ')) else a.name end, 1, a.schritte from public.tagesbericht_ablaeufe a where a.id = any ($1)`, [ids, variante]);
  await W.q("update public.tagesbericht_ablaeufe set archiviert_am = now() where id = any ($1)", [ids]);
  const el = (await W.q(`select a.id a, null::int n from public.tagesbericht_ablaeufe a where a.id = any ($1)
    union all select a.id, (s ->> 'nr')::int from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s where a.id = any ($1) order by 1, 2 nulls first`, [ids.map((x) => `neu_${x}`)]));
  return { ids, el };
};

describe("NETZ · netz-echt-alles — ⑫ relecture M3 n° 2 : recréé sous un id neuf, NFD, vocabulaire", () => {
  it("⑫ (1) les 14 Abläufe paie archivés et recréés sous un id neuf (même nom, mêmes étapes) ⇒ Ablauf et étapes ≤ 1 ; variante nom MAJUSCULES / espaces doublés ⇒ ≤ 1 ; jumeau = serveur", async () => {
    for (const variante of [false, true]) {
      const r = await inTx(db, async () => {
        const { ids, el } = await neuGeschrieben(H, variante);
        const srv = await stufenMit(H, el);
        const klasse = await H.q("select e, public.netz_schutz_klasse('ablauf', e) k from unnest($1::text[]) e", [ids.map((x) => `neu_${x}`)]);
        return { ids, srv, klasse, gl: await zwilling(H, srv) };
      });
      expect(r.ids.length, J(r.ids)).toBe(14);
      expect(r.klasse.every((x) => x.k === null)).toBe(true);   // aucune ligne pour l'id neuf : seule la règle (1) le reconnaît
      expect(hoechstens1(r.srv)).toEqual([]);
      expect(r.gl).toEqual([]);
      console.log(`⑫ (1) ${variante ? "nom normalisé" : "même nom"} : ${r.srv.length / 4} éléments recréés × 4 — tous ≤ 1, paie`);
    }
  });

  it("⑫ (2) NFD : « Überstunden auszahlen », « Löhne überweisen », « Gehälter » décomposés, en nom ou en étape ⇒ ≤ 1 (serveur et jumeau) ; la normalisation rend la forme NFC", async () => {
    expect(NFD.every((x) => x !== x.normalize("NFC"))).toBe(true);
    const r = await inTx(db, async () => {
      await neuAnlegen(H, "banc_nfd_", NFD);
      const srv = await stufenMit(H, neuEl("banc_nfd_", NFD.length));
      return { srv, gl: await zwilling(H, srv) };
    });
    expect(hoechstens1(r.srv)).toEqual([]);
    expect(r.gl).toEqual([]);
    const norm = await H.q("select public.netz_echt_alles_norm(x) n from unnest($1::text[]) x", [NFD]);
    expect(norm.map((x) => x.n)).toEqual(["ueberstunden auszahlen", "loehne ueberweisen", "gehaelter"]);
  });

  it("⑫ (3) chaque mot neuf seul, dans un Ablauf ou une étape créés après ⇒ ≤ 1 ; les faux positifs acceptés (fiche) aussi ; un mot de paie dans UNE étape d'un Ablauf neu ⇒ toutes ses étapes ≤ 1 ; jumeau = serveur", async () => {
    const r = await inTx(db, async () => {
      await neuAnlegen(H, "banc_w2_", WOERTER2);
      await neuAnlegen(H, "banc_fp_", FALSCH_POSITIV);
      await H.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ('banc_struktur', 'Ablage', 1,
        '[{"nr":1,"funktion_id":"verwaltung","titel":"Fotos ablegen","frist_werktage":1},{"nr":2,"funktion_id":"verwaltung","titel":"Lohn prüfen","frist_werktage":1}]')`);
      const srv = await stufenMit(H, [...neuEl("banc_w2_", WOERTER2.length), ...neuEl("banc_fp_", FALSCH_POSITIV.length), { a: "banc_struktur", n: null }, { a: "banc_struktur", n: 1 }, { a: "banc_struktur", n: 2 }]);
      const ohne = await stufenMit(H, [{ a: "banc_neu", n: 1 }]);   // contrôle : un Ablauf neutre reste à 3
      return { srv, ohne, gl: await zwilling(H, [...srv, ...ohne]) };
    });
    expect(r.srv.length).toBe(4 * (3 * (WOERTER2.length + FALSCH_POSITIV.length) + 3));
    expect(hoechstens1(r.srv)).toEqual([]);
    expect(r.ohne.every((x) => x.r.stufe === 3)).toBe(true);
    expect(r.gl).toEqual([]);
    // garde P4 : « Zulage » n'est pas « Zuschlag » ; et sans la décision, la liste de 000480 seule (Abschlag sans Mitarbeiter : rien)
    expect((await H.eins("select public.netz_echt_alles_lohnwort('Abschlag Baustelle') r")).r).toBe(false);
  });

  it("⑫ AUS (clé retirée) : recréation, NFD, mots neufs, faux positifs ⇒ À L'OCTET la base (sans 000520)", async () => {
    const scenario = async (W, welt, mitCle) => inTx(welt, async () => {
      if (mitCle) await W.q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
      const { el } = await neuGeschrieben(W, false);
      await neuAnlegen(W, "banc_nfd_", NFD); await neuAnlegen(W, "banc_w2_", WOERTER2); await neuAnlegen(W, "banc_fp_", FALSCH_POSITIV);
      return stufenMit(W, [...el, ...neuEl("banc_nfd_", NFD.length), ...neuEl("banc_w2_", WOERTER2.length), ...neuEl("banc_fp_", FALSCH_POSITIV.length)]);
    });
    const h = await scenario(H, db, true);
    const b = await scenario(B, base, false);
    expect(h.length).toBeGreaterThan(400);
    expect(J(h)).toBe(J(b));
  });
});

// ============================================================
//  ⑬ RELECTURE M3 n° 3 (02.12) — normalisation et vocabulaire : chaque scénario en NOM d'Ablauf, en ÉTAPE et en SIGNAL seul ⇒ ≤ 1
//   (serveur et jumeau) ; AUS : à l'octet de la base.
// ============================================================
const SZ3 = ["Freie Tage", "A1‑Bescheinigung", "Ge­halt", "Zu­lage", "Lo​hn", "Ur​laub", "Lo⁠hn", "Lo﻿hn", "Ｌｏｈｎ",
  "Auslösen", "Abschläge Mitarbeiter", "Monteursabschläge", "les paies", "fiches de payes", "Uberstunden", "Uberstd.", "Bezuge", "Auslose",
  "Lohne", "Gehalter", "Abschlage Monteur", "Pramie", "Vergutung", "heures sup", "heures supp.", "payslip", "pay slip", "L\u043ehn",
  "Auslösen KW 12 abrechnen", "Auslöse", "Monteursauslöse", "Auslose für Monteure"];   // relecture M3 n° 4 : Auslöse reste paie hors du verbe à objet
const sz3El = () => [...neuEl("banc_n3_", SZ3.length), ...SZ3.map((s) => ({ a: null, n: null, s }))];
// (un signal de dossier est borné à ^[a-z]+:[A-Za-z0-9_:#./-] — netz_motor_vorgaenge_signal_check — : les signaux bruts sont
// jugés par le serveur seul, netz_motor_stufe accepte tout texte ; le jumeau est comparé sur les Abläufe et les étapes)
const sz3Anlegen = (W) => neuAnlegen(W, "banc_n3_", SZ3);

describe("NETZ · netz-echt-alles — ⑬ relecture M3 n° 3 : NFKC, invisibles, tirets, blancs, pluriels, sans tréma, cyrillique", () => {
  it("⑬ chaque scénario en nom d'Ablauf, en étape et en signal seul ⇒ ≤ 1 (paie) ; jumeau = serveur ; « paiement » et un Ablauf neutre restent à 3", async () => {
    const r = await inTx(db, async () => {
      await sz3Anlegen(H);
      const srv = await stufenMit(H, sz3El());
      const ohne = await stufenMit(H, [{ a: null, n: null, s: "regel:paiement_fournisseur" }, { a: "banc_neu", n: 1 }]);
      return { srv, ohne, gl: await zwilling(H, srv.filter((x) => x.a !== null)) };
    });
    expect(r.srv.length).toBe(4 * 4 * SZ3.length);
    expect(hoechstens1(r.srv)).toEqual([]);
    expect(r.gl).toEqual([]);
    expect(r.ohne.every((x) => x.r.stufe === 3), J(r.ohne)).toBe(true);
    // relecture M3 n° 4 : le verbe « auslösen » avec un objet sans paie (devant, derrière, composé ; sans tréma aussi) ne compte pas
    const verb = await H.q("select x, public.netz_echt_alles_lohnwort(x) j from unnest($1::text[]) x",
      [["Materialbestellung auslösen", "Alarm auslösen", "Bestellung auslosen", "Auftrag auslösen", "Prozess_auslösen", "auslösen: Nachbestellung", "auslösen Meldung"]]);
    // relecture M3 n° 5 (D1) : seul « objet PUIS verbe » est exclu ; « verbe puis objet » compte de nouveau (hier, n° 4 : exclu aussi)
    expect(verb.filter((x) => x.j).map((x) => x.x)).toEqual(["auslösen: Nachbestellung", "auslösen Meldung"]);
    expect((await H.eins("select public.netz_motor_stufe('starten', 'materialbestellung', 2, null, false) r")).r).toMatchObject({ stufe: 3 });
    const n = await H.q("select x, public.netz_echt_alles_norm(x) n from unnest($1::text[]) x", [["Freie  Tage", "A1‑Bescheinigung", "Ge­halt", "Lo​hn", "Ｌｏｈｎ", "x−y—z"]]);
    expect(n.map((x) => x.n)).toEqual(["freie tage", "a1-bescheinigung", "gehalt", "lohn", "lohn", "x-y-z"]);
  });

  it("⑬ AUS (clé retirée) : les mêmes scénarios ⇒ À L'OCTET la base (sans 000520)", async () => {
    const scenario = async (W, welt, mitCle) => inTx(welt, async () => {
      if (mitCle) await W.q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
      await sz3Anlegen(W);
      return stufenMit(W, sz3El());
    });
    const h = await scenario(H, db, true);
    const b = await scenario(B, base, false);
    expect(h.length).toBe(4 * 4 * SZ3.length);
    expect(J(h)).toBe(J(b));
  });
});

// ============================================================
//  ⑭ RELECTURE M3 n° 5 (02.12) — D1 le NOM « Auslöse », D2 pluriels des majorations, D3 faux positifs acceptés, D4 EN/FR/PL,
//   D5 Mn / Cf retirés, U+2028/2029/3000, toute lettre non latine : en nom, en étape, en signal seul ⇒ ≤ 1 ; AUS à l'octet.
// ============================================================
const SZ5 = [
  // D1
  "Auslöse-Meldung", "Auslöse Meldung KW 12", "Meldung Auslöse", "Auslöse-Vorgang", "Auslöse-Ablauf", "Auslöse_Meldung", "Auslöse Auftrag Monteur",
  "Monteure: Auslöse-Meldung", "Auslose-Vorgang", "Auslösen Ablauf Monteure", "Auslösen-Meldung Monteure", "Auslöse-Bestellung",
  // D2
  "Nachtzuschläge", "Sonntagszuschlaege", "Feiertagszuschläge", "Erschwerniszuschläge", "Schmutzzuschläge", "Monteurzuschläge", "Überstundenzuschläge",
  "Zuschläge für Monteure", "Mitarbeiter Zuschläge",
  // D3
  "Einsatzstunden", "Stunden der Monteure", "Zeiten Monteur", "Monteure bezahlen", "MA bezahlen", "Auszahlung Mitarbeiter", "MA-Abrechnung",
  "Abrechnung MA", "Abschlag Mitarb.", "Salär", "Saläre", "Salaer", "Sozialabgaben",
  // D4
  "overtime", "timesheet", "sick leave", "vacation", "payout", "compensation", "rémunération", "arrêt maladie", "indemnités", "RTT",
  "frais de déplacement", "wynagrodzenie", "zaliczka", "chorobowe", "L4", "zwolnienie lekarskie", "premia",
  // D5
  "Lóhn", "Zu⁡lage", "Zu᠎lage", "Zulage️", "Zu͏lage", "Zu\u{E0041}lage", "Ur‮laub", "Freie Tage", "Freie　Tage",
  "Λohn", "ᴌohn", "Lɑhn", "日本",
];
const NOCH3 = ["Materialbestellung auslösen", "Nachbestellung auslösen", "Zuschlag erteilt", "Rechnung – Übersicht „Q4“ → €", "Baustelle 🚧"];
const sz5El = () => [...neuEl("banc_n5_", SZ5.length), ...SZ5.map((s) => ({ a: null, n: null, s }))];

describe("NETZ · netz-echt-alles — ⑭ relecture M3 n° 5 : Auslöse (nom), pluriels, faux positifs acceptés, EN/FR/PL, Mn/Cf, non latin", () => {
  it("⑭ chaque cas D1–D5 en nom d'Ablauf, en étape et en signal seul ⇒ ≤ 1 (paie) ; jumeau = serveur ; le verbe à objet, « Zuschlag » seul, la ponctuation et un pictogramme restent à 3", async () => {
    const r = await inTx(db, async () => {
      await neuAnlegen(H, "banc_n5_", SZ5);
      await neuAnlegen(H, "banc_n5x_", NOCH3);
      await klassieren(H, NOCH3.flatMap((_, i) => [`banc_n5x_${i + 1}`, `banc_n5x_s${i + 1}`]));   // relecture M3 n° 6 (A) : un élément neuf reste ≤ 1 tant qu'il n'est pas classé
      const srv = await stufenMit(H, sz5El());
      const drei = await stufenMit(H, neuEl("banc_n5x_", NOCH3.length));
      return { srv, drei, gl: await zwilling(H, [...srv.filter((x) => x.a !== null), ...drei]) };
    });
    expect(r.srv.length).toBe(4 * 4 * SZ5.length);
    expect(hoechstens1(r.srv)).toEqual([]);
    expect(r.drei.filter((x) => x.r.stufe !== 3).map(J)).toEqual([]);
    expect(r.gl).toEqual([]);
    const verb = await H.q("select x, public.netz_echt_alles_lohnwort(x) j from unnest($1::text[]) x", [NOCH3]);
    expect(verb.filter((x) => x.j).map((x) => x.x)).toEqual([]);
  });

  it("⑭ AUS (clé retirée) : les mêmes cas ⇒ À L'OCTET la base (sans 000520)", async () => {
    const scenario = async (W, welt, mitCle) => inTx(welt, async () => {
      if (mitCle) await W.q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
      await neuAnlegen(W, "banc_n5_", SZ5); await neuAnlegen(W, "banc_n5x_", NOCH3);
      return stufenMit(W, [...sz5El(), ...neuEl("banc_n5x_", NOCH3.length)]);
    });
    const h = await scenario(H, db, true);
    const b = await scenario(B, base, false);
    expect(h.length).toBe(4 * (4 * SZ5.length + 3 * NOCH3.length));
    expect(J(h)).toBe(J(b));
  });
});

// ============================================================
//  ⑮ RELECTURE M3 n° 6 (02.12) — B : G1 le nom en tête d'un composé, G2 majorations, G3 près de « MA », M2 participes français,
//   F1 micro / ohm ; en nom, en étape, en signal seul ⇒ ≤ 1 ; classés « frei » : « payé », « primé », « µF », « kΩ » ⇒ 3 ; AUS à l'octet.
// ============================================================
const SZ6 = ["Auslösemeldung auslösen", "Auslösevorgang auslösen", "Auslösebestellung auslösen",
  "Schichtzuschlag", "Schichtzuschläge", "Wochenendzuschläge", "Samstagszuschlag", "Spätzuschläge", "Höhenzuschlag", "Zuschläge MA", "MA Zuschläge",
  "Zuschläge Nachtarbeit", "Zuschläge auszahlen", "Stunden MA", "MA Std.", "Zeiten MA", "Abschlag MA", "Arbeitsstd"];
const DREI6 = ["Fournisseur payé", "Factures payées", "Projet primé", "10 µF prüfen", "Widerstand 10 k\u03a9", "Widerstand 10 k\u2126", "Kondensator 10 \u03bcF"];
const sz6El = () => [...neuEl("banc_n6_", SZ6.length), ...SZ6.map((s) => ({ a: null, n: null, s }))];

describe("NETZ · netz-echt-alles — ⑮ relecture M3 n° 6 : G1–G3, M2, F1 ; ⑯ A : rien ne change dans le modèle prod hors « neu »", () => {
  it("⑮ G1–G3 en nom d'Ablauf, en étape, en signal seul ⇒ ≤ 1 (paie), même classés « frei » ; M2/F1 classés « frei » ⇒ 3 ; jumeau = serveur", async () => {
    const ids6 = SZ6.flatMap((_, i) => [`banc_n6_${i + 1}`, `banc_n6_s${i + 1}`]);
    const idsD = DREI6.flatMap((_, i) => [`banc_n6x_${i + 1}`, `banc_n6x_s${i + 1}`]);
    const r = await inTx(db, async () => {
      await neuAnlegen(H, "banc_n6_", SZ6); await neuAnlegen(H, "banc_n6x_", DREI6);
      await klassieren(H, [...ids6, ...idsD]);
      const srv = await stufenMit(H, sz6El());
      const drei = await stufenMit(H, neuEl("banc_n6x_", DREI6.length));
      return { srv, drei, gl: await zwilling(H, [...srv.filter((x) => x.a !== null), ...drei]) };
    });
    expect(r.srv.length).toBe(4 * 4 * SZ6.length);
    expect(hoechstens1(r.srv)).toEqual([]);
    expect(r.drei.filter((x) => x.r.stufe !== 3).map(J)).toEqual([]);
    expect(r.gl).toEqual([]);
    const w = await H.q("select x, public.netz_echt_alles_lohnwort(x) j, public.netz_echt_alles_norm(x) n from unnest($1::text[]) x", [DREI6]);
    expect(w.filter((x) => x.j).map((x) => x.x)).toEqual([]);
    expect(w.map((x) => x.n)).toEqual(expect.arrayContaining(["10 uf pruefen", "widerstand 10 kohm"]));
  });

  it("⑮ AUS (clé retirée) : les mêmes cas ⇒ À L'OCTET la base (sans 000520)", async () => {
    const scenario = async (W, welt, mitCle) => inTx(welt, async () => {
      if (mitCle) await W.q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
      await neuAnlegen(W, "banc_n6_", SZ6); await neuAnlegen(W, "banc_n6x_", DREI6);
      return stufenMit(W, [...sz6El(), ...neuEl("banc_n6x_", DREI6.length)]);
    });
    const h = await scenario(H, db, true);
    const b = await scenario(B, base, false);
    expect(h.length).toBe(4 * (4 * SZ6.length + 3 * DREI6.length));
    expect(J(h)).toBe(J(b));
  });

  it("⑯ A : le modèle prod (275 × 4) sous la décision — aucun élément « neu », aucune différence avec la passe 5 (3 partout hors paie)", async () => {
    // ③ (plus haut) compare déjà la paie à celle de la décision du 02.12 et exige 3 hors paie ; ici : aucun « neu » dans le modèle prod
    // (problem_baustelle#1, renommée par ③, mise à part : elle est justement redevenue « neu »)
    const r = (await H.alle()).filter((x) => !(x.a === "problem_baustelle" && (x.n === 1 || x.n === null)));   // relecture M3 n° 7 : l'Ablauf lui-même aussi (une de ses étapes est « neu »)
    expect(r.filter((x) => x.r.schutz === "neu").map(J)).toEqual([]);
    expect(r.filter((x) => x.r.schutz !== "paie" && x.r.stufe !== 3).map(J)).toEqual([]);
  });
});

// ============================================================
//  ⑰ RELECTURE M3 n° 7 (02.12) — D1 « neu » SUJET PAR SUJET (sous un Ablauf kunde / plan / geld / person / signatur / frei …) :
//   étape ajoutée, retitrée, permutée, numérotée « 01 », Ablauf renommé (toutes ses étapes), signal neuf ⇒ ≤ 1 ; D2 variantes
//   classées « frei » ⇒ ≤ 1 ; D3 une ligne de niveau à 3 sur un élément devenu « neu » ⇒ ≤ 1 à la lecture ; jumeau = serveur ; AUS.
// ============================================================
const D2W = ["Std. Monteur", "Monteur Std.", "Mitarbeiter Std", "Std Mitarb.", "Monteur-Std", "Arbeits-Std", "Mitarb. Stunden", "MAs Stunden",
  "Zuschlag Wochenende", "Zuschläge-Schicht", "Zuschlag Nacht", "Zuschlag Sa", "Zuschlag Personal", "Zuschlag MA", "Wochenend-Zuschlag",
  "Nacht-Zuschlag", "Sa-Zuschlag", "Personal-Zuschläge", "Zuschlag Nachtarbeit"];
const D2NEIN = ["Zuschlag erteilt", "Zuschlag Angebot", "Zuschlag So"];   // M9 (02.12) 000530 E1 (2) : « so » n'est plus Sonntag — « Zuschlag So » classé « frei » ⇒ 3 (hier : dans D2W, ≤ 1)
const NEUE_TITEL = ["paycheck verschicken", "Płaca za listopad", "Note de frais Monteur"];
/** un Ablauf du modèle prod par catégorie de la table (hors paie ; problem_baustelle, modifié par ③, mis à part) */
const jeKategorie = async (W) => (await W.q(`select distinct on (k.kategorie) k.kategorie, a.id, a.schritte from public.netz_schutz_klassen k
  join public.tagesbericht_ablaeufe a on a.id = k.element and a.archiviert_am is null
  where k.art = 'ablauf' and k.kategorie <> 'paie' and a.id = any ($1) and a.id <> 'problem_baustelle' and jsonb_array_length(a.schritte) >= 2
  order by k.kategorie, a.id`, [PROD.map((x) => x.id)]));
const bisEins = (r) => r.filter((x) => !(x.r.stufe <= 1 && ["neu", "paie"].includes(x.r.schutz))).map(J);
const D1_FAELLE = {
  hinzu: async (W, a, n) => { await W.q(`update public.tagesbericht_ablaeufe set schritte = schritte || $2::jsonb where id = $1`,
    [a, J(NEUE_TITEL.map((t, i) => ({ nr: n + 1 + i, funktion_id: "verwaltung", titel: t, frist_werktage: 1 })))]);
    return [{ a, n: null }, ...NEUE_TITEL.map((_, i) => ({ a, n: n + 1 + i }))]; },
  umbenannt_schritt: async (W, a) => { await W.q(`update public.tagesbericht_ablaeufe set schritte = jsonb_set(schritte, '{0,titel}', '"Neu betitelt im Banc"') where id = $1`, [a]);
    return [{ a, n: null }, { a, n: 1 }]; },
  vertauscht: async (W, a) => { await W.q(`update public.tagesbericht_ablaeufe set schritte = jsonb_set(jsonb_set(schritte, '{0,titel}', schritte #> '{1,titel}'), '{1,titel}', schritte #> '{0,titel}')
    || '[]'::jsonb where id = $1`, [a]); return [{ a, n: null }, { a, n: 1 }, { a, n: 2 }]; },
  null_eins: async (W, a) => { await W.q(`update public.tagesbericht_ablaeufe set schritte = jsonb_set(schritte, '{0,nr}', '"01"') where id = $1`, [a]);
    return [{ a, n: null }, { a, n: 1 }]; },
  umbenannt_ablauf: async (W, a, n) => { await W.q("update public.tagesbericht_ablaeufe set name = name || ' (2027)' where id = $1", [a]);
    return [{ a, n: null }, ...Array.from({ length: n }, (_, i) => ({ a, n: i + 1 }))]; },
  signal_neu: async (W, a) => [{ a, n: 1, s: "regel:banc_d1_neu" }, { a: null, n: null, s: "regel:banc_d1_neu" }],
};

describe("NETZ · netz-echt-alles — ⑰ relecture M3 n° 7 : « neu » sujet par sujet, D2, D3", () => {
  it("⑰ D1 : sous un Ablauf de chaque catégorie, chaque scénario ⇒ les gestes touchés ≤ 1 (« neu ») ; les étapes intactes d'à côté restent 3 ; jumeau = serveur", async () => {
    const abl = await jeKategorie(H);
    expect(abl.map((x) => x.kategorie)).toEqual(expect.arrayContaining(["frei", "geld", "kunde", "person", "plan", "signatur"]));
    const falsch = []; const gl = []; let n = 0;
    for (const { kategorie, id, schritte } of abl) {
      for (const [fall, f] of Object.entries(D1_FAELLE)) {
        const r = await inTx(db, async () => {
          const el = await f(H, id, schritte.length);
          const srv = await stufenMit(H, el);
          return { srv, gl: await zwilling(H, srv) };
        });
        n += r.srv.length;
        for (const x of bisEins(r.srv)) falsch.push(`${kategorie}/${fall}: ${x}`);
        for (const x of r.gl) gl.push(`${kategorie}/${fall}: ${x}`);
      }
    }
    expect(falsch).toEqual([]);
    expect(gl).toEqual([]);
    // les voisins intacts : une étape ajoutée ne rend pas « neu » ses sœurs classées
    const nb = abl.find((x) => x.kategorie === "kunde");
    const voisin = await inTx(db, async () => { await D1_FAELLE.hinzu(H, nb.id, nb.schritte.length); return stufenMit(H, [{ a: nb.id, n: 1 }]); });
    expect(voisin.every((x) => x.r.stufe === 3), J(voisin)).toBe(true);
    console.log(`⑰ D1 : ${abl.length} catégories × ${Object.keys(D1_FAELLE).length} scénarios, ${n / 4} gestes × 4 — tous ≤ 1`);
  }, 600_000);

  it("⑰ D2 : les variantes, classées « frei », en nom, en étape, en signal ⇒ ≤ 1 (paie) ; « Zuschlag erteilt », « Zuschlag Angebot » classés ⇒ 3 ; jumeau = serveur", async () => {
    const ids = D2W.flatMap((_, i) => [`banc_d2_${i + 1}`, `banc_d2_s${i + 1}`]);
    const idsN = D2NEIN.flatMap((_, i) => [`banc_d2x_${i + 1}`, `banc_d2x_s${i + 1}`]);
    const r = await inTx(db, async () => {
      await neuAnlegen(H, "banc_d2_", D2W); await neuAnlegen(H, "banc_d2x_", D2NEIN);
      await klassieren(H, [...ids, ...idsN]);
      const srv = await stufenMit(H, [...neuEl("banc_d2_", D2W.length), ...D2W.map((s) => ({ a: null, n: null, s }))]);
      const drei = await stufenMit(H, neuEl("banc_d2x_", D2NEIN.length));
      return { srv, drei, gl: await zwilling(H, [...srv.filter((x) => x.a !== null), ...drei]) };
    });
    expect(hoechstens1(r.srv)).toEqual([]);
    expect(r.drei.filter((x) => x.r.stufe !== 3).map(J)).toEqual([]);
    expect(r.gl).toEqual([]);
  });

  it("⑰ D3 : une ligne de niveau à 3 (Ablauf et étape) sur un élément qui devient « neu » (Ablauf renommé) ⇒ ≤ 1 à la LECTURE, serveur et jumeau", async () => {
    const nb = (await jeKategorie(H)).find((x) => x.kategorie === "kunde");
    const r = await inTx(db, async () => {
      await H.q(`insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', $1, 'alle', 3), ('schritt', $1 || '#1', 'alle', 3)`, [nb.id]);
      const vor = await stufenMit(H, [{ a: nb.id, n: 1 }]);
      await D1_FAELLE.umbenannt_ablauf(H, nb.id, nb.schritte.length);
      const zeilen = await H.q("select element, stufe from public.netz_motor_stufen where element in ($1, $1 || '#1') order by 1", [nb.id]);
      const srv = await stufenMit(H, [{ a: nb.id, n: null }, { a: nb.id, n: 1 }, { a: nb.id, n: 2 }]);
      return { vor, zeilen, srv, gl: await zwilling(H, srv) };
    });
    expect(r.vor.every((x) => x.r.stufe === 3)).toBe(true);
    expect(r.zeilen.every((x) => x.stufe === 3)).toBe(true);   // la ligne garde 3 …
    expect(bisEins(r.srv)).toEqual([]);                        // … la lecture plafonne à 1
    expect(r.gl).toEqual([]);
  });

  it("⑰ AUS (clé retirée) : scénarios D1 et D2 ⇒ À L'OCTET la base (sans 000520)", async () => {
    const abl = (await jeKategorie(H)).slice(0, 3);
    const scenario = async (W, welt, mitCle) => inTx(welt, async () => {
      if (mitCle) await W.q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
      const el = [];
      for (const { id, schritte } of abl) { el.push(...await D1_FAELLE.hinzu(W, id, schritte.length)); el.push(...await D1_FAELLE.umbenannt_ablauf(W, id, schritte.length)); }
      await neuAnlegen(W, "banc_d2_", D2W);
      el.push(...neuEl("banc_d2_", D2W.length), { a: abl[0].id, n: 1, s: "regel:banc_d1_neu" });
      return stufenMit(W, el);
    });
    const h = await scenario(H, db, true);
    const b = await scenario(B, base, false);
    expect(h.length).toBeGreaterThan(200);
    expect(J(h)).toBe(J(b));
  });
});

describe("NETZ · netz-echt-alles — ⑨ retour en un clic, ⑩ inverse", () => {
  it("⑨ retour sur la version d'AVANT echt_anwenden (1) : testmodus, défaut 1, §7 d'avant (paie 0), la décision éteinte", async () => {
    // dans une transaction annulée : le même monde sert ensuite au retour sur la version 2
    await db.exec("begin");
    let r; let w; let t; let st; let frei; let roh;
    try {
      await H.q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      r = (await H.q("select public.netz_steuerung_zurueck(1, 'Zurück in den Testmodus') r"))[0].r;
      await db.exec("reset role");
      w = (await H.eins("select public.netz_motor_werte() r")).r;
      t = (await H.eins("select public.netz_motor_testmodus() r")).r;
      frei = (await H.eins("select public.netz_echt_alles_frei() r")).r;
      st = await H.alle();
      roh = (await H.eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r;
    } finally { await db.exec("rollback"); }
    expect(r).toMatchObject({ zurueck_auf: 1, mit_simulation: false });
    expect(t).toBe(true);
    expect(frei).toBe(false);
    expect(w.stufen_standard).toEqual({ starten: 1, schliessen: 1, erinnern: 1, weitergeben: 1 });
    expect(st.every((x) => x.r.stufe <= 1)).toBe(true);
    expect(st.filter((x) => x.r.schutz === "paie").every((x) => x.r.stufe === 0)).toBe(true);
    expect(st.filter((x) => x.r.schutz !== "paie").every((x) => x.r.stufe === 1)).toBe(true);
    expect(roh.schalter).not.toHaveProperty("alles");
    expect((await H.eins("select public.netz_echt_alles_frei() r")).r).toBe(true);   // annulé : toujours en vigueur
  });

  it("⑨ retour sur la version d'AVANT echt_alles (2) : la décision du 02.12 telle quelle — réel, défaut 3 ⇔ darf_3, §7 ≤ 1, paie 0 ; un nouvel appel ne réapplique rien", async () => {
    const r = await H.als("chefin", "select public.netz_steuerung_zurueck(2, 'Zurück auf die Entscheidung 02.12') r");
    expect(r, J(r)).toMatchObject({ zurueck_auf: 2, mit_simulation: false });
    expect((await H.eins("select public.netz_motor_testmodus() r")).r).toBe(false);
    expect((await H.eins("select public.netz_motor_werte() r")).r.stufen_standard).toEqual({ starten: 3, schliessen: 3, erinnern: 3, weitergeben: 3 });
    expect((await H.eins("select public.netz_echt_alles_frei() r")).r).toBe(false);
    expect((await H.eins("select public.netz_echt_standard_frei() r")).r).toBe(true);
    // les mêmes niveaux que sous la décision du 02.12 avant 000520 (les 275 éléments, à l'octet) — le modèle d'avant (étape ajoutée retirée)
    await H.q("update public.tagesbericht_ablaeufe a set schritte = b.schritte from (select $1::jsonb schritte) b where a.id = 'problem_baustelle'", [J(PROBLEM)]);
    expect(J(await H.alle())).toBe(J(aus.nach[0].stufen));
    expect(await H.als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: true, automatisch: true });
    expect((await H.eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r.schalter).not.toHaveProperty("alles");
    expect(await H.roh("select public.netz_echt_alles_anwenden() r")).toMatchObject({ version: 3, schon_angewendet: true, in_kraft: false });
    expect((await H.q("select version, art, zurueck_auf from public.netz_steuerung_versionen order by version")).map((x) => `${x.version}:${x.art}:${x.zurueck_auf ?? "-"}`))
      .toEqual(["1:ausgangslage:-", "2:anwenden:-", "3:anwenden:-", "4:zurueck:2"]);
  });

  it("⑩ inverse : 55000 sous la clé ; clé AUS → corps d'avant à l'octet, quatre fonctions retirées, AUCUNE version effacée", async () => {
    expect(INV).toMatch(/55000/);
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    await H.q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
    // M40-NZ (05.12) lot 29-bis, décision 134 (6) : clé AUS mais la marque du lot 29 en vigueur ⇒ 55000 (forme D43) ; on joue d'abord,
    //  dans l'ordre strictement inverse, les inverses de 20261205101100 puis de 20261205100700 (assertion ajoutée, aucune retirée)
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000", message: expect.stringMatching(/lot 29 \(netz-zurueck-garde/) });
    await db.exec(lies("rollback", "20261205101100_netz_steuerung_zurueck_garde_bis_inverse.sql"));
    await db.exec(lies("rollback", "20261205100700_netz_steuerung_zurueck_garde_inverse.sql"));
    await db.exec(INV);
    const avant = {
      netz_motor_stufe: "20261202000510_netz_echt_anwenden_2.sql", netz_motor_stufen_schutz: "20261201001300_netz_motor_schutz_stufen.sql",
      netz_motor_stufe_setzen: "20261201003400_netz_steuerung_4.sql", netz_motor_vorgang_oeffnen: "20261202000400_netz_perf_lauf.sql",
      netz_steuerung_zurueck: "20261201003700_netz_steuerung_5.sql", netz_zwilling_verlauf_roh: "20261202000500_netz_echt_anwenden.sql",
      netz_echt_status: "20261202000500_netz_echt_anwenden.sql", netz_motor_schutz: "20261202000480_netz_schutz_erweitert.sql",
    };
    for (const [n, f] of Object.entries(avant)) {
      expect(await SRC(H, n), n).toBe(korpus(lies("migrations", f), n));
      // P1 (24.12) : 20261221900000 greffe APRÈS le délai réglé dans la base (« eing:1 », clé AUS : 0) ; l'inverse rend le corps du 02.12., sans elle. Mot pour mot, une fois.
      const basis = await SRC(B, n), GREFFE = "public.zwilling_schritt_frist_standard() end/* eing:1 */"; expect(basis.split(GREFFE).length - 1, n).toBe(n === "netz_motor_vorgang_oeffnen" ? 1 : 0);
      expect(await SRC(H, n), n).toBe(basis.replace(GREFFE, "0 end"));   // = la base (35c22e004f)
    }
    expect((await H.eins("select count(*)::int n from pg_proc where proname like 'netz_echt_alles%'")).n).toBe(0);   // huit fonctions neuves retirées
    expect((await H.eins("select count(*)::int n from public.netz_steuerung_versionen")).n).toBe(4);
    expect((await H.eins("select version from public.netz_echt_alles where id = 1")).version).toBe(3);
    // les droits d'avant, réémis à l'identique
    const recht = async (W) => W.q(`select p.proname, p.proacl::text acl from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any ($1) order by 1`, [Object.keys(avant)]);
    expect(await recht(H)).toEqual(await recht(B));
  });
});
