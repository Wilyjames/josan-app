// ============================================================
//  RACCORD A52 (b) · AUDIT-11 n°25 (19.12.2026) — LES QUATRE LISTES PRENNENT CE QUE L'APP LIT.
//  Un vrai Postgres (PGlite, TOUTES les migrations, team-t2k/_welt.js). Le référentiel du bureau (fonctions, tâches,
//  titulaires, une absence) est posé comme dans fristen-pglite (données de banc, des rôles seulement, aucun nom réel) ;
//  la règle de Frist passe par la VRAIE RPC d'écriture de la leitung (tagesbericht_frist_schreiben).
//  Puis l'APP lit, par ses portes réelles (vertretungRepository.planLesen, fristenRepository.woche) branchées sur ce
//  Postgres comme la leitung ; le relais tagesbericht/v2BueroRelais.js dépose dans appStand ; v2Lage porte `bueroListen`.
//   ① clé AUS : rien n'est déposé, la réponse de la porte est la même référence, v2Lage n'a pas de `bueroListen`
//   ② clé AN : déposé tel quel ; les quatre listes = bueroAbwesenheit sur ces réponses ; la porteuse du jour vient des cases
//      du serveur (tagesbericht_traeger_am), la tâche « ungedeckt » du serveur est en liste ④, l'autre en ③ (durée non
//      mesurée), première échéance à risque ; v2Lage AN = v2Lage AUS + ce seul champ
//   ③ semaine non lue ou réponse en erreur → « nicht gelesen », jamais une liste vide
//  Aucune paie : traegerAm (client) n'est pas importé, seule sa jumelle serveur est lue.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
// I163j (C2-WACHE-TRANSITIF, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
// src/lib/lohnEinstellungenWirkung.js (lib/feiertageLand.js:30) : attrappe NOMMÉE — les 1 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../../lib/lohnEinstellungenWirkung.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/lohnEinstellungenWirkung.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["lohnEinstellungWert"].map((n) => [n, A(n)])); });
// src/lib/woche.js (src/modules/kraftstoff/logic.js:16) : attrappe NOMMÉE — les 51 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../../lib/woche.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/woche.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["DOPPELFUNKTIONEN_STANDARD", "EINGEBAUTE_CODES", "FUNKTIONEN", "FUNKTIONS_KATALOG", "MAT_STATUS", "NICHT_DURCHGEFUEHRT", "UNVOLLSTAENDIG_TEXT", "aktiveBaustellenNamen", "allEinsaetze", "auslastungStufe", "bestaetigungsTorLesen", "blockDays", "blockHatEinsatz", "buildAbsences", "buildICSWecker", "computeWeek", "effektiveZelle", "eigeneFunktionPruefen", "einsaetzeImZeitraum", "emptyBlock", "fingerprint", "funktionAnzeige", "funktionsCode", "funktionsKuerzel", "funktionsLabel", "geplanteSchicht", "gleicherFingerprint", "hinweisFuer", "isAbsent", "markenNormalisieren", "nextShifts", "niemandVorOrt", "normFeld", "normZeit", "packWeek", "problemSchichten", "ruheVerstoesse", "sakraOf", "schichtenVonQuelleSetzen", "schnappschuss", "setBestaetigungsTor", "setDurchfuehrung", "setEigeneFunktionen", "unpackWeek", "weekAuslastung", "weekEinsaetze", "weekEinsaetzeSichtbar", "weekIndexForDate", "zeileUnvollstaendig", "zusatzNormalisieren", "zusatzZusammenfassen"].map((n) => [n, A(n)])); });
// src/modules/lohn/nachweis.js (src/modules/verwaltung/logic.js:24) : attrappe NOMMÉE — les 7 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../lohn/nachweis.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/modules/lohn/nachweis.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["KATEGORIE_VORRANG", "arbeitsTageVon", "einTagEineKategorie", "istLeserFuer", "kategorienAusDaten", "kategorienVerlauf", "vmaRegel"].map((n) => [n, A(n)])); });
// src/lib/lohn.js (src/modules/antraege/logic.js:17) : attrappe NOMMÉE — les 43 noms importés par ses appelants non-paie (git grep, exclusions de paie) ;
// le fichier n'est pas ouvert. Chaque nom lève à l'appel (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" et une liste vide.
vi.mock("../../../../lib/lohn.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/lohn.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["LNW_BIS_2400", "LNW_ZUSCHLAEGE_WIE_PAIE", "LOHNART_GRUNDLOHN", "MINDEST_PFLICHT_AB", "PAUSENREGEL", "RENTABILITAET_WIE_PAIE", "ZUSCHLAG_DEF", "ZUSCHLAG_TYP", "deutscheFeiertage", "einsatzAnzeigeTotal", "feiertageFuerJahr", "geldLinie", "gueltigAbVon", "isSakraEinsatz", "isSakraFn", "istEinsatz", "istTagVersatz", "kategorienLohn", "konstatOffen", "lohnMonatSperrtKosten", "lohnSchalterAn", "lohnStamm", "lohnVoll", "lohnartFuerRegel", "lohnartKollisionen", "maByName", "mitFestenLohnarten", "mitUezTagesVorlauf", "naechsteFreieLohnart", "netMinutes", "normSd", "pauseMinFor", "rateFor", "regelGiltAm", "satzHerkunft", "setAusfallBezahltZuschlaege", "setPausenregel", "statusWirkung", "vmaRegelAm", "vmaTagesSatz", "zuschlaegeFuer", "zuschlagPflicht", "zuschlagRegelnAm"].map((n) => [n, A(n)])); });
import { weltAufbauen } from "../../../../__tests__/team-t2k/_welt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { vertretungRepository, _bancClientSetzen } from "../../../tagesbericht/repository.js";
import { fristenRepository, _bancFristenClientSetzen } from "../../../tagesbericht/fristenRepository.js";
import { appStand, appStandMelden, _appStandLeeren } from "../../anschluss/appStand.js";
import { V2_BUERO_LISTEN, lageBueroListen } from "../../anschluss/bueroListen.js";
import { vierListenEcht } from "../bueroEcht.js";
import { bueroAbwesenheit } from "../buero.js";
import { v2Lage } from "../../anschluss/lage.js";
import { _laufLeeren } from "../../anschluss/echt.js";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { alsProfil } from "../../anschluss/__tests__/_rechte.js";
import { readFileSync } from "node:fs";

const uid = (i) => `00000000-0000-4000-8000-0000121960${String(i).padStart(2, "0")}`;
const K = { gf: { sub: uid(1), email: "leitung@a52.test", drole: "chefin" }, bea: { sub: uid(2), email: "b@a52.test", drole: "verwaltung" },
  carl: { sub: uid(3), email: "c@a52.test", drole: "lnb" }, dora: { sub: uid(4), email: "d@a52.test", drole: "verwaltung" } };
const T = { buch: uid(40), post: uid(41) };
const HEUTE = "2026-12-15", VON = "2026-12-14", BIS = "2026-12-20";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsGf(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: K.gf.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** supabase.rpc(name, args) → la fonction du Postgres, appelée comme la leitung (arguments nommés). */
const client = { rpc: async (name, args = {}) => {
  const k = Object.keys(args);
  try {
    const r = await alsGf(() => q(`select public.${name}(${k.map((x, i) => `${x} => $${i + 1}`).join(", ")}) r`, k.map((x) => (args[x] !== null && typeof args[x] === "object" ? JSON.stringify(args[x]) : args[x]))));
    return { data: r[0].r, error: null };
  } catch (e) { return { data: null, error: { code: e.code, message: e.message } }; }
} };
const karte = (k) => schalterLeserSetzen(() => k);
const ECHT = { "concept:v2_echte_daten_1217": "an" };
const warten = () => new Promise((r) => setTimeout(r, 30));

beforeAll(async () => {
  db = await weltAufbauen({});
  for (const k of Object.values(K)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', $3, $4, true)", [k.sub, k.email, k.drole, `Konto ${k.drole}`]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`,
    [JSON.stringify({ "tagesbericht:modul": "an", "tagesbericht:fristen": "an", "tagesbericht:vertretung": "an" })]);
  await q(`insert into public.tagesbericht_funktionen (id, name, position, geteilt) values ('buch', 'Buchhaltung', 1, false), ('post', 'Post', 2, false)`);
  await q(`insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values ($1, 'buch', 'Umsatzsteuer', 1, '2026-01-01'), ($2, 'post', 'Postausgang', 1, '2026-01-01')`, [T.buch, T.post]);
  const z = (i, wer, f, art, rang = null) => q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values ($1, $2, $3, $4, '2026-01-01', $5)`, [uid(20 + i), K[wer].sub, f, art, rang]);
  await z(1, "bea", "buch", "haupt"); await z(2, "carl", "buch", "vertretung", 1); await z(3, "dora", "post", "haupt");
  await q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ($1, $2, '2026-12-16', '2026-12-18', 'selbst'), ($3, $4, '2026-12-16', '2026-12-16', 'selbst')`,
    [uid(30), K.bea.sub, uid(31), K.dora.sub]);
  // les règles par la VRAIE porte d'écriture de la leitung
  for (const [thema, wochentag] of [[T.buch, 5], [T.post, 3]]) {
    const r = await client.rpc("tagesbericht_frist_schreiben", { p_frist: { thema_id: thema, regel: { art: "woechentlich", wochentag }, gueltig_ab: "2026-11-01" }, p_version: null });
    expect(r.error, JSON.stringify(r.error)).toBe(null);
  }
  _bancClientSetzen(client); _bancFristenClientSetzen(client);
  alsProfil("chefin");
}, 600000);
afterAll(async () => { _bancClientSetzen(null); _bancFristenClientSetzen(null); schalterLeserSetzen(null); if (db) await db.close(); });
afterEach(() => { _appStandLeeren(); _laufLeeren(); schalterLeserSetzen(null); });

const lesenWieDieApp = async () => {
  const plan = await vertretungRepository.planLesen({ von: VON, bis: BIS });
  const fristen = await fristenRepository.woche({ von: VON });
  await warten();
  return { plan, fristen };
};

describe("A52 (b) · clé et relais", () => {
  it("la clé du relais (hors V2) = celle de la V2 ; AUS par défaut ; fiche présente", () => {
    expect(readFileSync("src/modules/tagesbericht/v2BueroRelais.js", "utf8")).toContain(`"${V2_BUERO_LISTEN}"`);
    expect(V2_BUERO_LISTEN).toBe("concept:v2_buero_listen_1219");
    expect(readFileSync("docs/schalter/concept-v2-buero-listen-1219.md", "utf8")).toMatch(/\*\*Profil\*\* :/);
  });
  it("① AUS : les portes répondent, rien n'est déposé, v2Lage sans `bueroListen`", async () => {
    karte(ECHT);
    appStandMelden(echtStand());
    const { plan, fristen } = await lesenWieDieApp();
    expect(plan.fehler).toBeUndefined(); expect(fristen.fehler).toBeUndefined();
    expect(appStand().vertretungsplanServer).toBeUndefined();
    expect(appStand().fristenWoche).toBeUndefined();
    expect(v2Lage(appStand(), { heute: HEUTE })).not.toHaveProperty("bueroListen");
  });
});

describe("A52 (b) · ② les quatre listes sur ce que l'app a lu", () => {
  it("déposé TEL QUEL ; listes = bueroAbwesenheit sur ces réponses ; porteur des cases du serveur ; ungedeckt du serveur en ④", async () => {
    karte({ ...ECHT, [V2_BUERO_LISTEN]: "an" });
    appStandMelden(echtStand());
    const { plan, fristen } = await lesenWieDieApp();
    const s = appStand();
    expect(s.vertretungsplanServer).toBe(plan);
    expect(s.fristenWoche).toBe(fristen);
    const lage = v2Lage(s, { heute: HEUTE });
    const b = lage.bueroListen;
    expect(b.gelesen, b.grund).toBe(true);
    expect(b).toEqual(vierListenEcht({ plan, fristen, von: VON, bis: BIS }));
    // ① dues : exactement les échéances ouvertes que le serveur rend pour la semaine
    const termine = fristen.funktionen.flatMap((f) => f.termine.map((t) => ({ ...t, funktion_id: f.funktion_id })));
    expect(b.faellig.map((x) => x.frist).sort()).toEqual(termine.filter((t) => t.zustand !== "erledigt").map((t) => t.faellig_am).sort());
    expect(b.faellig.length).toBe(2);
    // ④ sans destinataire = exactement ce que le serveur marque « ungedeckt »
    expect(b.ohneEmpfaenger.map((x) => x.frist).sort()).toEqual(termine.filter((t) => t.ungedeckt).map((t) => t.faellig_am).sort());
    expect(b.ohneEmpfaenger.map((x) => x.funktion_id)).toEqual(["post"]);
    // ③ relais présent (la Vertretung du serveur), durée jamais mesurée → capacité « unbekannt », jamais inventée
    expect(b.kapazitaet.map((x) => [x.funktion_id, x.traeger, x.kapazitaet])).toEqual([["buch", K.carl.sub, "unbekannt"]]);
    expect(b.kapazitaet[0].grund).toBe("Bearbeitungsdauer nicht gemessen");
    const zelle = plan.tage.find((t) => t.funktion_id === "buch" && t.datum === "2026-12-18");
    expect([zelle.art, Array.isArray(zelle.traeger) ? zelle.traeger[0] : zelle.traeger]).toEqual([b.kapazitaet[0].art, K.carl.sub]);
    expect(b.uebernommen).toEqual([]);
    expect(b.ersteRisikoFrist).toEqual({ id: b.ohneEmpfaenger[0].id, frist: "2026-12-16", liste: "ohneEmpfaenger" });
    expect(b.kapazitaetQuelle).toBe("nicht gemessen");
    // la même chose que bueroAbwesenheit appelé à la main sur les mêmes réponses
    const hand = bueroAbwesenheit({ aufgaben: b.faellig.map((x) => ({ id: x.id, titel: x.titel, frist: x.frist, funktion_id: [...b.kapazitaet, ...b.ohneEmpfaenger].find((y) => y.id === x.id).funktion_id })),
      traeger: (f, t) => { const c = plan.tage.find((x) => x.funktion_id === f && x.datum === t); return c ? { art: c.art, traeger: Array.isArray(c.traeger) ? c.traeger[0] : c.traeger, rang: c.rang, konflikt: c.konflikt, werktag: c.werktag !== false } : null; },
      welt: {}, abwesend: [], von: VON, bis: BIS });
    expect(hand.ohneEmpfaenger.map((x) => x.id)).toEqual(b.ohneEmpfaenger.map((x) => x.id));
    // v2Lage AN = v2Lage AUS + ce seul champ
    karte(ECHT); _laufLeeren();
    const aus = v2Lage(s, { heute: HEUTE });
    const { bueroListen: _b, ...ohne } = lage;   // eslint-disable-line no-unused-vars
    expect(JSON.stringify(ohne)).toBe(JSON.stringify(aus));
  }, 120000);
});

describe("A52 (b) · ③ jamais une liste vide qui ressemble à « rien à faire »", () => {
  it("semaine non couverte, réponse absente ou en erreur → « nicht gelesen »", async () => {
    expect(lageBueroListen({ von: VON, bis: BIS }, {})).toEqual({ gelesen: false, grund: "Vertretungsplan für diese Woche nicht gelesen" });
    karte({ ...ECHT, [V2_BUERO_LISTEN]: "an" });
    const { plan, fristen } = await lesenWieDieApp();
    expect(vierListenEcht({ plan, fristen: null, von: VON, bis: BIS })).toEqual({ gelesen: false, grund: "Fristen dieser Woche nicht gelesen" });
    expect(vierListenEcht({ plan, fristen, von: "2026-12-21", bis: "2026-12-27" }).gelesen).toBe(false);
    const fehler = await vertretungRepository.planLesen({ von: VON, bis: "2027-06-30" });   // > 62 jours : refus du serveur
    expect(fehler.fehler).toBeTruthy();
    await warten();
  }, 120000);
});
