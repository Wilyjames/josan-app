// ============================================================
//  LOT T1 (M10, 04.12) — clé SERVEUR netz:schritt_ende_1204 : la fin observée d'un Ablauf DÉMARRÉ PAR LE NETZ lance le suivant.
//  Migration 20261204200400_netz_schritt_ende.sql (+ inverse). Le MÊME scénario est joué dans trois mondes PGlite :
//   · BASE  = toutes les migrations SAUF 20261204200400 (le réseau d'hier) ;
//   · AUS   = avec 20261204200400, clé absente ;
//   · AN    = avec 20261204200400, clé « an ».
//  Scénario (un passage par jour, horloge des écritures recalée au minuit de Berlin du jour joué, comme le banc gleichlauf) :
//   jour 0 : quatre propositions « starten » (kalender:monatlich) au niveau 3 → le moteur démarre kette_t1, kette_vor, kette_offen, kette_nein
//            (étape 1 suivie, herkunft « motor », aucun dossier dans state:ketten) ;
//   après le jour 0 : « Schritt 1 erledigt melden » DÉCIDÉ (angenommen) pour kette_t1 et kette_vor ; pour kette_offen, un
//            « melden » resté « offen » ; pour kette_nein, un « melden » « verworfen » ;
//   après le jour 1 : « Schritt 2 erledigt melden » décidé pour kette_t1.
//  Attendu :
//   ① BASE (rouge d'hier) : aucun « melden » ne ferme rien — les étapes restent ouvertes, aucun relais, aucune fin ;
//   ② AUS = BASE à l'octet (md5 des gestes, des étapes, des compteurs, de netz_motor_dossiers et de tagesbericht_netz_lage) ;
//   ③ AN : kette_t1 étape 1 fermée (fakt_da) → relais → étape 2 → fermée → l'Ablauf est FINI : netz_motor_dossiers,
//      tagesbericht_netz_lage et netz_motor_fakt_da voient « ende:kette_t1 » ; jamais écrit dans state:ketten ;
//      kette_vor (fermeture au niveau 1) : PROPOSÉE seulement, l'étape reste ouverte ; kette_offen : rien ;
//   ④ GLEICHLAUF sous AN : le jumeau (netz_zwilling_verlauf → rejoue) fait les mêmes gestes que le moteur ;
//   ⑤ droits : les fonctions neuves ne sont pas appelables par authenticated ; clé « aus » / « AN » / « true » = AUS ;
//   ⑥ inverse : 55000 sous la clé AN ; clé AUS → les trois corps redeviennent ceux de BASE à l'octet, les fonctions neuves tombent.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { rejoue, berlinTag } from "../reglerSimulation.js";

const MIG = "20261204200400_netz_schritt_ende.sql";
const T17M = "20261204201950_netz_verantwortung_motor.sql";
const T1G = "20261204201990_netz_schritt_ende_greffe.sql";   // M40-T1G (04.12) lot T1-greffe : 201990 exige 201950 (sa garde) — hors du monde du lot T1 avec lui (hier : —)   // M10-A16 (04.12) intégration 6 (hier : —)
const P1 = "20261206120500_netz_profil_empfang.sql";   // PROFIL (06.12) lot 1 : repose ticken et ausfuehren après 201950/201990 — hors du monde du lot T1 avec eux (hier : —)
const P2 = "20261207070500_netz_profil_teile.sql";   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les cinq corps du lot 1 et en dépend) — ajout de liste
// rot-o (11.12, PIN) : + 20261208034000/034100 (Zwilling « mein Fokus » : exigent 201990, 20261207210500 et netz_schritt_profil_offen des lots écartés de ce monde) — elles sortent avec eux, ajout de liste comme 162200f00f / 6c08d235ae ; aucune assertion touchée
const V3 = ["20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261208023000_netz_dossier_profil_aktuell.sql"];   // MOTIF train-1208d : + 20261208023000 (lot DP, exige 200400 et les lots 1-2 : hors du monde du lot T1) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste
const SP = "20261207210500_netz_schritt_profil.sql";   // M3-NS (07.12) : exige le lot 2 — hors du monde du lot T1 avec lui (ajout de liste)
const INVERSE = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261204200400_netz_schritt_ende_inverse.sql"), "utf8");
const EL = KONTEN.einsatzleiter.sub;
const VW = KONTEN.teamleiter.sub;
const VT = KONTEN.unterkunft.sub;
const TAGE = ["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06"];
const ABLAEUFE = [
  ["kette_t1", "Kette T1", [{ nr: 1, funktion_id: "verwaltung", titel: "Vorbereiten", frist_werktage: 5 }, { nr: 2, funktion_id: "einsatzleitung", titel: "Abschliessen", frist_werktage: 5 }]],
  ["kette_vor", "Kette vorgeschlagen", [{ nr: 1, funktion_id: "verwaltung", titel: "Pruefen", frist_werktage: 5 }, { nr: 2, funktion_id: "verwaltung", titel: "Ablegen", frist_werktage: 5 }]],
  ["kette_offen", "Kette offen", [{ nr: 1, funktion_id: "verwaltung", titel: "Sichten", frist_werktage: 5 }, { nr: 2, funktion_id: "verwaltung", titel: "Ablegen", frist_werktage: 5 }]],
  ["kette_nein", "Kette verworfen", [{ nr: 1, funktion_id: "verwaltung", titel: "Sichten", frist_werktage: 5 }, { nr: 2, funktion_id: "verwaltung", titel: "Ablegen", frist_werktage: 5 }]],
];
const STUFEN = [["kette_t1", "starten", 3], ["kette_t1", "schliessen", 3], ["kette_t1", "weitergeben", 3],
  ["kette_vor", "starten", 3], ["kette_vor", "schliessen", 1], ["kette_vor", "weitergeben", 3],
  ["kette_offen", "starten", 3], ["kette_offen", "schliessen", 3], ["kette_offen", "weitergeben", 3],
  ["kette_nein", "starten", 3], ["kette_nein", "schliessen", 3], ["kette_nein", "weitergeben", 3]];
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;
const md5 = (x) => crypto.createHash("md5").update(JSON.stringify(x)).digest("hex");
const ohneId = (x) => JSON.parse(JSON.stringify(x).replace(UUID, "<id>"));
const KORPUSSE = ["netz_motor_ticken", "netz_motor_dossiers", "tagesbericht_netz_lage"];

/** Un monde, le scénario joué jour par jour. */
async function welt({ mitT1, schalter = {} }) {
  const db = await weltAufbauen(mitT1 ? { ohne: ["20261216400100_jumeau_nr_grenze.sql", ...V3, SP, P2, P1, T17M, T1G, "20261214120700_autopilot_nk_netz.sql"] } : { ohne: ["20261216400100_jumeau_nr_grenze.sql", ...V3, MIG, SP, P2, P1, T17M, T1G, "20261214120700_autopilot_nk_netz.sql"] });   // PROFIL (06.12) lot 1 : + 20261206120500 (repose ticken, ausfuehren et trois corps d'Ablauf APRÈS 201950/201990 ; il en dépend, il sort avec eux — assertions inchangées)   // M10-A16 (04.12) intégration 6 : + T17M dans « ohne » (201950 repose ticken = corps 200400 + lignes « -- lot T17 » ; le monde du lot T1 s'arrête avant) (hier : {} / { ohne: ["20261216400100_jumeau_nr_grenze.sql", MIG] })   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les cinq corps du lot 1 et en dépend) — ajout de liste   // C8 17.12 : sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps comparés ici)
  const Q = async (sql, p) => (await db.query(sql, p)).rows;
  const E1 = async (sql, p) => (await Q(sql, p))[0];
  const ALS = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await Q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await Q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  const korpus = async () => Object.fromEntries(await Promise.all(KORPUSSE.map(async (f) =>
    [f, (await E1("select p.prosrc from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1", [f])).prosrc])));
  const korpusVorher = await korpus();
  await Q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  const heute = (t) => Q("select set_config('tb.heute', $1, false)", [t]);
  await heute(TAGE[0]);
  await Q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [JSON.stringify({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an", "netz:stufen_1201": "an",
      "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", ...schalter })]);
  await Q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await Q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null),
    (gen_random_uuid(), $3, 'verwaltung', 'vertretung', '2026-01-01', 1)`, [EL, VW, VT]);
  for (const [id, name, schritte] of ABLAEUFE) {
    await Q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, name, JSON.stringify(schritte)]);
  }
  expect(await ALS("chefin", "select public.netz_motor_einstellungen_setzen('{\"testmodus\": false}'::jsonb, 'banc', 1) r")).toMatchObject({ version: 2 });
  for (const [element, aktion, st] of STUFEN) {
    expect(await ALS("chefin", "select public.netz_motor_stufe_setzen('ablauf', $1, $2, $3, 'banc') r", [element, aktion, st])).toMatchObject({ stufe: st });
  }
  await Q("insert into public.app_state (key, value) values ('state:ketten', '[]') on conflict (key) do update set value = excluded.value");
  const mitternacht = async (tag) => Date.parse((await E1("select to_char(($1::date::timestamp at time zone 'Europe/Berlin') at time zone 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') t", [tag])).t);
  const iso = (t) => new Date(t).toISOString();
  const s0 = iso(await mitternacht(TAGE[0]));
  await Q("update public.netz_motor_uhr set an_seit = $1, echt_seit = $1, stufen_seit = $1, letzter_lauf = now(), letzter_modus = 'echt' where id = 1", [s0]);
  const jetzt = async () => (await E1("select clock_timestamp()::text t")).t;
  const umstellen = async (t0, P) => {
    await Q(`update public.netz_motor_aktionen set faellig_ab = case when faellig_ab >= $1::timestamptz then $2::timestamptz + (faellig_ab - erstellt_am) else faellig_ab end,
      erstellt_am = case when erstellt_am >= $1::timestamptz then $2::timestamptz else erstellt_am end,
      erledigt_am = case when erledigt_am >= $1::timestamptz then $2::timestamptz else erledigt_am end`, [t0, P]);
    await Q(`update public.netz_motor_vorgaenge set eroeffnet_am = case when eroeffnet_am >= $1::timestamptz then $2::timestamptz else eroeffnet_am end,
      geschlossen_am = case when geschlossen_am >= $1::timestamptz then $2::timestamptz else geschlossen_am end`, [t0, P]);
  };
  const vorschlag = (tun, ablauf, nr, stand, T) => Q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stand, erstellt_am, entschieden_am)
    values ($1, $2, $3, 'monatlich:2026-11', 'kalender:monatlich', $4, $5::timestamptz, case when $4 = 'offen' then null else $5::timestamptz end)`, [tun, ablauf, nr, stand, T]);
  const zaehler = [];
  for (const [i, tag] of TAGE.entries()) {
    await heute(tag);
    const P = iso(await mitternacht(tag));
    if (i === 0) for (const [a] of ABLAEUFE) await vorschlag("starten", a, null, "offen", P);
    const t0 = await jetzt();
    zaehler.push((await E1("select public.netz_motor_ticken() r")).r);
    await umstellen(t0, P);
    const M = iso(Date.parse(P) + 60_000);   // un geste humain : une minute après le passage
    if (i === 0) {
      await vorschlag("melden", "kette_t1", 1, "angenommen", M);
      await vorschlag("melden", "kette_vor", 1, "angenommen", M);
      await vorschlag("melden", "kette_offen", 1, "offen", M);
      await vorschlag("melden", "kette_nein", 1, "verworfen", M);   // une proposition par (tun, Ablauf, étape, Anlass) : index tagesbericht_netz_vorschlaege_einmal
    }
    if (i === 1) await vorschlag("melden", "kette_t1", 2, "angenommen", M);
  }
  const echt = await Q(`select schluessel, aktion, ablauf_id, nr, palier, zustand, stufe, simuliert, grund,
      to_char(erstellt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') tag, to_char(erledigt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') etag,
      coalesce(cardinality(empfaenger), 0) n from public.netz_motor_aktionen order by erstellt_am, ablauf_id, aktion, nr, schluessel`);
  const vorgaenge = await Q(`select ablauf_id, nr, anlass, herkunft, stand, grund, geschlossen_von,
      to_char(eroeffnet_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') auf, to_char(geschlossen_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') zu
    from public.netz_motor_vorgaenge order by ablauf_id, nr`);
  const dossiers = (await E1("select public.netz_motor_dossiers() r")).r;
  const lage = (await E1("select public.tagesbericht_netz_lage(now()) r")).r;
  const ketten = (await E1("select value from public.app_state where key = 'state:ketten'")).value;
  const verlauf = await ALS("chefin", "select public.netz_zwilling_verlauf($1) r", [TAGE.length - 1]);
  return { db, Q, E1, ALS, echt, vorgaenge, dossiers, lage, ketten, verlauf, zaehler, korpusVorher, korpus };
}

const linie = (x) => `${x.aktion}|${x.ablauf_id}|${x.nr ?? "-"}|${x.palier ?? "-"}|${x.zustand}|${x.grund ?? "-"}|${x.tag}|${x.etag ?? "-"}|${x.n}`;
// le jumeau ne rend pas la raison d'un geste (reglerSimulation, sortie) : la raison est vérifiée côté moteur (③)
const zwLinie = (a) => linie({ aktion: a.aktion, ablauf_id: a.ablauf_id, nr: a.aktion === "starten" || a.aktion === "erinnern" ? null : a.nr,
  palier: a.palier, zustand: a.zustand, grund: null, tag: berlinTag(Date.parse(a.erstellt_am)),
  etag: a.zustand === "simuliert" || !a.erledigt_am ? null : berlinTag(Date.parse(a.erledigt_am)), n: a.empfaenger });
const echtZw = (x) => linie({ ...x, nr: x.aktion === "starten" || x.aktion === "erinnern" ? null : x.nr, grund: null });
const fingerabdruck = (W) => ({
  echt: md5(ohneId(W.echt.map((x) => ({ ...x, schluessel: x.schluessel })))),
  vorgaenge: md5(W.vorgaenge), zaehler: md5(W.zaehler), dossiers: md5(W.dossiers),
  lage: md5(ohneId({ ...W.lage, glocken: (W.lage.glocken || []).map((g) => ({ typ: g.typ, objekt: g.objekt })) })), ketten: md5(W.ketten),
});

let BASE; let AUS; let AN;
beforeAll(async () => {
  BASE = await welt({ mitT1: false });
  AUS = await welt({ mitT1: true });
  AN = await welt({ mitT1: true, schalter: { "netz:schritt_ende_1204": "an" } });
}, 1_800_000);
afterAll(async () => { await BASE?.db.close(); await AUS?.db.close(); await AN?.db.close(); });

describe("T1 · ① le réseau d'hier (BASE) : un « melden » décidé ne ferme rien", () => {
  it("le moteur a démarré les quatre Abläufe (étape 1, herkunft motor, sans dossier)", () => {
    expect(BASE.vorgaenge.filter((v) => v.nr === 1).map((v) => `${v.ablauf_id}:${v.herkunft}:${v.auf}`))
      .toEqual(["kette_nein:motor:2026-11-02", "kette_offen:motor:2026-11-02", "kette_t1:motor:2026-11-02", "kette_vor:motor:2026-11-03"]);   // la 4e cloche du jour à la Verwaltung attend le lendemain (max_glocken_pro_empfaenger_tag = 3, règle d'hier)
    expect(BASE.ketten).toBe("[]");
  });
  it("ROUGE D'HIER : aucune fermeture, aucun relais, aucune étape 2, aucune fin", () => {
    expect(BASE.echt.filter((x) => x.aktion === "schliessen" || x.aktion === "weitergeben")).toEqual([]);
    expect(BASE.vorgaenge.every((v) => v.stand === "offen" && v.nr === 1)).toBe(true);
    expect(BASE.dossiers).toEqual([]);
    expect(BASE.lage.dossiers).toEqual([]);
  });
});

describe("T1 · ② clé AUS (absente) = BASE à l'octet", () => {
  it("md5 : gestes, étapes, compteurs, netz_motor_dossiers, tagesbericht_netz_lage, state:ketten", () => {
    expect(fingerabdruck(AUS)).toEqual(fingerabdruck(BASE));
  });
  it("le jumeau d'hier aussi (verlauf rejoué à l'identique)", () => {
    const z = (W) => rejoue(W.verlauf, { werte: W.verlauf.einstellungen.werte, stufen: W.verlauf.stufen }, { stichtag: TAGE.at(-1), takt: 1440, stufenSchalter: true })
      .aktionen.map(zwLinie).sort();
    expect(z(AUS)).toEqual(z(BASE));
  });
  it("« aus », « AN », « true », vide, booléen : la clé reste éteinte", async () => {
    for (const v of ["aus", "AN", "true", "", true]) {
      await AUS.Q("update public.app_config set value = value || jsonb_build_object('netz:schritt_ende_1204', $1::jsonb) where key = 'read_from'", [JSON.stringify(v)]);
      expect((await AUS.E1("select public.netz_schritt_ende_an() r")).r).toBe(false);
    }
    await AUS.Q("update public.app_config set value = value - 'netz:schritt_ende_1204' where key = 'read_from'");
    expect((await AUS.E1("select public.netz_schritt_ende_an() r")).r).toBe(false);
  });
});

describe("T1 · ③ clé AN : « melden » ferme vraiment, la fin observée lance le suivant", () => {
  it("kette_t1 : étape 1 fermée (fakt_da, moteur) → relais → étape 2 → fermée ; l'Ablauf est fini", () => {
    const t1 = AN.vorgaenge.filter((v) => v.ablauf_id === "kette_t1").map((v) => `${v.nr}:${v.herkunft}:${v.stand}:${v.grund}:${v.geschlossen_von}:${v.auf}>${v.zu}`);
    expect(t1).toEqual(["1:motor:geschlossen:fakt_da:motor:2026-11-02>2026-11-03", "2:motor:geschlossen:fakt_da:motor:2026-11-03>2026-11-04"]);
    const g = AN.echt.filter((x) => x.ablauf_id === "kette_t1" && x.aktion !== "erinnern").map((x) => `${x.aktion}:${x.nr ?? "-"}:${x.zustand}:${x.grund ?? "-"}:${x.etag}`);
    expect(g).toEqual(["starten:1:ausgefuehrt:-:2026-11-02", "schliessen:1:ausgefuehrt:fakt_da:2026-11-03", "weitergeben:2:ausgefuehrt:-:2026-11-03",
      "schliessen:2:ausgefuehrt:fakt_da:2026-11-04", "weitergeben:3:hinfaellig:-:2026-11-04"]);   // le relais après la DERNIÈRE étape tombe (hinfaellig, aucune étape 3 au modèle) : comportement d'hier de netz_motor_ausfuehren, même chose au jumeau
  });
  it("la fin est un fait : netz_motor_dossiers, tagesbericht_netz_lage et netz_motor_fakt_da voient « ende:kette_t1 »", async () => {
    expect(AN.dossiers).toEqual([{ modell: "kette_t1", anlass: "2026_11", abgebrochen: false, schritte: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "erledigt" }] }]);
    expect(AN.lage.dossiers.map((d) => d.id)).toEqual(["funktion_folge:kette_t1:2026_11"]);
    const lage = { heute: TAGE.at(-1), dossiers: AN.dossiers };
    expect((await AN.E1("select public.netz_motor_fakt_da('ende:kette_t1', 'kette_t1:2026_11', $1::jsonb) r", [JSON.stringify(lage)])).r).toBe(true);
    expect((await AN.E1("select public.netz_motor_fakt_da('ende:kette_vor', 'kette_vor:2026_11', $1::jsonb) r", [JSON.stringify(lage)])).r).toBe(false);
  });
  it("jamais écrit dans state:ketten (une valeur calculée)", () => {
    expect(AN.ketten).toBe("[]");
  });
  it("kette_vor (fermeture au niveau 1) : PROPOSÉE à la Leitung, l'étape reste ouverte, aucun relais", () => {
    expect(AN.echt.filter((x) => x.ablauf_id === "kette_vor" && x.aktion !== "erinnern" && x.aktion !== "starten").map((x) => `${x.aktion}:${x.nr}:${x.zustand}:${x.stufe}:${x.grund}`))
      .toEqual(["schliessen:1:vorgeschlagen:1:fakt_da"]);
    expect(AN.vorgaenge.filter((v) => v.ablauf_id === "kette_vor").map((v) => `${v.nr}:${v.stand}`)).toEqual(["1:offen"]);
  });
  it("kette_offen / kette_nein : un « melden » offen ou verworfen ne ferme rien", () => {
    expect(AN.echt.filter((x) => ["kette_offen", "kette_nein"].includes(x.ablauf_id) && ["schliessen", "weitergeben"].includes(x.aktion))).toEqual([]);
    expect(AN.vorgaenge.filter((v) => ["kette_offen", "kette_nein"].includes(v.ablauf_id)).map((v) => `${v.ablauf_id}:${v.nr}:${v.stand}`)).toEqual(["kette_nein:1:offen", "kette_offen:1:offen"]);
  });
  it("netz_schritt_ende_meldungen ne rend que les « melden » DÉCIDÉS d'étapes ouvertes nées du moteur", async () => {
    const m = (await AN.E1("select public.netz_schritt_ende_meldungen() r")).r;
    expect(Object.keys(m)).toEqual(["kette_vor#1|2026_11"]);
  });
});

describe("T1 · ④ GLEICHLAUF sous la clé AN : le jumeau fait les mêmes gestes que le moteur", () => {
  it("mêmes gestes, geste par geste (aktion, Ablauf, étape, palier, état, raison, jours, destinataires)", () => {
    const zw = rejoue(AN.verlauf, { werte: AN.verlauf.einstellungen.werte, stufen: AN.verlauf.stufen }, { stichtag: TAGE.at(-1), takt: 1440, stufenSchalter: true });
    expect(zw.aktionen.map(zwLinie).sort()).toEqual(AN.echt.map(echtZw).sort());
    expect(AN.echt.length).toBeGreaterThanOrEqual(7);
  });
});

describe("T1 · ⑤ droits", () => {
  it("les fonctions neuves : service_role seul (authenticated → 42501)", async () => {
    for (const f of ["netz_schritt_ende_an()", "netz_schritt_ende_meldungen()", "netz_schritt_ende_ketten('[]'::jsonb)",
      "netz_schritt_ende_kennung('x1')", "netz_schritt_ende_objekt('a:b', 'kalender:a')"]) {
      expect(String(await AN.ALS("chefin", `select public.${f}::text r`))).toMatch(/^42501/);
    }
  });
  it("search_path vide et SECURITY DEFINER partout", async () => {
    const r = await AN.Q(`select p.proname, p.prosecdef, p.proconfig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and (p.proname like 'netz_schritt_ende_%' or p.proname = any($1))`, [KORPUSSE]);
    expect(r.length).toBe(8);
    expect(r.every((x) => x.prosecdef && JSON.stringify(x.proconfig).includes("search_path="))).toBe(true);
  });
});

describe("T1 · ⑥ inverse (jamais joué d'office)", () => {
  it("refuse 55000 tant que la clé est AN ; clé AUS → corps de BASE à l'octet, fonctions neuves retirées", async () => {
    let code = null;
    try { await AN.db.exec(INVERSE); } catch (e) { code = e.code; }
    expect(code).toBe("55000");
    expect((await AN.korpus()).netz_motor_ticken).not.toBe(BASE.korpusVorher.netz_motor_ticken);
    await AN.Q("update public.app_config set value = value - 'netz:schritt_ende_1204' where key = 'read_from'");
    await AN.db.exec(INVERSE);
    expect(await AN.korpus()).toEqual(BASE.korpusVorher);
    expect((await AN.E1("select count(*)::int n from pg_proc where proname like 'netz_schritt_ende_%'")).n).toBe(0);
    expect((await AN.E1("select public.netz_motor_ticken() r")).r).toMatchObject({ lauf: "echt" });
  });
});
