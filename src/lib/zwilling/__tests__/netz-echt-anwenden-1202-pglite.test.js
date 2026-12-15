// ============================================================
//  NETZ — LA DÉCISION ÉCRITE DU 02.12 APPLIQUÉE COMME UNE VERSION (M9, 02.12, lot « netz-echt-anwenden »,
//  20261202000500, clé serveur netz:echt_anwenden_1202). Monde de la matrice RLS (droits de PRODUCTION, toutes les
//  migrations) ; le monde « base » est le même SANS 20261202000500.
//   ① AUS : la porte répond 55000 et n'écrit rien ; niveaux, verlauf, versions À L'OCTET de la base (même un défaut 3
//      écrit en direct reste plafonné à 1, comme hier) ;
//   ② AN + l'appel : une version (wer, grund, simulation_bericht ; aucun uuid de personne) ; le moteur en réel ; Stufe 3
//      pour les SEULS éléments classés « frei » (darf_3 de 20261202000480 ; M9 (02.12) F2, principe M3) ; un élément non
//      classé ou créé APRÈS l'appel reste à 1 (« neu ») jusqu'à son classement « frei » (netz_schutz_einstufen), puis 3 ;
//      §7 ≤ 1 (même classé « frei »), paie 0 ; plafond par personne et jour inchangé ; le jumeau résout les mêmes niveaux ;
//   ③ second appel : rien (même version) ; ④ premiers passages réels : pas de salve (R3a, tranches, plafonds) ;
//   ⑤ netz_steuerung_zurueck : l'état d'avant exactement, en un clic ; un nouvel appel ne réapplique rien ;
//   ⑥ inverse : 55000 sous la clé ou sous un défaut > 1 en vigueur ; corps d'avant à l'octet ; aucune version effacée ;
//   ⑦ gleichlauf : moteur réel et jumeau, sous la décision (AUCUNE ligne de niveau : tout vient du défaut), mêmes gestes.
//  ROUGE sans 20261202000500 (sortir le fichier de l'arbre), VERT avec. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { rejoue, berlinTag, stufeVon, einstellungVon } from "../reglerSimulation.js";

const MIG = "20261202000500_netz_echt_anwenden.sql";
const MIG2 = "20261202000510_netz_echt_anwenden_2.sql";   // M9 (02.12) réserves M3 R2–R4 : la base est aussi sans elle
const MIG3 = "20261202000520_netz_echt_alles.sql";   // M9 (02.12) netz-echt-alles : posée après 000510 (ses corps en partent), la base est aussi sans elle (hier : —)
const lies = (d, f) => {
  const p = path.join(process.cwd(), "supabase", d, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
};
const INV = lies("rollback", "20261202000500_netz_echt_anwenden_inverse.sql");
const INV2 = lies("rollback", "20261202000510_netz_echt_anwenden_2_inverse.sql");
const korpus = (text, name) => {
  const i = text.indexOf(`create or replace function public.${name}(`);
  if (i < 0) return null;
  const a = text.indexOf("as $$", i) + "as $$".length;
  return text.slice(a, text.indexOf("$$;", a));
};

const EL = KONTEN.einsatzleiter.sub;
const VW = KONTEN.teamleiter.sub;
const VT = KONTEN.unterkunft.sub;
const UUID = /[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}/i;
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const TAG = "2026-11-11";
const WER = "Eigentümerin, schriftliche Entscheidung 02.12";
const J = (x) => JSON.stringify(x);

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
  return { q, eins, als, roh, schalter };
};

const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an" };   // l'état de la prod au 02.12 (+ Steuerung, pour le retour en un clic)
const ABL = [
  ["pruefung_folge", "Prüfung", [{ nr: 1, funktion_id: "verwaltung", titel: "Prüfen", frist_werktage: 0 }]],
  ["angebot_kunde", "Angebot an den Kunden", [{ nr: 1, funktion_id: "verwaltung", titel: "Angebot vorbereiten", frist_werktage: 0 }]],
  ["lohn_monat", "Monatsabschluss", [{ nr: 1, funktion_id: "verwaltung", titel: "Abschluss", frist_werktage: 0 }]],
];
async function seed(db, tag = TAG) {
  const { q, schalter } = helfer(db);
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', $1, false)", [tag]);
  await schalter(KEYS);
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null),
    (gen_random_uuid(), $3, 'verwaltung', 'vertretung', '2026-01-01', 1)`, [EL, VW, VT]);
  for (const [id, name, schritte] of ABL) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, name, J(schritte)]);
  }
}
// les éléments jugés : (aktion, ablauf, nr, signal)
const RASTER = (extra = []) => [["pruefung_folge", 1, null], ["pruefung_folge", null, null], ["angebot_kunde", 1, null], ["lohn_monat", 1, null],
  ["unbekannt_spaeter", 1, null], [null, null, "glocke:s98_qe"], ...extra].flatMap(([a, n, s]) => AKT.map((k) => [k, a, n, s]));
const stufen = async (db, raster) => {
  const { q } = helfer(db);
  const out = [];
  for (const [k, a, n, s] of raster) out.push({ k, a, n, s, ...(await q("select public.netz_motor_stufe($1, $2, $3, $4, false) r", [k, a, n, s]))[0].r });
  return out;
};
/** M9 (02.12) F2 : la Leitung classe UN élément par l'écran de 000480 (netz_schutz_einstufen) ; aucune lecture de la table des
 *  classes — la version vient du refus PT409 si l'élément est déjà classé */
const einstufen = async (W, art, element, kategorie = "frei") => {
  const rpc = "select public.netz_schutz_einstufen($1, $2, $3, $4, $5, 'banc netz-echt-anwenden') r";
  let r = await W.als("chefin", rpc, [art, element, kategorie, 0, kategorie === "frei"]);
  const m = typeof r === "string" && r.match(/^PT409 .*Version (\d+)/);
  if (m) r = await W.als("chefin", rpc, [art, element, kategorie, Number(m[1]), kategorie === "frei"]);
  if (typeof r === "string") throw new Error(`einstufen ${art} ${element}: ${r}`);
  return r;
};
const ohneZeit = (x) => JSON.parse(J(x), (k, v) => (["geaendert_am"].includes(k) ? "<zeit>" : v));

// ============================================================ monde principal
let db; let base; let H; let B; let vorher; let antwort;

beforeAll(async () => {
  db = await weltAufbauen();
  base = await weltAufbauen({ ohne: [MIG, MIG2, MIG3, "20261213120000_zwilling_alle_sinne.sql", "20261213122000_rouge_t4_alle_sinne_einmal.sql", "20261214120100_autopilot_netz.sql", "20261214120500_autopilot_glocken.sql", "20261214120600_autopilot_je_bereich.sql", "20261215121500_chiffres_regler_autopilot_einmal.sql", "20261202000530_netz_echt_alles_woerter.sql", "20261204200000_netz_geld_stufe1.sql", "20261204200010_netz_zwilling_verlauf_g2_t0.sql", "20261204200300_netz_paie_schritt.sql", "20261204200310_netz_kunde_stufe3.sql", "20261204200320_netz_stufe3_vorschlag.sql", "20261204200500_netz_verteilung.sql", "20261204201970_netz_geld_stufe_setzen.sql", "20261204201980_netz_verteilung_paie_vorsicht.sql"] });   /* M10-A16b (04.12) intégration 6 : 201970 (décision 28) = corps de 000520 + 1 ligne, et 200500 (T16) appelle netz_echt_alles_lohnwort de 000520 — absentes de la base sans 000520, elles et 201980 en sont aussi exclues (ajout à la liste, aucune assertion touchée) */   // M10-A1 (04.12) intégration 4 : 20261204200010 dépend de 200000 (elle refuse 55000 sans elle) — la base est aussi sans elle (ajout à la liste, aucune assertion touchée)     // M9 (02.12) 000530 : elle dépend de 000520, la base est aussi sans elle (hier : —)   // M10 (04.12) lot T0 : 20261204200000 repose netz_motor_stufe (corps de 000520 + lignes « -- lot T0 ») — elle dépend de 000520, la base est aussi sans elle (hier : —)   // M10-A16c (04.12) intégration 6 : + 200300 / 200310 / 200320 (lot T14 : elles dépendent de 000520 — reprises de la branche T14) (hier : sans)   // N1 (13.12, ordre Z1) : + 20261213120000 (repose netz_motor_stufe, appelle netz_echt_frei_tx de MIG2) : sans elle, comme la base   // Z1 fusion : + 20261213122000 (rouge-t4, repose netz_motor_stufe après 120000 ; présente sur la fusion)
  H = helfer(db); B = helfer(base);
  await seed(db); await seed(base);
  vorher = (await H.eins("select public.netz_motor_werte() r")).r;
}, 1_800_000);
afterAll(async () => { await db?.close(); await base?.close(); });

describe("NETZ · netz-echt-anwenden — ① clé AUS : 55000, rien écrit, tout à l'octet de la base", () => {
  it("① la porte répond 55000 (service) ; un compte de l'app ne l'exécute pas ; l'état pour l'écran : 55000", async () => {
    expect(await H.roh("select public.netz_echt_anwenden() r")).toMatch(/^55000 .*netz:echt_anwenden_1202/);
    expect(await H.als("chefin", "select public.netz_echt_anwenden() r")).toMatch(/^42501 /);
    expect(await H.als("chefin", "select public.netz_echt_status() r")).toMatch(/^55000 /);
    expect((await H.eins("select count(*)::int n from public.netz_steuerung_versionen")).n).toBe(0);
    expect((await H.eins("select version from public.netz_motor_einstellungen where id = 1")).version).toBe(1);
    expect((await H.eins("select version from public.netz_echt_entscheidung where id = 1")).version).toBe(null);
    expect((await H.eins("select public.netz_motor_testmodus() r")).r).toBe(true);
  });

  it("① niveaux, verlauf (et son empreinte), versions : identiques à la base ; un défaut 3 écrit en direct reste à 1 des deux côtés", async () => {
    expect(await stufen(db, RASTER())).toEqual(await stufen(base, RASTER()));
    expect((await stufen(db, RASTER())).filter((x) => x.a === "pruefung_folge").every((x) => x.stufe === 1)).toBe(true);
    const r1 = (await H.eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r;
    const r0 = (await B.eins("select public.netz_zwilling_verlauf_roh(28, null) r")).r;
    expect(ohneZeit(r1)).toEqual(ohneZeit(r0));
    expect(r1.schalter).not.toHaveProperty("standard_frei");
    expect(ohneZeit(await H.als("chefin", "select public.netz_steuerung_versionen() r"))).toEqual(ohneZeit(await B.als("chefin", "select public.netz_steuerung_versionen() r")));
    for (const W of [H, B]) await W.q(`update public.netz_motor_einstellungen set werte = werte || '{"stufen_standard": {"starten": 3, "schliessen": 3, "erinnern": 3, "weitergeben": 3}}'::jsonb where id = 1`);
    const s1 = await stufen(db, RASTER()); const s0 = await stufen(base, RASTER());
    expect(s1).toEqual(s0);
    expect(s1.filter((x) => x.a === "pruefung_folge").every((x) => x.stufe === 1 && x.gewollt === 1)).toBe(true);
    for (const W of [H, B]) await W.q("update public.netz_motor_einstellungen set werte = werte - 'stufen_standard' where id = 1");
  });
});

describe("NETZ · netz-echt-anwenden — R4 (000510) : la porte refuse sans netz:stufen_1201 ou sous netz:testmodus_1201", () => {
  it("R4 : stufen AUS → 55000 ; testmodus forcé → 55000 ; rien écrit ; puis les deux remis", async () => {
    await H.schalter({ "netz:echt_anwenden_1202": "an", "netz:stufen_1201": "aus" });
    expect(await H.roh("select public.netz_echt_anwenden() r")).toMatch(/^55000 .*netz:stufen_1201/);
    await H.schalter({ "netz:stufen_1201": "an", "netz:testmodus_1201": "an" });
    expect(await H.roh("select public.netz_echt_anwenden() r")).toMatch(/^55000 .*netz:testmodus_1201/);
    await H.schalter({ "netz:testmodus_1201": "aus", "netz:echt_anwenden_1202": "aus" });
    expect((await H.eins("select count(*)::int n from public.netz_steuerung_versionen")).n).toBe(0);
    expect((await H.eins("select version from public.netz_motor_einstellungen where id = 1")).version).toBe(1);
    expect((await H.eins("select version from public.netz_echt_entscheidung where id = 1")).version).toBe(null);
  });
});

describe("NETZ · netz-echt-anwenden — R4 (000510, restack r68) : la porte refuse sans netz:schutz_erweitert_1202", () => {
  it("R4 : toutes les autres conditions remplies, clé des garde-fous élargis absente puis « aus » → 55000 (le message dit l'ordre de pose) ; rien écrit", async () => {
    await H.schalter({ "netz:echt_anwenden_1202": "an" });
    for (const wert of [null, "aus"]) {
      if (wert) await H.schalter({ "netz:schutz_erweitert_1202": wert });
      expect(await H.roh("select public.netz_echt_anwenden() r")).toMatch(/^55000 Erst netz:schutz_erweitert_1202 einschalten — sonst fielen geschützte Elemente auf Stufe 3/);
    }
    await H.schalter({ "netz:echt_anwenden_1202": "aus" });
    expect((await H.eins("select count(*)::int n from public.netz_steuerung_versionen")).n).toBe(0);
    expect((await H.eins("select version from public.netz_motor_einstellungen where id = 1")).version).toBe(1);
    expect((await H.eins("select version from public.netz_echt_entscheidung where id = 1")).version).toBe(null);
    expect((await H.eins("select public.netz_motor_testmodus() r")).r).toBe(true);
  });
});

describe("NETZ · netz-echt-anwenden — ② clé AN : la décision devient UNE version ; défaut dynamique", () => {
  let nachher;
  beforeAll(async () => {
    // une proposition réelle d'AVANT (niveau 1, en attente) : R3a la fera tomber au premier passage réel
    await H.q(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand, simuliert, erstellt_am)
      values ('erinnern:banc:alt', 'erinnern', 'pruefung_folge', 1, 'pruefung_folge:alt', 1, 'vorgeschlagen', false, now() - interval '2 days')`);
    await H.schalter({ "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" });   // M9 (02.12) restack r68 : l'ordre de pose — les garde-fous élargis d'abord (R4) (hier : la clé echt seule)
    antwort = await H.roh("select public.netz_echt_anwenden() r");
    nachher = (await H.eins("select public.netz_motor_werte() r")).r;
    // M9 (02.12) F2 : la Leitung classe « frei » l'Ablauf du banc et son étape 1 (l'étape 2 viendra plus tard, non classée)
    await einstufen(H, "ablauf", "pruefung_folge");
    await einstufen(H, "schritt", "pruefung_folge#1");
  });

  it("② la version : wer, grund (la citation), simulation_bericht ; geaendert_von nul ; l'ausgangslage d'avant gardée", async () => {
    expect(antwort).toMatchObject({ version: 2, vorher_version: 1, schon_angewendet: false, testmodus: false, ausnahmen: [] });
    const v = await H.q("select version, art, grund, wer, simulation_bericht, geaendert_von, simulation_id, werte from public.netz_steuerung_versionen order by version");
    expect(v.map((x) => `${x.version}:${x.art}`)).toEqual(["1:ausgangslage", "2:anwenden"]);
    expect(v[0].werte).toEqual(vorher);
    expect(v[1]).toMatchObject({ wer: WER, geaendert_von: null, simulation_id: null });
    expect(v[1].grund).toContain("le rejeu des 4 dernières semaines remplace les 4 semaines réelles");
    expect(v[1].grund).toContain("Les garde-fous restent au niveau 1.");
    expect(v[1].simulation_bericht).toMatch(/Simulationsbericht.*Rejeu der letzten 4 Wochen/);
    expect(J(v[1])).not.toMatch(UUID);
    const e = await H.eins("select version, geaendert_von, grund from public.netz_motor_einstellungen where id = 1");
    expect(e).toMatchObject({ version: 2, geaendert_von: null });
    expect((await H.eins("select count(*)::int n from public.netz_motor_einstellungen_verlauf where version = 1")).n).toBe(1);
    // la Leitung la lit : wer / simulation_bericht, aucun uuid
    const l = await H.als("chefin", "select public.netz_steuerung_versionen() r");
    expect(l.liste[0]).toMatchObject({ version: 2, wer: WER, von_ich: false, von_rolle: null });
    expect(l.liste[1]).not.toHaveProperty("wer");
    expect(J(l)).not.toMatch(UUID);
  });

  it("② le moteur passe en réel ; testmodus=false et le défaut 3 ; plafond par personne et jour inchangé ; schutz_extra intact", async () => {
    expect((await H.eins("select public.netz_motor_testmodus() r")).r).toBe(false);
    expect(nachher).toMatchObject({ testmodus: false, stufe_max: 3, max_glocken_pro_empfaenger_tag: 3, max_glocken_pro_lauf: 10, max_aktionen_pro_lauf: 25,
      stufen_standard: { starten: 3, schliessen: 3, erinnern: 3, weitergeben: 3 } });
    expect(nachher.schutz_extra).toEqual(vorher.schutz_extra);
    expect({ ...nachher, testmodus: null, stufen_standard: null }).toEqual({ ...vorher, testmodus: null, stufen_standard: null });
    expect((await H.eins("select count(*)::int n from public.netz_motor_stufen")).n).toBe(0);   // aucune copie ligne par ligne
    expect(await H.als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: true, automatisch: true });
    expect(await H.als("ma", "select public.netz_echt_status() r")).toMatch(/^42501 /);
  });

  it("② F2 : Stufe 3 pour les éléments classés « frei » ; non classé ou créé APRÈS l'appel : 1 (« neu ») ; §7 ≤ 1 ; paie 0", async () => {
    // après l'appel : E1 (qm_jahresbewertung), E5 (ausschreibung_angebot : Kunde), une étape X ajoutée, un lien S98
    await H.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
      ('qm_jahresbewertung', 'QM-Jahresbewertung', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Bewertung vorbereiten","frist_werktage":2}]'),
      ('ausschreibung_angebot', 'Ausschreibung / Angebot', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Unterlagen sichten","frist_werktage":2}]')`);
    await H.q(`update public.tagesbericht_ablaeufe set schritte = schritte || '[{"nr":2,"funktion_id":"verwaltung","titel":"Nachfassen","frist_werktage":1}]'::jsonb where id = 'pruefung_folge'`);
    const r = await stufen(db, RASTER([["qm_jahresbewertung", 1, "glocke:s98_qe"], ["ausschreibung_angebot", 1, null], ["pruefung_folge", 2, null]]));
    const s = (a, n, sig = null) => r.filter((x) => x.a === a && x.n === n && x.s === sig);
    // classé « frei » (l'Ablauf, l'étape 1) : 3
    for (const x of [...s("pruefung_folge", 1), ...s("pruefung_folge", null)]) expect(x, J(x)).toEqual({ ...x, stufe: 3, gewollt: 3, schutz: null, darf_3: true });
    // non classé (étape ajoutée APRÈS l'appel, Ablauf inconnu) : 1, « neu »
    for (const x of [...s("pruefung_folge", 2), ...s("unbekannt_spaeter", 1)]) expect(x, J(x)).toMatchObject({ stufe: 1, gewollt: 3, schutz: "neu", darf_3: false });
    // les autres : 3 si et seulement si darf_3 (le classement de 000480, lu par son API seule), sinon ≤ 1
    for (const x of [...s(null, null, "glocke:s98_qe"), ...s("qm_jahresbewertung", 1, "glocke:s98_qe")]) {
      const d = (await H.eins("select public.netz_schutz_darf_3($1, $2, $3) d", [x.a, x.n, x.s])).d;
      expect(x, J(x)).toMatchObject(d ? { stufe: 3, darf_3: true, schutz: null } : { darf_3: false });
      if (!d) expect(x.stufe, J(x)).toBeLessThanOrEqual(1);
    }
    for (const x of s("angebot_kunde", 1)) expect(x, J(x)).toMatchObject({ stufe: 1, gewollt: 3, darf_3: false });
    expect(s("angebot_kunde", 1)[0].schutz).not.toBe(null);
    for (const x of s("ausschreibung_angebot", 1)) expect(x, J(x)).toMatchObject({ stufe: 1, gewollt: 3, schutz: "extra" });   // M9 (02.12) restack r68 : clé netz:schutz_erweitert_1202 AN (préalable R4) — ausschreibung_angebot est dans le schutz_extra du lot 000480 ; toujours plafonné à 1
    for (const x of s("lohn_monat", 1)) expect(x, J(x)).toMatchObject({ stufe: 0, schutz: "paie" });
    // l'étape créée après l'appel, classée « frei » par la Leitung : 3 ; le mot §7 classé « frei » : toujours 1 ; la paie : 0
    await einstufen(H, "schritt", "pruefung_folge#2");
    for (const k of AKT) expect((await H.eins("select public.netz_motor_stufe($1, 'pruefung_folge', 2, null, false) r", [k])).r, k).toEqual({ stufe: 3, gewollt: 3, schutz: null, darf_3: true });
    await einstufen(H, "ablauf", "angebot_kunde"); await einstufen(H, "schritt", "angebot_kunde#1");
    await einstufen(H, "ablauf", "lohn_monat"); await einstufen(H, "schritt", "lohn_monat#1");
    for (const k of AKT) {
      expect((await H.eins("select public.netz_motor_stufe($1, 'angebot_kunde', 1, null, false) r", [k])).r, k).toMatchObject({ stufe: 1, darf_3: false });
      expect((await H.eins("select public.netz_motor_stufe($1, 'lohn_monat', 1, null, false) r", [k])).r, k).toMatchObject({ stufe: 0, schutz: "paie", darf_3: false });
    }
    // une ligne posée sur un garde-fou reste plafonnée (setter : 22023 ; trigger : 1)
    await H.q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'angebot_kunde', 'alle', 3)");
    expect((await H.eins("select stufe, gewollt from public.netz_motor_stufen where element = 'angebot_kunde'"))).toEqual({ stufe: 1, gewollt: 3 });
    expect((await H.eins("select public.netz_motor_stufe('starten', 'angebot_kunde', 1, null, false) r")).r.stufe).toBe(1);
  });

  it("② le jumeau résout les mêmes niveaux (schalter.standard_frei) ; l'empreinte reste md5(roh)", async () => {
    const v = await H.als("chefin", "select public.netz_zwilling_verlauf(28) r");
    expect(v.schalter).toMatchObject({ standard_frei: true, testmodus: false, stufen_an: true });
    expect(v.stand).toBe((await H.eins("select md5(public.netz_zwilling_verlauf_roh(28, null)::text) s")).s);
    const ein = einstellungVon(v, { werte: v.einstellungen.werte, stufen: v.stufen });
    const raster = RASTER([["qm_jahresbewertung", 1, null], ["ausschreibung_angebot", 1, null], ["pruefung_folge", 2, null]]).filter(([, , , sig]) => sig === null);
    const srv = await stufen(db, raster);
    for (const x of srv) {
      expect(stufeVon(v, ein, { aktion: x.k, ablauf: x.a, nr: x.n, signal: null }, { stufenSchalter: v.schalter.stufen_an }).stufe, J(x)).toBe(x.stufe);
    }
    // sans le drapeau (AUS), le jumeau garde R5
    const ohne = { ...v, schalter: { ...v.schalter, standard_frei: undefined } };
    expect(stufeVon(ohne, ein, { aktion: "starten", ablauf: "pruefung_folge", nr: 1 }).stufe).toBe(1);
  });

  it("② une écriture directe (service_role) qui s'écarte de la version en vigueur retombe sous R5 (1)", async () => {
    await H.q(`update public.netz_motor_einstellungen set werte = werte || '{"stufen_standard": {"starten": 3, "schliessen": 3, "erinnern": 2, "weitergeben": 3}}'::jsonb where id = 1`);
    expect((await H.eins("select public.netz_motor_stufe('starten', 'pruefung_folge', 1, null, false) r")).r.stufe).toBe(1);
    expect((await H.eins("select public.netz_echt_standard_frei() r")).r).toBe(false);
    await H.q(`update public.netz_motor_einstellungen set werte = werte || '{"stufen_standard": {"starten": 3, "schliessen": 3, "erinnern": 3, "weitergeben": 3}}'::jsonb where id = 1`);
    expect((await H.eins("select public.netz_motor_stufe('starten', 'pruefung_folge', 1, null, false) r")).r.stufe).toBe(3);
  });

  it("② objets : SECURITY DEFINER, search_path '' ; la porte : service_role seul ; l'état : authenticated ; la table : RLS, rien pour l'app", async () => {
    const r = await H.q(`select p.proname, p.prosecdef, p.proconfig, has_function_privilege('authenticated', p.oid, 'execute') auth,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('service_role', p.oid, 'execute') srv
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('netz_echt_anwenden', 'netz_echt_status', 'netz_echt_standard_frei', 'netz_echt_anwenden_an') order by 1`);
    expect(r.map((x) => x.proname)).toEqual(["netz_echt_anwenden", "netz_echt_anwenden_an", "netz_echt_standard_frei", "netz_echt_status"]);
    for (const x of r) { expect(x.prosecdef).toBe(true); expect(x.proconfig).toEqual(['search_path=""']); expect(x.anon).toBe(false); expect(x.srv).toBe(true); }
    expect(r.find((x) => x.proname === "netz_echt_status").auth).toBe(true);
    for (const n of ["netz_echt_anwenden", "netz_echt_anwenden_an", "netz_echt_standard_frei"]) expect(r.find((x) => x.proname === n).auth).toBe(false);
    expect(await H.eins(`select has_table_privilege('authenticated', 'public.netz_echt_entscheidung', 'select') a, has_table_privilege('anon', 'public.netz_echt_entscheidung', 'select') n,
        (select relrowsecurity from pg_class where oid = 'public.netz_echt_entscheidung'::regclass) rls`)).toEqual({ a: false, n: false, rls: true });
  });

  it("③ second appel : rien de plus (même version, aucune ligne neuve)", async () => {
    const r = await H.roh("select public.netz_echt_anwenden() r");
    expect(r).toMatchObject({ version: 2, vorher_version: 1, schon_angewendet: true });
    expect((await H.eins("select count(*)::int n from public.netz_steuerung_versionen")).n).toBe(2);
    expect((await H.eins("select version from public.netz_motor_einstellungen where id = 1")).version).toBe(2);
  });
});

describe("NETZ · netz-echt-anwenden — ④ premiers passages réels : pas de salve", () => {
  let vorTick; let notif;
  beforeAll(async () => {
    // un arriéré : 8 étapes suivies, échéance passée, vues en test avant la décision (pas de dossier : herkunft motor)
    for (let i = 0; i < 8; i += 1) {
      await H.q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ('pruefung_folge', 1, $1, 'motor', 'verwaltung', $2, '2026-10-01', '2026-10-01 08:00+00')`, [`r${i}`, VW]);
    }
    await H.q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
      values ('angebot_kunde', 1, 'k1', 'motor', 'verwaltung', $1, '2026-10-01', '2026-10-01 08:00+00')`, [VW]);
    // le premier passage réel le jour réel (echt_seit = now()), puis un jour de plus par passage (deux passages par jour)
    const heute0 = (await H.eins("select (now() at time zone 'Europe/Berlin')::date::text t")).t;
    vorTick = await H.eins("select echt_seit, letzter_modus from public.netz_motor_uhr where id = 1");
    notif = [];
    const proEmpf = async () => new Map((await H.q("select empfaenger_id::text e, count(*)::int n from public.notifications where typ = 'netz_motor' group by 1")).map((x) => [x.e, x.n]));
    const erinnert = async () => (await H.q("select distinct vorgang_id::text v from public.netz_motor_aktionen where aktion = 'erinnern' and not simuliert and vorgang_id is not null")).map((x) => x.v);
    for (let d = 0; d < 10; d += 1) {
      const tag = (await H.eins("select ($1::date + $2::int)::text t", [heute0, d])).t;
      await H.q("select set_config('tb.heute', $1, false)", [tag]);
      const vorE = await proEmpf(); const vorV = await erinnert();
      for (let k = 0; k < 2; k += 1) {
        const n0 = (await H.eins("select count(*)::int n from public.notifications where typ = 'netz_motor'")).n;
        const z = (await H.eins("select public.netz_motor_ticken() r")).r;
        const n1 = (await H.eins("select count(*)::int n from public.notifications where typ = 'netz_motor'")).n;
        notif.push({ tag, k, z, neu: n1 - n0 });
      }
      const nachE = await proEmpf(); const nachV = await erinnert();
      notif.push({ tag, tagSumme: true, proPerson: [...nachE].map(([e, n]) => n - (vorE.get(e) || 0)), neueSchritte: nachV.filter((v) => !vorV.includes(v)).length });
    }
  });

  it("④ R3a : le premier passage réel fixe echt_seit ; la proposition d'avant tombe (hinfaellig) ; le jour du passage, AUCUNE cloche", async () => {
    expect(vorTick.echt_seit).toBe(null);
    const u = await H.eins("select echt_seit, letzter_modus from public.netz_motor_uhr where id = 1");
    expect(u.echt_seit).not.toBe(null);
    expect(u.letzter_modus).toBe("echt");
    expect((await H.eins("select zustand from public.netz_motor_aktionen where schluessel = 'erinnern:banc:alt'")).zustand).toBe("hinfaellig");
    const p = notif.filter((x) => !x.tagSumme);
    expect(p.every((x) => x.z.lauf === "echt")).toBe(true);
    expect(p.filter((x) => x.tag === p[0].tag).map((x) => x.neu)).toEqual([0, 0]);   // le passage en réel ne sonne pas (l'échelle repart de zéro)
  });

  it("④ plafonds : ≤ 10 cloches par passage, ≤ 3 par personne et par jour ; l'arriéré part par tranches de 3 étapes par jour ouvré", async () => {
    const p = notif.filter((x) => !x.tagSumme); const t = notif.filter((x) => x.tagSumme);
    expect(p.map((x) => x.neu).reduce((a, b) => a + b, 0)).toBeGreaterThan(0);   // le réel sonne vraiment
    for (const x of p) expect(x.neu, J(x)).toBeLessThanOrEqual(10);
    for (const x of t) for (const n of x.proPerson) expect(n, J(x)).toBeLessThanOrEqual(3);
    for (const x of t) expect(x.neueSchritte, J(x)).toBeLessThanOrEqual(3);   // lissage C : jamais plus de 3 étapes de l'arriéré (9) qui démarrent le même jour
    expect(t.map((x) => x.neueSchritte).reduce((a, b) => a + b, 0)).toBe(9);   // … et toutes finissent par partir
    // §7 : les rappels Kunde sont proposés (niveau 1), jamais sonnés ; la paie : rien
    const k = await H.q("select stufe, zustand from public.netz_motor_aktionen where ablauf_id = 'angebot_kunde' and not simuliert");
    expect(k.length).toBeGreaterThan(0);
    expect(k.every((x) => x.stufe === 1 && x.zustand === "vorgeschlagen")).toBe(true);
    expect((await H.eins("select count(*)::int n from public.netz_motor_aktionen where ablauf_id = 'lohn_monat'")).n).toBe(0);
    expect((await H.eins("select count(*)::int n from public.netz_motor_aktionen where ablauf_id = 'pruefung_folge' and aktion = 'erinnern' and zustand = 'ausgefuehrt' and stufe = 3")).n).toBeGreaterThan(0);
  });
});

describe("NETZ · netz-echt-anwenden — ⑤ retour en un clic, ⑥ inverse", () => {
  it("⑥ inverse : 55000 sous la clé ; 55000 tant que le défaut > 1 est en vigueur (clé éteinte)", async () => {
    expect(INV).toMatch(/55000/);
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    await H.schalter({ "netz:echt_anwenden_1202": "aus" });
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000", message: expect.stringMatching(/Standardstufe > 1/) });
    await H.schalter({ "netz:echt_anwenden_1202": "an" });
    expect((await H.eins("select count(*)::int n from pg_proc where proname = 'netz_echt_anwenden'")).n).toBe(1);
  });

  it("⑤ netz_steuerung_zurueck(1) : une descente en un clic (sans simulation) ; testmodus vrai, niveaux d'avant, valeurs effectives d'avant", async () => {
    const r = await H.als("chefin", "select public.netz_steuerung_zurueck(1, 'Zurück in den Testmodus') r");
    expect(r).toMatchObject({ version: 3, zurueck_auf: 1, mit_simulation: false });
    expect((await H.eins("select public.netz_motor_werte() r")).r).toEqual(vorher);
    expect((await H.eins("select public.netz_motor_testmodus() r")).r).toBe(true);
    const s = await stufen(db, RASTER());
    expect(s.filter((x) => x.a === "pruefung_folge" || x.a === "unbekannt_spaeter" || x.s).every((x) => x.stufe === 1)).toBe(true);
    expect(s.filter((x) => x.a === "lohn_monat").every((x) => x.stufe === 0)).toBe(true);
    expect(await H.als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: false, automatisch: false });
    expect((await H.q("select version, art from public.netz_steuerung_versionen order by version")).map((x) => `${x.version}:${x.art}`))
      .toEqual(["1:ausgangslage", "2:anwenden", "3:zurueck"]);
    // la clé n'autorise qu'UNE application : un nouvel appel ne réapplique rien
    expect(await H.roh("select public.netz_echt_anwenden() r")).toMatchObject({ version: 2, schon_angewendet: true });
    expect((await H.eins("select version from public.netz_motor_einstellungen where id = 1")).version).toBe(3);
    expect((await H.eins("select public.netz_motor_testmodus() r")).r).toBe(true);
  });

  it("⑥ inverse : clé AUS et défaut 1 → corps d'avant à l'octet, fonctions neuves retirées, AUCUNE version effacée", async () => {
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });   // clé encore an
    await expect(db.exec(INV2)).rejects.toMatchObject({ code: "55000" });   // M9 (02.12) 000510 : clé encore an
    await H.schalter({ "netz:echt_anwenden_1202": "aus" });
    const src = async (n) => (await H.eins("select prosrc from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace", [n])).prosrc;
    // M9 (02.12) d'abord l'inverse de 000510 : corps de 000500 / 003900 à l'octet, netz_echt_frei_tx retirée
    await db.exec(INV2);
    const M05 = lies("migrations", MIG);
    expect(await src("netz_motor_stufe")).toBe(korpus(M05, "netz_motor_stufe"));
    expect(await src("netz_echt_anwenden")).toBe(korpus(M05, "netz_echt_anwenden"));
    expect(await src("netz_motor_einstellungen_setzen")).toBe(korpus(lies("migrations", "20261201003900_netz_steuerung_6.sql"), "netz_motor_einstellungen_setzen"));
    expect((await H.eins("select count(*)::int n from pg_proc where proname = 'netz_echt_frei_tx'")).n).toBe(0);
    expect(await src("netz_echt_standard_frei")).toBe(korpus(M05, "netz_echt_standard_frei"));   // M9 (02.12) restack r68 : R6 retirée, corps de 000500
    await db.exec(INV);
    expect(await src("netz_motor_stufe")).toBe(korpus(lies("migrations", "20261202000480_netz_schutz_erweitert.sql"), "netz_motor_stufe"));   // M9 (02.12) F2 : le dernier corps d'avant = 000480 (hier : 001300)
    expect(await src("netz_zwilling_verlauf_roh")).toBe(korpus(lies("migrations", "20261202000310_netz_perf_lesen.sql"), "netz_zwilling_verlauf_roh"));   // M9 (02.12) F1 : le dernier corps d'avant = 000310 (netz-perf) (hier : 004100)
    expect(await src("netz_steuerung_versionen")).toBe(korpus(lies("migrations", "20261201003700_netz_steuerung_5.sql"), "netz_steuerung_versionen"));
    expect((await H.eins(`select count(*)::int n from pg_proc where proname in ('netz_echt_anwenden', 'netz_echt_status', 'netz_echt_standard_frei', 'netz_echt_anwenden_an')`)).n).toBe(0);
    expect((await H.eins("select count(*)::int n from public.netz_steuerung_versionen")).n).toBe(3);
    expect((await H.eins("select version from public.netz_echt_entscheidung where id = 1")).version).toBe(2);
  });
});

// ============================================================ ⑦ gleichlauf sous la décision
const TAGE = ["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07", "2026-11-08", "2026-11-09", "2026-11-10",
  "2026-11-11", "2026-11-12", "2026-11-13"];
const ROLLE = { [EL]: "traeger:einsatzleitung", [VW]: "traeger:verwaltung", [VT]: "vertretung:verwaltung" };
const linie = (x) => `${x.aktion}|${x.ablauf_id}|${x.palier ?? "-"}|${x.zustand}|${x.stufe}|${x.tag}|${x.etag ?? "-"}|${x.n}|${x.rolle ?? "-"}`;

describe("NETZ · netz-echt-anwenden — ⑦ gleichlauf : moteur réel et jumeau sous la décision (aucune ligne de niveau)", () => {
  let G; let echt; let notif; let verlauf; let zwilling; let gfLeute;
  beforeAll(async () => {
    G = await weltAufbauen();
    const W = helfer(G);
    await seed(G, TAGE[0]);
    await W.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
      ('bauabnahme', 'Bauabnahme', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Abnahme vorbereiten","frist_werktage":1}]'),
      ('einsatz_check', 'Einsatzcheck', 1, '[{"nr":1,"funktion_id":"einsatzleitung","titel":"Lage pruefen","frist_werktage":0}]')`);
    for (let i = 0; i < 5; i += 1) {
      await W.q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ('bauabnahme', 1, $1, 'motor', 'verwaltung', $2, '2026-10-01', '2026-10-01 08:00+00')`, [`r${i}`, VW]);
    }
    await W.schalter({ "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" });   // M9 (02.12) restack r68 : les garde-fous élargis d'abord (R4) (hier : la clé echt seule)
    expect(await W.roh("select public.netz_echt_anwenden() r")).toMatchObject({ version: 2, schon_angewendet: false });
    await einstufen(W, "ablauf", "bauabnahme"); await einstufen(W, "schritt", "bauabnahme#1");   // M9 (02.12) F2 : seul « bauabnahme » est classé « frei » (3) ; einsatz_check, pruefung_folge… restent « neu » (1)
    gfLeute = (await W.eins("select public.netz_motor_empfaenger(4, null, $1::date)::text[] e", [TAGE[0]])).e;
    const mitternacht = async (tag) => (await W.eins("select to_char(($1::date::timestamp at time zone 'Europe/Berlin') at time zone 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') t", [tag])).t;
    const s0 = await mitternacht(TAGE[0]);
    await W.q("update public.netz_motor_uhr set an_seit = $1, echt_seit = $1, stufen_seit = $1, letzter_lauf = now(), letzter_modus = 'echt' where id = 1", [s0]);
    for (const tag of TAGE) {
      await W.q("select set_config('tb.heute', $1, false)", [tag]);
      const ketten = [["einsatz_check", "x1", ["offen"]], ["angebot_kunde", "k1", ["offen"]], ["lohn_monat", "m1", ["offen"]], ["pruefung_folge", "p1", [tag >= "2026-11-05" ? "erledigt" : "offen"]]];
      await W.q(`insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value`,
        [J(ketten.map(([modell, anlass, st]) => ({ id: `funktion_folge:${modell}:${anlass}`, kette: "funktion_folge", abgebrochen: null,
          kontext: { folge: { modell: { id: modell } } }, schritte: st.map((s, i) => ({ code: `folge_${i + 1}`, stand: s })) })))]);
      const t0 = (await W.eins("select clock_timestamp()::text t")).t;
      await W.q("select public.netz_motor_ticken()");
      const P = await mitternacht(tag);
      await W.q(`update public.netz_motor_aktionen set faellig_ab = case when faellig_ab >= $1::timestamptz then $2::timestamptz + (faellig_ab - erstellt_am) else faellig_ab end,
        erstellt_am = case when erstellt_am >= $1::timestamptz then $2::timestamptz else erstellt_am end,
        erledigt_am = case when erledigt_am >= $1::timestamptz then $2::timestamptz else erledigt_am end`, [t0, P]);
      await W.q(`update public.netz_motor_vorgaenge set eroeffnet_am = case when eroeffnet_am >= $1::timestamptz then $2::timestamptz else eroeffnet_am end,
        geschlossen_am = case when geschlossen_am >= $1::timestamptz then $2::timestamptz else geschlossen_am end`, [t0, P]);
    }
    echt = await W.q(`select schluessel, aktion, ablauf_id, palier, zustand, stufe, simuliert,
        to_char(erstellt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') tag, to_char(erledigt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') etag,
        coalesce(cardinality(empfaenger), 0) n, coalesce(empfaenger::text[], '{}') e
      from public.netz_motor_aktionen order by erstellt_am, schluessel`);
    notif = await W.q("select empfaenger_id::text e, to_char(created_at at time zone 'Europe/Berlin', 'YYYY-MM-DD') tag from public.notifications where typ = 'netz_motor'");
    verlauf = await W.als("chefin", "select public.netz_zwilling_verlauf($1) r", [TAGE.length - 1]);
    zwilling = rejoue(verlauf, { werte: verlauf.einstellungen.werte, stufen: verlauf.stufen }, { stichtag: TAGE.at(-1), takt: 1440, stufenSchalter: verlauf.schalter.stufen_an });
  }, 1_800_000);
  afterAll(async () => { await G?.close(); });

  const echtLinie = (x) => linie({ ...x, etag: x.simuliert ? null : x.etag,
    rolle: x.n === 0 ? null : x.palier === 4 && x.e.every((p) => gfLeute.includes(p)) ? "gf" : x.e.map((p) => ROLLE[p] || `?${p}`).join("+") });
  const zwLinie = (a) => linie({ ...a, tag: berlinTag(Date.parse(a.erstellt_am)),
    etag: a.zustand === "simuliert" || !a.erledigt_am ? null : berlinTag(Date.parse(a.erledigt_am)), n: a.empfaenger });

  it("⑦ le verlauf porte la décision (standard_frei, défaut 3, aucune ligne de niveau)", () => {
    expect(verlauf.schalter).toMatchObject({ standard_frei: true, testmodus: false });
    expect(verlauf.einstellungen.werte.stufen_standard).toEqual({ starten: 3, schliessen: 3, erinnern: 3, weitergeben: 3 });
    expect(verlauf.stufen).toEqual([]);
  });

  it("⑦ mêmes gestes, geste par geste (aktion, Ablauf, palier, état, NIVEAU, jours, destinataires et leur rôle)", () => {
    const e = echt.filter((x) => !x.schluessel.startsWith("halt:")).map(echtLinie).sort();
    expect(zwilling.aktionen.map(zwLinie).sort()).toEqual(e);
    expect(e.length).toBeGreaterThan(10);
    expect(echt.filter((x) => x.ablauf_id === "bauabnahme" && x.aktion === "erinnern").every((x) => x.stufe === 3)).toBe(true);
    expect(echt.filter((x) => x.ablauf_id === "bauabnahme" && x.aktion === "erinnern").length).toBeGreaterThan(0);
    expect(echt.filter((x) => x.ablauf_id === "einsatz_check").every((x) => x.stufe <= 1)).toBe(true);   // M9 (02.12) F2 : non classé (« neu ») — jamais 3
    expect(echt.filter((x) => x.ablauf_id === "einsatz_check").length).toBeGreaterThan(0);
    expect(echt.filter((x) => x.ablauf_id === "angebot_kunde").every((x) => x.stufe === 1)).toBe(true);
    expect(echt.filter((x) => x.ablauf_id === "lohn_monat")).toEqual([]);
  });

  it("⑦ plafond par personne et par jour (3) et par passage (10) tenus ; mêmes cloches des deux côtés", () => {
    const pro = new Map();
    for (const x of echt) if (x.zustand === "ausgefuehrt") for (const p of x.e) pro.set(`${p}|${x.etag}`, (pro.get(`${p}|${x.etag}`) || 0) + 1);
    expect(Math.max(...pro.values())).toBeLessThanOrEqual(3);
    const einheiten = new Map();
    for (const x of echt) if (x.zustand === "ausgefuehrt") einheiten.set(x.etag, (einheiten.get(x.etag) || 0) + (x.palier === 4 ? 1 : x.n));
    expect(Math.max(...einheiten.values())).toBeLessThanOrEqual(10);
    expect(zwilling.summe.gelaeutet).toBe(notif.length);
    expect(notif.length).toBeGreaterThan(0);
  });

  it("R3 (000510) : la condition est évaluée UNE fois par transaction (un passage) — mêmes niveaux, aucune requête par élément", async () => {
    const W = helfer(G);
    // un compteur autour de netz_echt_standard_frei (même corps que 000500, + un compte) : combien d'évaluations ?
    await W.q("create table if not exists public.banc_zaehler (n int not null)");
    await W.q("insert into public.banc_zaehler select 0 where not exists (select 1 from public.banc_zaehler)");
    await W.q(`create or replace function public.netz_echt_standard_frei() returns boolean language plpgsql volatile security definer set search_path = '' as $f$
      begin
        update public.banc_zaehler set n = n + 1;
        return exists (select 1 from public.netz_echt_entscheidung x where x.id = 1 and x.version is not null)
           and exists (select 1 from public.netz_motor_einstellungen e join public.netz_steuerung_versionen v on v.version = e.version
                        where e.id = 1 and (v.werte -> 'stufen_standard') = (public.netz_motor_werte() -> 'stufen_standard'))
           and coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an';   -- M9 (02.12) restack r68 : le corps de 000510 (R6)
      end $f$`);
    const null0 = () => W.q("update public.banc_zaehler set n = 0");
    const n = async () => (await W.eins("select n from public.banc_zaehler")).n;
    const raster = RASTER([["bauabnahme", 1, null], ["einsatz_check", 1, null]]);
    // un élément par instruction (une transaction chacune) : une évaluation chacune ; mêmes niveaux que dans UNE transaction
    await null0();
    const einzeln = await stufen(G, raster);
    expect(await n()).toBe(einzeln.filter((x) => x.gewollt === 3).length);
    await null0();
    await G.exec("begin");
    const zusammen = await stufen(G, raster);
    await G.exec("commit");
    expect(await n()).toBe(1);   // 32 éléments, UNE évaluation
    expect(zusammen).toEqual(einzeln);
    expect(zusammen.filter((x) => x.a === "bauabnahme").every((x) => x.stufe === 3)).toBe(true);
    // un passage du moteur (une transaction) : UNE évaluation, quel que soit le nombre de gestes jugés
    await W.q("select set_config('tb.heute', '2026-11-16', false)");
    for (let i = 0; i < 4; i += 1) {   // du travail neuf pour ce passage : quatre étapes échues (des rappels à juger)
      await W.q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ('einsatz_check', 1, $1, 'motor', 'einsatzleitung', $2, '2026-11-12', '2026-11-12 08:00+00')`, [`n${i}`, EL]);
    }
    await null0();
    const a0 = (await W.eins("select count(*)::int n from public.netz_motor_aktionen")).n;
    await W.q("select public.netz_motor_ticken()");
    const a1 = (await W.eins("select count(*)::int n from public.netz_motor_aktionen")).n;
    expect(a1 - a0).toBeGreaterThan(1);
    expect(await n()).toBe(1);
  });

  it("R2 / R3 (000510) : sous la décision, un stufen_standard partiel est FUSIONNÉ clé par clé ; le cache tombe à l'écriture (même transaction)", async () => {
    const W = helfer(G);
    await W.schalter({ "netz:steuerung_1201": "aus" });   // le setter direct (hors Steuerung) pour le banc
    await G.exec("begin");
    const vor = (await W.q("select public.netz_motor_stufe('starten', 'bauabnahme', 1, null, false) r"))[0].r.stufe;
    const v = (await W.eins("select version from public.netz_motor_einstellungen where id = 1")).version;
    await W.q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await G.exec("set local role authenticated");
    const r = (await W.q("select public.netz_motor_einstellungen_setzen('{\"stufen_standard\": {\"erinnern\": 1}}'::jsonb, 'banc', $1) r", [v]))[0].r;
    await G.exec("reset role");
    const nach = (await W.q("select public.netz_motor_stufe('starten', 'bauabnahme', 1, null, false) r"))[0].r.stufe;
    await G.exec("commit");
    expect(vor).toBe(3);
    expect(r.werte.stufen_standard).toEqual({ starten: 3, schliessen: 3, erinnern: 1, weitergeben: 3 });   // fusion : les trois autres restent 3
    expect((await W.eins("select werte -> 'stufen_standard' s from public.netz_motor_einstellungen where id = 1")).s).toEqual({ starten: 3, schliessen: 3, erinnern: 1, weitergeben: 3 });
    // écrit HORS Steuerung (aucune version) : la condition retombe (R5) — et le cache de la transaction l'a vu tout de suite
    expect(nach).toBe(1);
    // validation inchangée : 3 refusé (22023), on ne fait que baisser
    expect(await W.als("chefin", "select public.netz_motor_einstellungen_setzen('{\"stufen_standard\": {\"erinnern\": 3}}'::jsonb, 'banc', $1) r", [v + 1])).toMatch(/^22023 /);
    await W.schalter({ "netz:steuerung_1201": "an" });
  });
});
