// ============================================================
//  M10-A13 (04.12) — LOT T17 « LA FONCTION RESPONSABLE PAR ABLAUF » : GLEICHLAUF (clé zwilling:eskalation_verantwortung_1204 ;
//  migration 20261204201320). Le MÊME scénario joué par le moteur réel (PGlite : netz_motor_ticken, un passage toutes les 6 h,
//  douze jours) et par les DEUX jumeaux (reglerSimulation.rejoue ; reglerSimulationSchnell.rejoueSchnell) depuis
//  netz_zwilling_verlauf. Le moteur porte les TROIS lignes « -- lot T17 » (_verantwortung-motor.js : posées ici sur le corps en
//  vigueur, ancres trouvées une fois) :
//   ① clés AN, moteur RÉEL : le palier 3 sonne le Träger de la fonction responsable de l'Ablauf ; la GF quand l'étape est portée
//      par la fonction responsable elle-même ; comme hier sans réglage ; personne (puis le palier 4) quand la fonction
//      responsable n'a pas de Träger. MÊMES GESTES (palier, état, jour, nombre de destinataires) et MÊMES PERSONNES que le rôle
//      du jumeau ; ancien = rapide à l'octet ;
//   ② clés AN, moteur en MODE TEST (ⓕ, « würde läuten ») : idem ;
//   ③ clé du lot ABSENTE (réglages posés dans la table, lignes du moteur présentes) : hier — moteur = ancien = rapide.
//  DONNÉES INVENTÉES, aucune personne, aucune donnée de paie.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { rejoue, berlinTag, verantwortungVon, leitungZiel } from "../reglerSimulation.js";
import { rejoueSchnell } from "../reglerSimulationSchnell.js";
import { motorZeilenSetzen } from "./_verantwortung-motor.js";

const J = (x) => JSON.stringify(x);
const G2 = "zwilling:eskalation_1204";
const CLE = "zwilling:eskalation_verantwortung_1204";
const VW = KONTEN.teamleiter.sub;   // Träger de « verwaltung »
const EL = KONTEN.einsatzleiter.sub;   // Träger de « einsatzleitung » (la leitung_funktion globale d'hier)
const QM = KONTEN.qm.sub;   // Träger de « qm »
const TAGE = ["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07", "2026-11-08", "2026-11-09", "2026-11-10",
  "2026-11-11", "2026-11-12", "2026-11-13"];
const TAKT = 360;
const S1 = (f, titel) => ({ nr: 1, funktion_id: f, titel, frist_werktage: 1 });
/** les Abläufe : [id, nom, étapes, classé « frei » ?, fonction responsable (null : aucune), par l'Übernehmen ?] */
const ABLAEUFE = [
  ["va_fremd", "Fremd verantwortet", [S1("verwaltung", "Mappe sichten")], true, "qm", true],
  ["va_selbst", "Selbst verantwortet", [S1("verwaltung", "Ablage sichten"), { nr: 2, funktion_id: "einsatzleitung", titel: "Lage sichten", frist_werktage: 1 }], true, "verwaltung", true],
  ["va_ohne", "Ohne Verantwortung", [S1("verwaltung", "Ordner sichten")], true, null, false],
  ["va_leer", "Leere Verantwortung", [S1("verwaltung", "Liste sichten")], true, "lager", true],
  ["va_schutz", "Nicht freigegeben", [S1("verwaltung", "Akte sichten"), { nr: 2, funktion_id: "einsatzleitung", titel: "Plan sichten", frist_werktage: 1 }], false, "einsatzleitung", true],
];
const ERG = { art: "eskalation_verantwortung", von: "2026-10-01", stichtag: "2026-11-01", leitung_alt: 1, leitung_neu: 1 };

async function szenario({ an, test = false }) {
  // rot-o (11.12, PIN) : + 20261208034000/034100 (Zwilling « mein Fokus » : exigent 201990, 20261207210500 et netz_schritt_profil_offen des lots écartés de ce monde) — elles sortent avec eux, ajout de liste comme 162200f00f / 6c08d235ae ; aucune assertion touchée
  const db = await weltAufbauen({ ohne: ["20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261207210500_netz_schritt_profil.sql", "20261207070500_netz_profil_teile.sql", "20261206120500_netz_profil_empfang.sql", "20261204201900_netz_eskalation_deckel.sql", "20261204201910_netz_eskalation_ablauf.sql", "20261204201950_netz_verantwortung_motor.sql", "20261204201990_netz_schritt_ende_greffe.sql"] })   /* M40-T1G : + 201990 (sa garde exige 201950) */   /* M10-A16b : + 201910 (A1b repose ketten sur 201900) */;   // M10-A16 (04.12) intégration 6 : + 201900 (le plafond G2 repart de 100050 et retire la ligne T17 de ketten ; 201950 la remet, prouvé par a16-verantwortung-motor) ; le monde du lot T17 SANS 201950 (les 3 lignes du moteur y sont posées par le banc, sur le corps en vigueur ; 201950 = ces mêmes lignes, prouvé à l'octet par a16-verantwortung-motor-1204-pglite) (hier : weltAufbauen())   // PROFIL (06.12) lot 1 : + 20261206120500 (repose ticken, ausfuehren et trois corps d'Ablauf APRÈS 201950/201990 ; il en dépend, il sort avec eux — assertions inchangées)   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les cinq corps du lot 1 et en dépend) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste
  const Q = async (sql, p) => (await db.query(sql, p)).rows;
  const E1 = async (sql, p) => (await Q(sql, p))[0];
  const ALS = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await Q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await Q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  await motorZeilenSetzen(db);
  await Q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  const heute = (t) => Q("select set_config('tb.heute', $1, false)", [t]);
  await heute(TAGE[0]);
  await Q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [J({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an", "netz:zwilling_verlauf_1201": "an",
      "netz:echtbetrieb_freigabe": "an", "netz:stufen_1201": "an", [G2]: "an", [CLE]: "an" })]);
  await Q(`insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2),
    ('qm', 'QM', 3), ('lager', 'Lager', 4) on conflict do nothing`);
  await Q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null),
    (gen_random_uuid(), $3, 'qm', 'haupt', '2026-01-01', null)`, [EL, VW, QM]);
  const klasse = (art, element, fp) => Q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    values ($1, $2, 'frei', 'Banc T17', md5($3)) on conflict (art, element) do update set kategorie = 'frei', fingerabdruck = excluded.fingerabdruck`, [art, element, fp]);
  for (const [id, name, schritte, frei] of ABLAEUFE) {
    await Q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, name, J(schritte)]);
    if (frei) {
      await klasse("ablauf", id, name);
      for (const s of schritte) await klasse("schritt", `${id}#${s.nr}`, `${s.funktion_id}|${s.titel}`);
    }
  }
  expect(await ALS("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', 1) r",
    [J({ testmodus: test, max_glocken_pro_empfaenger_tag: 20, max_glocken_pro_lauf: 20 })])).toMatchObject({ version: 2 });
  for (const [id] of ABLAEUFE) expect(await ALS("chefin", "select public.netz_motor_stufe_setzen('ablauf', $1, 'erinnern', 3, 'banc') r", [id])).toMatchObject({ stufe: 3 });
  // la fonction responsable : par l'Übernehmen de la Leitung ; l'Ablauf non classé « frei » refuse une fonction hors de son cercle
  const refus = await ALS("chefin", "select public.netz_verantwortung_anwenden($1::jsonb, 'Banc Gleichlauf', 0, $2::jsonb) r",
    [J({ art: "eskalation_verantwortung", ablauf_id: "va_schutz", funktion_id: "qm" }), J(ERG)]);
  for (const [id, , , , funktion, rpc] of ABLAEUFE) {
    if (!rpc) continue;
    const r = await ALS("chefin", "select public.netz_verantwortung_anwenden($1::jsonb, 'Banc Gleichlauf', 0, $2::jsonb) r",
      [J({ art: "eskalation_verantwortung", ablauf_id: id, funktion_id: funktion }), J(ERG)]);
    expect(r, id).toMatchObject({ ablauf_id: id, funktion_id: funktion });
  }
  if (!an) await Q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
  for (const [id, , schritte] of ABLAEUFE) {
    for (const s of schritte) {
      await Q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ($1, $2, 'a1', 'motor', $3, $4, $5, '2026-10-30 08:00+00')`, [id, s.nr, s.funktion_id, s.funktion_id === "verwaltung" ? VW : EL, TAGE[0]]);
    }
  }
  const mitternacht = async (tag) => Date.parse((await E1("select to_char(($1::date::timestamp at time zone 'Europe/Berlin') at time zone 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') t", [tag])).t);
  const iso = (t) => new Date(t).toISOString();
  const s0 = iso(await mitternacht(TAGE[0]));
  await Q(`update public.netz_motor_uhr set an_seit = $1, echt_seit = $2, stufen_seit = $1, letzter_lauf = now(), letzter_modus = $3 where id = 1`,
    [s0, test ? null : s0, test ? "test" : "echt"]);
  const jetzt = async () => (await E1("select clock_timestamp()::text t")).t;
  const umstellen = async (t0, P) => {
    await Q(`update public.netz_motor_aktionen set faellig_ab = case when faellig_ab >= $1::timestamptz then $2::timestamptz + (faellig_ab - erstellt_am) else faellig_ab end,
      erstellt_am = case when erstellt_am >= $1::timestamptz then $2::timestamptz else erstellt_am end,
      erledigt_am = case when erledigt_am >= $1::timestamptz then $2::timestamptz else erledigt_am end`, [t0, P]);
    await Q(`update public.netz_motor_vorgaenge set eroeffnet_am = case when eroeffnet_am >= $1::timestamptz then $2::timestamptz else eroeffnet_am end,
      geschlossen_am = case when geschlossen_am >= $1::timestamptz then $2::timestamptz else geschlossen_am end`, [t0, P]);
  };
  const dauer = [];
  for (const tag of TAGE) {
    await heute(tag);
    const m = await mitternacht(tag);
    for (let k = 0; k * TAKT < 1440; k += 1) {
      const P = iso(m + k * TAKT * 60_000);
      const t0 = await jetzt();
      const t = performance.now();
      await Q("select public.netz_motor_ticken()");
      dauer.push(performance.now() - t);
      await umstellen(t0, P);
    }
  }
  const echt = await Q(`select schluessel, aktion, ablauf_id, nr, palier, zustand, stufe, to_char(erstellt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') tag,
      coalesce(cardinality(empfaenger), 0) n, coalesce(empfaenger, '{}'::uuid[])::text[] wer
    from public.netz_motor_aktionen where simuliert = $1 order by erstellt_am, schluessel`, [test]);
  const gf = (await E1("select public.netz_motor_empfaenger(4, null, $1::date)::text[] g", [TAGE[0]])).g;
  if (!an) await Q("update public.app_config set value = value || jsonb_build_object($1::text, 'aus') where key = 'read_from'", [CLE]);
  const verlauf = await ALS("chefin", "select public.netz_zwilling_verlauf($1) r", [TAGE.length - 1]);
  const reglages = await E1("select count(*)::int n from public.netz_eskalation_verantwortung where funktion_id is not null");
  const ein = { werte: verlauf.einstellungen.werte, stufen: verlauf.stufen };
  const opts = { stichtag: TAGE.at(-1), takt: TAKT, stufenSchalter: verlauf.schalter.stufen_an };
  return { db, Q, E1, ALS, echt, gf, verlauf, ein, opts, refus, dauer, reglages, alt: rejoue(verlauf, ein, opts), schnell: rejoueSchnell(verlauf, ein, opts) };
}

/** un geste comparable : Ablauf#nr, palier, état, jour, nombre de destinataires */
const linieEcht = (S) => S.echt.filter((a) => a.aktion === "erinnern").map((a) => `${a.ablauf_id}#${a.nr}|${a.palier}|${a.zustand}|${a.tag}|${a.n}`).sort();
const linieZw = (r) => r.aktionen.filter((a) => a.aktion === "erinnern").map((a) => `${a.ablauf_id}#${a.nr}|${a.palier}|${a.zustand}|${berlinTag(Date.parse(a.erstellt_am))}|${a.empfaenger}`).sort();
const paliers = (zeilen, schritt) => zeilen.filter((z) => z.startsWith(`${schritt}|`)).map((z) => { const [, p, , tag, n] = z.split("|"); return `${p}@${tag.slice(5)}×${n}`; });
/** QUI : la personne du moteur (uuid) pour chaque rappel de palier 3, et le RÔLE du jumeau pour le même geste */
const werEcht = (S) => Object.fromEntries(S.echt.filter((a) => a.aktion === "erinnern" && a.palier === 3).map((a) => [`${a.ablauf_id}#${a.nr}`, [...a.wer].sort()]));
const rolleZw = (r) => Object.fromEntries(r.aktionen.filter((a) => a.aktion === "erinnern" && a.palier === 3).map((a) => [`${a.ablauf_id}#${a.nr}`, a.rolle]));
const MARKEN = { "@verantwortung": { va_fremd: "qm", va_leer: "lager", va_schutz: "einsatzleitung", va_selbst: "verwaltung" },
  "va_fremd#verantwortung": "qm", "va_leer#verantwortung": "lager", "va_schutz#verantwortung": "einsatzleitung", "va_selbst#verantwortung": "verwaltung" };

describe("① clés AN, moteur réel : le palier Leitung va à la fonction responsable de l'Ablauf ; les jumeaux font de même", () => {
  let S;
  beforeAll(async () => { S = await szenario({ an: true }); }, 900_000);
  afterAll(async () => { await S?.db.close(); });

  it("liste blanche : l'Ablauf non classé « frei » refuse une fonction qui n'y porte aucune étape (22023)", () => {
    expect(S.refus).toMatch(/^22023 Nicht freigegeben/);
  });
  it("le verlauf porte les marques dans `eskalation` (et rien d'autre : aucune chaîne réglée)", () => {
    expect(S.verlauf.eskalation).toEqual(MARKEN);
    expect([...verantwortungVon(S.verlauf).entries()].sort()).toEqual(Object.entries(MARKEN["@verantwortung"]).sort());
    expect(leitungZiel(verantwortungVon(S.verlauf), "va_selbst", "verwaltung")).toBe("gf");
    expect(leitungZiel(verantwortungVon(S.verlauf), "va_selbst", "einsatzleitung")).toBe("verwaltung");
    expect(leitungZiel(verantwortungVon(S.verlauf), "va_ohne", "verwaltung")).toBeNull();
  });
  it("moteur : QUI sonne au palier 3 — fonction responsable, GF si elle porte l'étape, hier sans réglage, personne sans Träger", () => {
    const z = linieEcht(S);
    console.log(`[verantwortung] moteur AN : ${J(z)}`);
    const g = S.gf.length;
    expect(g).toBeGreaterThan(0);   // le monde du banc a une seule personne GF
    expect(werEcht(S)).toEqual({
      "va_fremd#1": [QM],   // la fonction responsable (qm) ≠ la fonction porteuse : son Träger
      "va_selbst#1": [...S.gf].sort(),   // l'étape est portée par la fonction responsable elle-même : la Geschäftsführung
      "va_selbst#2": [VW],   // l'étape de l'Einsatzleitung : la fonction responsable (verwaltung)
      "va_ohne#1": [EL],   // sans réglage : la leitung_funktion globale d'hier
      "va_leer#1": [],   // la fonction responsable n'a pas de Träger : personne (kein_empfaenger), l'échelle monte
      "va_schutz#1": [EL],   // Ablauf non classé : la fonction responsable est de son cercle (einsatzleitung)
      "va_schutz#2": [...S.gf].sort(),
    });
    expect(paliers(z, "va_fremd#1")).toEqual(["1@11-03×1", "2@11-04×0", "3@11-05×1", `4@11-09×${g}`]);
    expect(paliers(z, "va_selbst#1")).toEqual(["1@11-03×1", "2@11-04×0", `3@11-05×${g}`, `4@11-09×${g}`]);
    expect(paliers(z, "va_leer#1")).toEqual(["1@11-03×1", "2@11-04×0", "3@11-05×0", `4@11-09×${g}`]);
    expect(S.echt.filter((a) => a.aktion !== "erinnern")).toEqual([]);   // le palier ne fait que SONNER
    expect(S.echt.every((a) => a.zustand === "ausgefuehrt" || a.zustand === "kein_empfaenger")).toBe(true);
    expect(S.echt.every((a) => a.stufe === 3)).toBe(true);   // le niveau est celui d'hier (le lot ne juge aucun niveau)
  });
  it("jumeau ancien = moteur ; jumeau rapide = moteur ; rapide = ancien À L'OCTET (takt 360 et 60 ; testmodus einstellung / aus)", () => {
    expect(linieZw(S.alt)).toEqual(linieEcht(S));
    expect(linieZw(S.schnell)).toEqual(linieEcht(S));
    expect(J(S.schnell)).toBe(J(S.alt));
    for (const takt of [60]) for (const testmodus of ["einstellung", "aus"]) {
      const o = { ...S.opts, takt, testmodus };
      expect(J(rejoueSchnell(S.verlauf, S.ein, o)), `${takt} ${testmodus}`).toBe(J(rejoue(S.verlauf, S.ein, o)));
    }
  });
  it("le RÔLE du jumeau = la PERSONNE du moteur (traeger:<fonction responsable> / gf / traeger:<leitung_funktion>)", () => {
    expect(rolleZw(S.alt)).toEqual({ "va_fremd#1": "traeger:qm", "va_selbst#1": "gf", "va_selbst#2": "traeger:verwaltung", "va_ohne#1": "traeger:einsatzleitung",
      "va_leer#1": null, "va_schutz#1": "traeger:einsatzleitung", "va_schutz#2": "gf" });
    // la GF au palier 3 est une cloche de la GF (résumé du jumeau) ; le rapport par rôle la range sous « gf »
    expect(S.alt.bericht.empfaenger.map((e) => e.rolle)).toEqual(expect.arrayContaining(["gf", "traeger:qm", "traeger:verwaltung", "traeger:einsatzleitung"]));
  });
  it("sans les marques (la réponse d'hier), le jumeau sonne la leitung_funktion globale partout — tout dépend de verlauf.eskalation", () => {
    const ohne = { ...S.verlauf, eskalation: {} };
    const r = rejoue(ohne, S.ein, S.opts);
    for (const [s, rolle] of Object.entries(rolleZw(r))) expect(rolle, s).toBe("traeger:einsatzleitung");
    expect(J(rejoueSchnell(ohne, S.ein, S.opts))).toBe(J(r));
    const ganzOhne = { ...S.verlauf }; delete ganzOhne.eskalation;
    expect(J(rejoue(ganzOhne, S.ein, S.opts))).toBe(J(r));
    expect(J(rejoue({ ...S.verlauf, eskalation: { "@verantwortung": {} } }, S.ein, S.opts))).toBe(J(r));
  });
  it("temps : un passage du moteur (petit monde, clés AN) — mesuré", () => {
    const max = Math.max(...S.dauer);
    console.log(`[verantwortung] passage AN (petit monde) : max ${Math.round(max)} ms sur ${S.dauer.length}`);
    expect(max).toBeLessThan(1000);
  });
});

describe("② clés AN, moteur en mode test (ⓕ : « würde läuten ») : mêmes gestes, mêmes destinataires", () => {
  let S;
  beforeAll(async () => { S = await szenario({ an: true, test: true }); }, 900_000);
  afterAll(async () => { await S?.db.close(); });

  it("moteur (simuliert) = ancien = rapide ; le palier 3 simulé porte les destinataires de la fonction responsable", () => {
    const z = linieEcht(S);
    console.log(`[verantwortung] moteur test : ${J(z)}`);
    expect(z.length).toBeGreaterThan(0);
    expect(S.echt.every((a) => a.zustand === "simuliert")).toBe(true);
    expect(werEcht(S)).toMatchObject({ "va_fremd#1": [QM], "va_selbst#1": [...S.gf].sort(), "va_selbst#2": [VW], "va_ohne#1": [EL], "va_leer#1": [] });
    expect(linieZw(S.alt)).toEqual(z);
    expect(linieZw(S.schnell)).toEqual(z);
    expect(J(S.schnell)).toBe(J(S.alt));
    expect(rolleZw(S.alt)).toMatchObject({ "va_fremd#1": "traeger:qm", "va_selbst#1": "gf", "va_selbst#2": "traeger:verwaltung", "va_ohne#1": "traeger:einsatzleitung" });
  });
});

describe("③ clé du lot absente (réglages dans la table, lignes du moteur présentes) : hier, des deux côtés", () => {
  let S;
  beforeAll(async () => { S = await szenario({ an: false }); }, 900_000);
  afterAll(async () => { await S?.db.close(); });

  it("aucune marque ; le palier 3 sonne la leitung_funktion globale partout ; moteur = ancien = rapide ; ancien = rapide à l'octet", () => {
    expect(S.verlauf.eskalation).toEqual({});
    expect(S.reglages.n).toBe(4);   // les réglages SONT dans la table : seule la clé les retient
    for (const [s, wer] of Object.entries(werEcht(S))) expect(wer, s).toEqual([EL]);
    const z = linieEcht(S);
    for (const s of ["va_fremd#1", "va_selbst#1", "va_selbst#2", "va_ohne#1", "va_leer#1", "va_schutz#1", "va_schutz#2"]) {
      expect(paliers(z, s), s).toEqual(["1@11-03×1", "2@11-04×0", "3@11-05×1", `4@11-09×${S.gf.length}`]);
    }
    expect(linieZw(S.alt)).toEqual(z);
    expect(linieZw(S.schnell)).toEqual(z);
    expect(J(S.schnell)).toBe(J(S.alt));
  });
});
