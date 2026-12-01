// ============================================================
//  ZWILLING · SIMULATIONSBERICHT « ECHTBETRIEB (SIMULIERT) » — GLEICHLAUF (M9, 01.12 ; netz-simulationsbericht (echt), accord
//  M3). Le MÊME monde joué par le moteur PGlite en RÉEL (réglage testmodus=false ET clé netz:echtbetrieb_freigabe « an », un
//  passage par jour, horloge des écritures recalée au minuit de Berlin) et rejoué par le jumeau (`simuliereEchtbetrieb`,
//  testmodus « aus ») : les cloches par jour de Berlin × rôle du jumeau = celles que le moteur a RÉELLEMENT sonnées.
//   ① plafond PAR PASSAGE (max_glocken_pro_lauf = 2, quatre rappels dus le même jour) ;
//   ② plafond PAR DESTINATAIRE ET PAR JOUR (max_glocken_pro_empfaenger_tag = 3, arriéré de 4 : lissage, attente) ;
//   ③ RELAIS (weitergeben de niveau 3 après une fermeture de niveau 3 : la cloche du relais, comptée au plafond) ;
//   ④ « keine » : niveau 1 partout, personne ne répond — les Vorschläge restent, rien ne sonne, la montée est bloquée ;
//   ⑤ « alle » : niveau 1 partout, la Leitung répond « ja » (netz_motor_entscheiden) à CHAQUE geste « vorgeschlagen » une minute
//      après chaque passage, relais nés d'un « ja » compris, jusqu'à ce qu'il n'en reste aucun — le jumeau « alle » = le moteur.
//  Pour ①–⑤, le jumeau est nourri DEUX fois : (a) du verlauf du monde réel (ce que le moteur a fait) ; (b) du verlauf d'un monde
//  JUMEAU joué en MODE TEST (testmodus=true, clé de décision absente — l'historique qu'aura la propriétaire au moment de
//  décider) : (b) est la promesse de l'écran « ce que le réel aurait sonné ».
//  Aucune écriture hors des mondes PGlite jetables ; aucune migration. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { simuliereEchtbetrieb, rejoue } from "../reglerSimulation.js";

const EL = KONTEN.einsatzleiter.sub;
const VW = KONTEN.teamleiter.sub;
const VT = KONTEN.unterkunft.sub;
const ROLLE = { [EL]: "traeger:einsatzleitung", [VW]: "traeger:verwaltung", [VT]: "vertretung:verwaltung" };
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const TAGE = ["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07", "2026-11-08", "2026-11-09", "2026-11-10",
  "2026-11-11", "2026-11-12", "2026-11-13"];
const A = {
  bauabnahme: ["bauabnahme", "Bauabnahme", [{ nr: 1, funktion_id: "verwaltung", titel: "Abnahme vorbereiten", frist_werktage: 0 }]],
  einsatz: ["einsatz_check", "Einsatzcheck", [{ nr: 1, funktion_id: "einsatzleitung", titel: "Lage pruefen", frist_werktage: 0 }]],
  unfall: ["arbeitsunfall", "Arbeitsunfall", [{ nr: 1, funktion_id: "einsatzleitung", titel: "Unfall aufnehmen", frist_werktage: 0 },
    { nr: 2, funktion_id: "verwaltung", titel: "BG melden", frist_werktage: 1 }]],
};
const kette = (modell, anlass, staende) => [modell, anlass, staende];

/** ① plafond par passage : 4 étapes nées le 02.11, échéance 0 ; erinnern 3 ; 2 cloches par passage, plafond par personne levé */
const LAUF = { ablaeufe: [A.bauabnahme, A.einsatz], werte: { max_glocken_pro_lauf: 2, max_glocken_pro_empfaenger_tag: 50 },
  stufen: [["bauabnahme", "erinnern", 3], ["einsatz_check", "erinnern", 3]],
  ketten: () => [kette("bauabnahme", "a1", ["offen"]), kette("bauabnahme", "a2", ["offen"]), kette("einsatz_check", "x1", ["offen"]), kette("einsatz_check", "x2", ["offen"])] };
/** ② plafond par destinataire et par jour : arriéré de 4 (verwaltung), 3 par personne et par jour, 25 par passage */
const EMPF = { ablaeufe: [A.bauabnahme, A.einsatz], werte: { max_glocken_pro_lauf: 25, max_glocken_pro_empfaenger_tag: 3 }, backlog: 4,
  stufen: [["bauabnahme", "erinnern", 3], ["einsatz_check", "erinnern", 3]], ketten: () => [kette("einsatz_check", "x1", ["offen"])] };
/** ③ relais : fermeture 3, relais 3, rappels 3 ; u1 fait le 03.11, u2 le 04.11 */
const RELAIS = { ablaeufe: [A.unfall], werte: { max_glocken_pro_lauf: 25 },
  stufen: [["arbeitsunfall", "schliessen", 3], ["arbeitsunfall", "weitergeben", 3], ["arbeitsunfall", "erinnern", 3]],
  ketten: (tag) => [kette("arbeitsunfall", "u1", tag >= "2026-11-03" ? ["erledigt", "offen"] : ["offen", "offen"]),
    kette("arbeitsunfall", "u2", tag >= "2026-11-04" ? ["erledigt", "offen"] : ["offen", "offen"])] };
/** ④ ⑤ niveau 1 partout (le défaut) : rappels, fermeture, relais — tout passe par un humain ; 4 Bauabnahmen (verwaltung) dues le
 *  même jour : sous « alle », 4 « ja » le même jour au même rôle — au-delà du plafond 3 (un « ja » humain n'est pas plafonné) */
const VORSCHLAG = { ablaeufe: [A.unfall, A.bauabnahme], werte: { max_glocken_pro_lauf: 10, max_glocken_pro_empfaenger_tag: 3 }, stufen: [],
  ketten: (tag) => [kette("arbeitsunfall", "u1", tag >= "2026-11-03" ? ["erledigt", "offen"] : ["offen", "offen"]),
    ...["a1", "a2", "a3", "a4"].map((a) => kette("bauabnahme", a, ["offen"]))] };

const W = {};
beforeAll(async () => {
  const jaBisLeer = async ({ E1, Q, ALS }) => {   // ⑤ : « ja » à chaque geste « vorgeschlagen », relais nés d'un « ja » compris
    for (let runde = 0; runde < 20; runde += 1) {
      const offen = await Q("select id from public.netz_motor_aktionen where zustand = 'vorgeschlagen' and not simuliert order by erstellt_am, schluessel");
      if (!offen.length) return;
      for (const o of offen) {
        const r = await ALS("chefin", "select public.netz_motor_entscheiden($1, 'ja') r", [o.id]);
        expect(typeof r === "object" && r && r.zustand).toMatch(/^(ausgefuehrt|kein_empfaenger|hinfaellig)$/);
      }
    }
    expect((await E1("select count(*)::int n from public.netz_motor_aktionen where zustand = 'vorgeschlagen'")).n).toBe(0);
  };
  for (const [name, s] of [["lauf", LAUF], ["empf", EMPF], ["relais", RELAIS], ["vorschlag", VORSCHLAG]]) {
    W[name] = { echt: await spielen({ ...s }), test: await spielen({ ...s, test: true }) };
    if (name === "vorschlag") W.ja = { echt: await spielen({ ...s, nachPass: jaBisLeer }) };
  }
}, 1_800_000);
afterAll(async () => { for (const w of Object.values(W)) for (const x of Object.values(w)) await x?.db.close(); });

describe("ZWILLING · Echtbetrieb (simuliert) — cloches jour × rôle du jumeau = cloches RÉELLES du moteur PGlite", () => {
  it("① plafond par passage (2) : le plafond a mordu ; jour × rôle identiques (verlauf réel ET verlauf de test)", () => {
    const { echt, test } = W.lauf;
    expect(echt.zaehler.every((z) => z.lauf === "echt")).toBe(true);
    expect(echt.zaehler.reduce((n, z) => n + z.gekappt, 0)).toBeGreaterThan(0);
    const karte = echtKarte(echt);
    expect(Math.max(...Object.values(karte).map((t) => Object.values(t).reduce((s, n) => s + n, 0)))).toBe(2);
    expect(summeKarte(karte)).toBeGreaterThanOrEqual(8);
    expect(zwilling(echt.verlauf, "keine")).toEqual(karte);
    expect(zwilling(test.verlauf, "keine")).toEqual(karte);
    expect(test.notif).toEqual([]);   // le monde de test n'a rien sonné
  });

  it("② plafond par destinataire et par jour (3) : 3 au plus par rôle et par jour, un rappel a attendu ; identiques", () => {
    const { echt, test } = W.empf;
    const karte = echtKarte(echt);
    expect(Math.max(...Object.values(karte).flatMap((t) => Object.values(t)))).toBe(3);
    expect(echt.rows.some((x) => x.zustand === "ausgefuehrt" && x.tag !== x.etag)).toBe(true);   // retenu par le plafond, sonné plus tard
    expect(zwilling(echt.verlauf, "keine")).toEqual(karte);
    expect(zwilling(test.verlauf, "keine")).toEqual(karte);
  });

  it("③ relais : la cloche du relais (traeger:verwaltung) le jour de la fermeture ; identiques", () => {
    const { echt, test } = W.relais;
    const relais = echt.rows.filter((x) => x.aktion === "weitergeben" && x.zustand === "ausgefuehrt" && x.n > 0).map((x) => x.etag).sort();
    expect(relais).toEqual(["2026-11-03", "2026-11-04"]);
    const karte = echtKarte(echt);
    for (const t of relais) expect(karte[t]["traeger:verwaltung"]).toBeGreaterThanOrEqual(1);
    expect(zwilling(echt.verlauf, "keine")).toEqual(karte);
    expect(zwilling(test.verlauf, "keine")).toEqual(karte);
  });

  it("④ « keine » : niveau 1, personne ne répond — aucune cloche réelle, des Vorschläge restent ; le jumeau « keine » = 0, même compte de Vorschläge ouverts", () => {
    const { echt, test } = W.vorschlag;
    expect(echt.notif).toEqual([]);
    expect(echtKarte(echt)).toEqual({});
    const offen = echt.rows.filter((x) => x.zustand === "vorgeschlagen").length;
    expect(offen).toBeGreaterThanOrEqual(2);
    for (const v of [echt.verlauf, test.verlauf]) {
      const s = simuliereEchtbetrieb(v, null, null, { stichtag: TAGE.at(-1), takt: 1440 });
      expect(s.keine.gesamt.neu).toBe(0);
      expect(s.keine.offen_vorschlaege.neu).toBe(offen);
    }
  });

  it("⑤ « alle » : chaque Vorschlag reçoit « ja » (netz_motor_entscheiden) — jour × rôle du jumeau « alle » = le moteur, depuis le verlauf réel ET depuis le verlauf de test", () => {
    const { echt } = W.ja;
    const karte = echtKarte(echt);
    expect(echt.rows.filter((x) => x.zustand === "ausgefuehrt" && x.aktion === "weitergeben" && x.n > 0)).toHaveLength(1);   // relais né d'un « ja »
    expect(echt.rows.filter((x) => x.zustand === "ausgefuehrt" && x.aktion === "erinnern" && x.n > 0).length).toBeGreaterThanOrEqual(4);
    expect(Math.max(...Object.values(karte).flatMap((t) => Object.values(t)))).toBeGreaterThan(3);   // plus de 3 « ja » le même jour au même rôle : le plafond 3 ne vaut que pour ⓖ
    expect(echt.zaehler.reduce((n, z) => n + z.glocken, 0)).toBe(0);   // aucune cloche du moteur lui-même : toutes viennent d'un « ja »
    expect(zwilling(echt.verlauf, "alle")).toEqual(karte);
    expect(zwilling(W.vorschlag.test.verlauf, "alle")).toEqual(karte);
    expect(zwilling(W.vorschlag.echt.verlauf, "alle")).toEqual(karte);
    // le verlauf du monde « ja » porte les « ja » humains : l'hypothèse « keine » les écarte (= le monde sans réponse)
    expect(zwilling(echt.verlauf, "keine")).toEqual({});
    // sans option : les « ja » de l'historique, rejoués tels quels (comportement d'avant) — la même carte ici
    const ohne = rejoue(echt.verlauf, { werte: echt.verlauf.einstellungen.werte, stufen: echt.verlauf.stufen }, { stichtag: TAGE.at(-1), takt: 1440 });
    expect(nurMitGlocken(ohne.bericht.glockenProTag.map((t) => ({ tag: t.tag, neu: t.pro_empfaenger })))).toEqual(karte);
  });

  it("rapport : modus echt, aucune personne, aucun uuid", () => {
    for (const w of [W.lauf.test, W.empf.test, W.relais.test, W.vorschlag.test]) {
      const s = simuliereEchtbetrieb(w.verlauf, null, null, { stichtag: TAGE.at(-1), takt: 1440 });
      expect(s.annahmen).toEqual({ testmodus: "aus", stufenSchalter: true, takt: 1440 });
      expect([s.keine.neu.modus, s.alle.neu.modus, s.keine.vorschlaege, s.alle.vorschlaege]).toEqual(["echt", "echt", "keine", "alle"]);
      expect(JSON.stringify([s.keine, s.alle])).not.toMatch(UUID);
    }
  });
});

// ------------------------------------------------------------ aides (fin de fichier)
/** le jumeau en réel : jour → { rôle: cloches } (jours sans cloche omis) */
function zwilling(verlauf, annahme) {
  const s = simuliereEchtbetrieb(verlauf, null, null, { stichtag: TAGE.at(-1), takt: 1440 });
  return nurMitGlocken(s[annahme].glockenProTag);
}
function nurMitGlocken(tage) {
  const m = {};
  for (const t of tage) if (Object.keys(t.neu).length) m[t.tag] = { ...t.neu };
  return m;
}
/** le moteur : les gestes réellement sonnés (ausgefuehrt, destinataires), jour d'exécution × rôle ; la GF entière = une cloche */
function echtKarte(w) {
  const m = {};
  for (const x of w.rows) {
    if (x.simuliert || x.zustand !== "ausgefuehrt" || x.n === 0 || !["starten", "weitergeben", "erinnern"].includes(x.aktion)) continue;
    const rolle = x.palier === 4 && x.e.every((p) => w.gfLeute.includes(p)) ? "gf" : x.e.map((p) => ROLLE[p] || `?${p}`).join("+");
    m[x.etag] = m[x.etag] || {}; m[x.etag][rolle] = (m[x.etag][rolle] || 0) + 1;
  }
  return m;
}
function summeKarte(m) { return Object.values(m).reduce((s, t) => s + Object.values(t).reduce((a, n) => a + n, 0), 0); }

/** Un monde PGlite, un scénario joué jour par jour (un passage par jour) ; réel (testmodus=false + décision écrite) ou test. */
async function spielen({ ablaeufe, stufen = [], werte = {}, test = false, backlog = 0, ketten = () => [], nachPass = async () => {} }) {
  const db = await weltAufbauen();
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
  await Q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  const heute = (t) => Q("select set_config('tb.heute', $1, false)", [t]);
  await heute(TAGE[0]);
  await Q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [JSON.stringify({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an", "netz:stufen_1201": "an",
      "netz:zwilling_verlauf_1201": "an", ...(test ? {} : { "netz:echtbetrieb_freigabe": "an" }) })]);   // réel : la décision écrite ; test : absente
  await Q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await Q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null),
    (gen_random_uuid(), $3, 'verwaltung', 'vertretung', '2026-01-01', 1)`, [EL, VW, VT]);
  for (const [id, name, schritte] of ablaeufe) {
    await Q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, name, JSON.stringify(schritte)]);
  }
  const gfLeute = (await E1("select public.netz_motor_empfaenger(4, null, $1::date)::text[] e", [TAGE[0]])).e;
  expect(await ALS("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', 1) r", [JSON.stringify({ testmodus: test, ...werte })])).toMatchObject({ version: 2 });
  for (const [element, aktion, st] of stufen) {
    expect(await ALS("chefin", "select public.netz_motor_stufe_setzen('ablauf', $1, $2, $3, 'banc') r", [element, aktion, st])).toMatchObject({ stufe: st });
  }
  for (let i = 0; i < backlog; i += 1) {   // l'arriéré : ouvert avant la fenêtre, échéance passée, suivi par le moteur
    await Q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
      values ('bauabnahme', 1, $1, 'motor', 'verwaltung', $2, '2026-10-01', '2026-10-01 08:00+00')`, [`r${i}`, VW]);
  }
  const mitternacht = async (tag) => Date.parse((await E1("select to_char(($1::date::timestamp at time zone 'Europe/Berlin') at time zone 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') t", [tag])).t);
  const iso = (t) => new Date(t).toISOString();
  const s0 = iso(await mitternacht(TAGE[0]));
  await Q("update public.netz_motor_uhr set an_seit = $1, echt_seit = $2, stufen_seit = $1, letzter_lauf = now(), letzter_modus = $3 where id = 1",
    [s0, test ? null : s0, test ? "test" : "echt"]);
  const jetzt = async () => (await E1("select clock_timestamp()::text t")).t;
  const umstellen = async (t0, P) => {   // toute écriture postérieure à t0 prend l'heure P (les délais gardent leur longueur)
    await Q(`update public.netz_motor_aktionen set faellig_ab = case when faellig_ab >= $1::timestamptz then $2::timestamptz + (faellig_ab - erstellt_am) else faellig_ab end,
      erstellt_am = case when erstellt_am >= $1::timestamptz then $2::timestamptz else erstellt_am end,
      erledigt_am = case when erledigt_am >= $1::timestamptz then $2::timestamptz else erledigt_am end`, [t0, P]);
    await Q(`update public.netz_motor_vorgaenge set eroeffnet_am = case when eroeffnet_am >= $1::timestamptz then $2::timestamptz else eroeffnet_am end,
      geschlossen_am = case when geschlossen_am >= $1::timestamptz then $2::timestamptz else geschlossen_am end`, [t0, P]);
  };
  const zaehler = [];
  for (const tag of TAGE) {
    await heute(tag);
    const P = iso(await mitternacht(tag));
    await Q(`insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value`,
      [JSON.stringify(ketten(tag).map(([modell, anlass, staende]) => ({ id: `funktion_folge:${modell}:${anlass}`, kette: "funktion_folge", abgebrochen: null,
        kontext: { folge: { modell: { id: modell } } }, schritte: staende.map((s, i) => ({ code: `folge_${i + 1}`, stand: s })) })))]);
    const t0 = await jetzt();
    zaehler.push((await E1("select public.netz_motor_ticken() r")).r);
    await umstellen(t0, P);
    const t1 = await jetzt();
    await nachPass({ Q, E1, ALS, tag });
    await umstellen(t1, iso(Date.parse(P) + 60_000));   // un geste humain : une minute après le passage
  }
  const rows = await Q(`select schluessel, aktion, ablauf_id, palier, zustand, simuliert,
      to_char(erstellt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') tag, to_char(erledigt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') etag,
      coalesce(cardinality(empfaenger), 0) n, coalesce(empfaenger::text[], '{}') e
    from public.netz_motor_aktionen order by erstellt_am, schluessel`);
  const notif = await Q("select quelle_id from public.notifications where typ = 'netz_motor'");
  const verlauf = await ALS("chefin", "select public.netz_zwilling_verlauf($1) r", [TAGE.length - 1]);
  expect(verlauf).toMatchObject({ von: TAGE[0], stichtag: TAGE.at(-1) });
  return { db, rows, notif, verlauf, zaehler, gfLeute };
}
