// ============================================================
//  HOTFIX SPERRE (10.11.2026) — LA MIGRATION 20261110111100, SUR UNE VRAIE BASE.
//
//  Ordre du propriétaire (Proprietaire, 10.11.2026), mot pour mot : « La fonction
//  SAS et Bahnerder et Helfer n'ont pas de Sperre sur le Bahnarzt et le
//  Psycho. Donc, quand on va mettre la Sperre, ça ne doit pas être un facteur
//  bloquant pour ces trois fonctions-là. »
//
//  Base de bout en bout (toutes les migrations MOINS celle-ci, droits de
//  PRODUCTION) : on mesure AVANT, on joue la migration, on mesure APRÈS.
//   ① PARITÉ de planbar_medizinisch : sur un jeu varié (personnes × jours ×
//     deux régimes), la réponse nouvelle — « ausser » retiré, motifs
//     dédoublonnés — EST l'ancienne ;
//   ② « ausser » n'apparaît que sur un motif issu d'un Pflicht nommé Bahnarzt
//     ou Psycho, et porte les clés 200 / 250 / 300 ;
//   ③ ces clés sont celles du client (fnSchluessel) pour HELFER, ARB,
//     ARBEITER, BAE, BE, SAS ;
//   ④ ni la signature, ni security definer / stable, ni le search_path, ni
//     les droits des trois fonctions n'ont bougé ; le Mitarbeiter reste refusé ;
//   ⑤ de bout en bout : le client masqué (dossier sans médical + ce serveur)
//     rend, par fonction, ce que le dossier complet rend en local ;
//   ⑥ le miroir en table (ma_voraussetzung_offen / ma_gesperrte_funktionen)
//     suit la même exemption et rien d'autre.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { maPlanbar, funktionsSchluessel } from "../../modules/verwaltung/logic.js";
import { PFLICHT_AUSNAHME, istPflichtAusnahmeTyp } from "../../modules/verwaltung/pflichtAusnahme.js";
import { medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen, medizinVorab, serverTyp, lokalerTag }
  from "../../modules/verwaltung/medizinUrteil.js";

const MIG = "20261110111100_planbar_medizinisch_pflicht_ausnahme.sql";
const VK = "state:verwaltung";
const ALT = "2026-01-15T08:00:00.000Z";
const NEU = "2026-09-01T08:00:00.000Z";
const P = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return lokalerTag(d); };
const AUSSER = ["200", "250", "300"];

const TYPEN = [
  { id: "t-ba", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true },
  { id: "t-psy", name: "Psychologische Untersuchung", kategorie: "medizinisch", pflicht: true },
  { id: "t-bae", name: "BAHNÄRZTLICHE Tauglichkeit (Altbestand)", kategorie: "", pflicht: 1 },          // non classé, Pflicht « vrai » à la JS
  { id: "t-g25", name: "G25-Untersuchung", kategorie: "medizinisch", pflicht: true },                    // Pflicht médical NON exempté
  { id: "t-baf", name: "Bahnarzt freiwillig", kategorie: "medizinisch", pflicht: false, voraussetzungFuerFunktionen: ["HIB", "HELFER"] },
  { id: "t-hoer", name: "Hörtest", kategorie: "medizinisch", voraussetzungFuerFunktionen: ["SIPO", "ARB"] },
  { id: "t-auf", name: "Aufenthaltstitel und Arbeitserlaubnis", kategorie: "aufenthalt_arbeit", pflicht: true },
  { id: "t-sipo", name: "SiPo-Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["SIPO"] },
];
const D = (id, ma, typ, x = {}) => ({ id, mitarbeiterId: ma, typId: typ, createdAt: ALT, ...x });
const GUT = { ablaufAm: P(400) };
const ALLE_TYPEN = TYPEN.map((t) => t.id);
/** Un dossier en règle sur tout, moins `ohne`, plus `dazu`. */
const akte = (ma, ohne = [], dazu = []) => [...ALLE_TYPEN.filter((t) => !ohne.includes(t)).map((t) => D(`${ma}-${t}`, ma, t, GUT)), ...dazu];
const DOKS = [
  ...akte("p-gut"),
  ...akte("p-ba-fehlt", ["t-ba"]),
  ...akte("p-ba-alt", ["t-ba"], [D("x1", "p-ba-alt", "t-ba", { ablaufAm: P(-20) })]),
  ...akte("p-ba-bald", ["t-ba"], [D("x2", "p-ba-bald", "t-ba", { ablaufAm: P(20) })]),                 // valable aujourd'hui, périmé à J+30
  ...akte("p-psy-neu", ["t-psy"], [D("x3", "p-psy-neu", "t-psy", { ablaufAm: P(300), createdAt: NEU })]),  // jamais contrôlé
  ...akte("p-psy-alt", ["t-psy"], [D("x4", "p-psy-alt", "t-psy", { ablaufAm: P(-5) })]),
  ...akte("p-bae-alt", ["t-bae"], [D("x5", "p-bae-alt", "t-bae", { ablaufAm: P(-5) })]),
  ...akte("p-g25-alt", ["t-g25"], [D("x6", "p-g25-alt", "t-g25", { ablaufAm: P(-5) })]),
  ...akte("p-g25-ba", ["t-g25", "t-ba"], [D("x7", "p-g25-ba", "t-g25", { ablaufAm: P(-5) }), D("x8", "p-g25-ba", "t-ba", { ablaufAm: P(-9) })]),
  ...akte("p-baf-alt", ["t-baf"], [D("x9", "p-baf-alt", "t-baf", { ablaufAm: P(-5) })]),
  ...akte("p-hoer-fehlt", ["t-hoer"]),
  ...akte("p-auf-alt", ["t-auf"], [D("x10", "p-auf-alt", "t-auf", { ablaufAm: P(-5) })]),
  ...akte("p-alles", ["t-ba", "t-psy", "t-bae", "t-g25", "t-baf", "t-hoer"], [D("x11", "p-alles", "t-ba", { ablaufAm: P(-1) }),
    D("x12", "p-alles", "t-psy", { ablaufAm: P(200), pruefung: { status: "unklar" } })]),
  // p-leer : aucun dossier
];
const LEUTE = ["p-gut", "p-ba-fehlt", "p-ba-alt", "p-ba-bald", "p-psy-neu", "p-psy-alt", "p-bae-alt", "p-g25-alt", "p-g25-ba",
  "p-baf-alt", "p-hoer-fehlt", "p-auf-alt", "p-alles", "p-leer"];
const TAGE = [P(-30), P(-10), P(0), P(30), P(60)];
const STAMM = (regel) => ({ mitarbeiter: LEUTE.map((id) => ({ id, name: id })), ...(regel ? { dokumentRegel: regel } : {}) });
const FRAGEN = LEUTE.flatMap((ma) => TAGE.map((datum) => ({ maId: ma, datum })));
const REGELN = ["nur_abgelaufen", "auch_fehlend"];

const FN3 = ["planbar_medizinisch", "ma_voraussetzung_offen", "ma_gesperrte_funktionen"];
const U = (n) => `e0000000-0000-4000-8000-0000000010${String(n).padStart(2, "0")}`;
const SP_TYP = { ba: U(1), psy: U(2), auf: U(3), sipo: U(4), baf: U(5) };
const SP_MA = { helfer: U(11), sipo: U(12), beide: U(13), ohne: U(14), sas: U(15), bae: U(16), helferAuf: U(17), helferFehlt: U(18), helferBaf: U(19) };

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const fragenAls = (name, fragen) => als(db, name, async () => (await q("select public.planbar_medizinisch($1::jsonb) r", [JSON.stringify(fragen)]))[0].r);
const attribute = () => q(`select p.proname, pg_get_function_identity_arguments(p.oid) args, p.prosecdef, p.provolatile, p.proconfig::text cfg,
    pg_get_function_result(p.oid) res, p.proacl::text acl
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any($1) order by 1, 2`, [FN3]);
const koerper = async () => Object.fromEntries((await q(`select p.proname, md5(p.prosrc) h from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = any($1)`, [FN3])).map((r) => [r.proname, r.h]));
const spiegel = async () => Object.fromEntries(await Promise.all(Object.entries(SP_MA).map(async ([k, id]) => {
  const [r] = await q("select public.ma_voraussetzung_offen($1::uuid) offen, public.ma_gesperrte_funktionen($1::uuid) gesperrt", [id]);
  return [k, { offen: r.offen, gesperrt: [...r.gesperrt].sort() }];
})));
const messen = async () => {
  const antworten = {};
  const sp = {};
  for (const regel of REGELN) {
    await setzen("app:stammdaten", STAMM(regel));
    antworten[regel] = await fragenAls("teamleiter", FRAGEN);
    sp[regel] = await spiegel();
  }
  return { antworten, spiegel: sp, attribute: await attribute(), koerper: await koerper(),
    maCode: await als(db, "ma", () => code(q("select public.planbar_medizinisch($1::jsonb) r", [JSON.stringify(FRAGEN.slice(0, 1))]))) };
};

let VOR, NACH;
beforeAll(async () => {
  db = await basisAufbauen({ ohne: [MIG, "20261110112000_sperre_ohne_funktion_ist_helfer.sql", "20261112431140_p046_pruefung_nach_aenderung_serveur.sql"] });   /* p046 serveur (12.11) : 431140 reprend le corps de planbar_medizinisch de 111100 — même raison que 112000 */   // restes 2 A : la migration SUIVANTE réécrit ma_voraussetzung_offen (sans fonction = Helfer) — ce banc mesure 111100 seule ; la suite : restes2-ohne-funktion-helfer-pglite
  await setzen("app:stammdaten", STAMM(null));
  await setzen(VK, { dokumentTypen: TYPEN, maDokumente: DOKS, maFunktionen: {} });
  // le miroir en table, posé sans déclencheur (on mesure les deux fonctions, pas le trigger)
  await db.exec("set session_replication_role = replica");
  await q(`insert into public.dokument_typen (id, name, kategorie, pflicht, voraussetzung_fuer_funktionen) values
    ($1, 'Bahnarzt-Untersuchung', 'medizinisch', true, '{}'), ($2, 'Psychologische Untersuchung', 'medizinisch', true, '{}'),
    ($3, 'Aufenthaltstitel und Arbeitserlaubnis', 'sonstiges', true, '{}'), ($4, 'SiPo-Schein', 'sonstiges', false, '{100}'),
    ($5, 'Bahnarzt freiwillig', 'medizinisch', false, '{200}')`, Object.values(SP_TYP));
  const ma = [["helfer", ["200 HELFER"]], ["sipo", ["100 SI"]], ["beide", ["100 SI", "200 HELFER", "250 BAE"]], ["ohne", []],
    ["sas", ["300 SAS"]], ["bae", ["250 BAE", "200 HELFER"]], ["helferAuf", ["200 HELFER"]], ["helferFehlt", ["200 HELFER"]], ["helferBaf", ["200 HELFER"]]];
  for (const [k, fn] of ma) await q("insert into public.mitarbeiter (id, name, funktionen) values ($1, $2, $3)", [SP_MA[k], "Testperson " + k, fn]);
  const dok = (k, typ, tage) => q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + $3::int)", [SP_MA[k], SP_TYP[typ], tage]);
  // chacun : Bahnarzt périmé, le reste valable — sauf mention
  for (const [k] of ma) {
    await dok(k, "baf", k === "helferBaf" ? -10 : 300);                              // le « Bahnarzt » NON Pflicht, dû au Helfer
    if (k === "helferFehlt") { await dok(k, "auf", 300); continue; }                 // ni Bahnarzt ni Psycho déposés
    await dok(k, "ba", k === "helferAuf" || k === "helferBaf" ? 300 : -10);
    await dok(k, "psy", k === "sas" ? -3 : 300);
    await dok(k, "auf", k === "helferAuf" ? -10 : 300);
    await dok(k, "sipo", 300);
  }
  await db.exec("set session_replication_role = origin");
  VOR = await messen();
  await spielen(db, MIG);
  NACH = await messen();
}, 1800000);
afterAll(async () => { medizinZuruecksetzen(); if (db) await db.close(); });
afterEach(() => medizinZuruecksetzen());

const ohneAusser = (antworten) => antworten.map((a) => ({ ...a,
  gruende: [...new Set(a.gruende.map((g) => { const { ausser, ...rest } = g; void ausser; return JSON.stringify(rest); }))].sort() }));
const sortiert = (antworten) => antworten.map((a) => ({ ...a, gruende: a.gruende.map((g) => JSON.stringify(g)).sort() }));

describe("Hotfix Sperre 10.11 · ① parité de planbar_medizinisch, avant / après la migration", () => {
  it("le décor : la migration change bien le corps des trois fonctions, et le jeu couvre planbar / non et les trois motifs", () => {
    for (const f of FN3) expect(NACH.koerper[f], f).not.toBe(VOR.koerper[f]);
    const alle = REGELN.flatMap((r) => VOR.antworten[r]);
    expect(alle.length).toBe(2 * LEUTE.length * TAGE.length);
    expect(alle.some((a) => a.planbar) && alle.some((a) => !a.planbar)).toBe(true);
    expect(new Set(alle.flatMap((a) => a.gruende.map((g) => g.motiv)))).toEqual(new Set(["abgelaufen", "ungeprueft", "fehlt"]));
    expect(alle.some((a) => a.gruende.some((g) => g.funktionen.length)) && alle.some((a) => a.gruende.some((g) => !g.funktionen.length))).toBe(true);
    // avant la migration, aucun motif ne porte « ausser »
    expect(alle.flatMap((a) => a.gruende).filter((g) => "ausser" in g)).toEqual([]);
  });
  for (const regel of REGELN) {
    it(`${regel} : la réponse nouvelle, « ausser » retiré et motifs dédoublonnés, EST l'ancienne (${LEUTE.length} personnes × ${TAGE.length} jours)`, () => {
      expect(ohneAusser(NACH.antworten[regel])).toEqual(sortiert(VOR.antworten[regel]));
      // et rien d'autre que « ausser » ne s'ajoute : mêmes champs de réponse, mêmes champs de motif
      for (const a of NACH.antworten[regel]) {
        expect(Object.keys(a).sort()).toEqual(["datum", "gruende", "maId", "planbar"]);
        for (const g of a.gruende) expect(Object.keys(g).filter((k) => k !== "ausser").sort()).toEqual(["funktionen", "motiv"]);
      }
    });
  }
});

describe("Hotfix Sperre 10.11 · ② « ausser » : seulement Bahnarzt et Psycho, seulement en Pflicht", () => {
  const von = (regel, ma, tag) => NACH.antworten[regel].find((a) => a.maId === ma && a.datum === tag).gruende;
  it("le client et le décor s'accordent sur les types exemptés", () => {
    expect(TYPEN.filter(istPflichtAusnahmeTyp).map((t) => t.id)).toEqual(["t-ba", "t-psy", "t-bae"]);
  });
  it("Bahnarzt manquant, périmé, bientôt périmé ; Psycho non contrôlée, périmée ; « BAHNÄRZTLICHE » sans catégorie : le motif porte ausser = 200, 250, 300", () => {
    expect(von("auch_fehlend", "p-ba-fehlt", P(0))).toEqual([{ motiv: "fehlt", funktionen: [], ausser: AUSSER }]);
    expect(von("nur_abgelaufen", "p-ba-fehlt", P(0))).toEqual([]);
    for (const regel of REGELN) {
      expect(von(regel, "p-ba-alt", P(0)), regel).toEqual([{ motiv: "abgelaufen", funktionen: [], ausser: AUSSER }]);
      expect(von(regel, "p-ba-bald", P(0)), regel).toEqual([]);
      expect(von(regel, "p-ba-bald", P(30)), regel).toEqual([{ motiv: "abgelaufen", funktionen: [], ausser: AUSSER }]);
      expect(von(regel, "p-psy-neu", P(0)), regel).toEqual([{ motiv: "ungeprueft", funktionen: [], ausser: AUSSER }]);
      expect(von(regel, "p-psy-alt", P(0)), regel).toEqual([{ motiv: "abgelaufen", funktionen: [], ausser: AUSSER }]);
      expect(von(regel, "p-bae-alt", P(0)), regel).toEqual([{ motiv: "abgelaufen", funktionen: [], ausser: AUSSER }]);
    }
  });
  it("un autre Pflicht médical (G25), un « Bahnarzt » NON Pflicht, un type à fonctions : jamais « ausser »", () => {
    for (const regel of REGELN) {
      expect(von(regel, "p-g25-alt", P(0)), regel).toEqual([{ motiv: "abgelaufen", funktionen: [] }]);
      expect(von(regel, "p-baf-alt", P(0)), regel).toEqual([{ motiv: "abgelaufen", funktionen: ["375", "200"] }]);
    }
    expect(von("auch_fehlend", "p-hoer-fehlt", P(0))).toEqual([{ motiv: "fehlt", funktionen: ["100", "200"] }]);
  });
  it("G25 et Bahnarzt périmés ensemble : DEUX motifs — l'exempté, et celui qui ferme tout (avant : un seul)", () => {
    const zwei = von("nur_abgelaufen", "p-g25-ba", P(0));
    expect(zwei.length).toBe(2);
    expect(zwei.find((g) => g.ausser)).toEqual({ motiv: "abgelaufen", funktionen: [], ausser: AUSSER });
    expect(zwei.find((g) => !g.ausser)).toEqual({ motiv: "abgelaufen", funktionen: [] });
    expect(VOR.antworten.nur_abgelaufen.find((a) => a.maId === "p-g25-ba" && a.datum === P(0)).gruende).toEqual([{ motiv: "abgelaufen", funktionen: [] }]);
  });
});

describe("Hotfix Sperre 10.11 · ③ les clés du serveur sont celles du client", () => {
  it("HELFER, ARB, ARBEITER, BAE, BE, Bahnerder, SAS et leurs écritures à code : 200 / 250 / 300 des deux côtés", async () => {
    const [{ k }] = await q("select public.app_state_fn_kontext($1::jsonb) k", [JSON.stringify(STAMM(null))]);
    const soll = { HELFER: "200", Helfer: "200", ARB: "200", Arbeiter: "200", "200 HELFER": "200", "200 ARB": "200", "200": "200",
      BAE: "250", BE: "250", Bahnerder: "250", "250 BAE": "250", "250 BE": "250", SAS: "300", "300 SAS": "300" };
    for (const [schrift, key] of Object.entries(soll)) {
      const [{ s }] = await q("select public.app_state_fn_schluessel($1, $2::jsonb) s", [schrift, JSON.stringify(k)]);
      expect([schrift, s, funktionsSchluessel([schrift])[0]]).toEqual([schrift, key, key]);
    }
    expect(Object.values(soll).filter((x, i, a) => a.indexOf(x) === i)).toEqual(PFLICHT_AUSNAHME.funktionen);
  });
});

describe("Hotfix Sperre 10.11 · ④ ni signature, ni droits, ni réglages ne bougent", () => {
  it("security definer, stable, search_path, type rendu et droits des trois fonctions : identiques avant / après", () => {
    expect(NACH.attribute).toEqual(VOR.attribute);
    expect(VOR.attribute.map((a) => a.proname).sort()).toEqual([...FN3].sort());
    const pm = NACH.attribute.find((a) => a.proname === "planbar_medizinisch");
    expect([pm.prosecdef, pm.provolatile, pm.args, pm.res]).toEqual([true, "s", "p_fragen jsonb", "jsonb"]);
    for (const a of NACH.attribute) expect(String(a.cfg), a.proname).toContain("search_path=public, pg_temp");
  });
  it("le Mitarbeiter reste refusé (42501), avant comme après ; les gardes d'entrée tiennent", async () => {
    expect([VOR.maCode, NACH.maCode]).toEqual(["42501", "42501"]);
    expect(await als(db, "teamleiter", () => code(q("select public.planbar_medizinisch($1::jsonb) r", [JSON.stringify({ maId: "x" })])))).toBe("22023");
    expect(await als(db, "teamleiter", () => code(q("select public.planbar_medizinisch($1::jsonb) r", [JSON.stringify([{ maId: "p-gut", datum: P(200) }])])))).toBe("22023");
  });
  it("rejouable : la migration se rejoue sans erreur et sans rien changer", async () => {
    await spielen(db, MIG);
    expect(await attribute()).toEqual(NACH.attribute);
    expect(await koerper()).toEqual(NACH.koerper);
  });
});

describe("Hotfix Sperre 10.11 · ⑤ de bout en bout : le client masqué devant ce serveur = le dossier complet en local", () => {
  const LISTEN = [["200 HELFER"], ["ARB"], ["250 BAE"], ["300 SAS"], ["200 HELFER", "250 BAE", "300 SAS"], ["100 SI"], ["375 HIB"],
    ["100 SI", "200 HELFER"], ["375 HIB", "300 SAS"], [], null];
  const kurz = (p) => ({ planbar: p.planbar, alle: p.alleFunktionen, gesperrt: [...p.gesperrteFunktionen].sort(),
    gruende: p.gruende.map((g) => `${g.fehlt ? "fehlt" : g.pruef ? "ungeprueft" : "abgelaufen"}|${(g.funktionen || []).join(",")}`).filter((x, i, a) => a.indexOf(x) === i).sort() });
  for (const regel of REGELN) {
    it(`${regel} : chaque personne × chaque liste de fonctions — même verdict, mêmes fonctions fermées`, async () => {
      const sd = STAMM(regel);
      await setzen("app:stammdaten", sd);
      const jetzt = new Date();
      const ab = [];
      let offenFuerHelfer = 0;
      for (const ma of LEUTE) {
        const docs = DOKS.filter((d) => d.mitarbeiterId === ma);
        const sichtbar = docs.filter((d) => !serverTyp(TYPEN.find((t) => t.id === d.typId)));
        for (const fn of LISTEN) {
          medizinZuruecksetzen();
          const soll = kurz(maPlanbar(docs, TYPEN, fn, jetzt, sd));                    // dossier complet, profil qui lit le médical
          medizinProfilSetzen("teamleiter"); medizinRpcSetzen((fragen) => fragenAls("teamleiter", fragen));
          const ist = kurz(await medizinVorab(() => maPlanbar(sichtbar, TYPEN, fn, jetzt, sd, { maId: ma })));
          if (JSON.stringify(soll) !== JSON.stringify(ist)) ab.push({ ma, fn, soll, ist });
          if (ma === "p-ba-alt" && fn && fn.length && fn.every((f) => AUSSER.includes(funktionsSchluessel([f])[0])) && ist.planbar) offenFuerHelfer += 1;
        }
      }
      expect(ab, JSON.stringify(ab.slice(0, 4))).toEqual([]);
      expect(offenFuerHelfer, "Bahnarzt périmé : Helfer, ARB, BAE, SAS et les trois ensemble restent planbar").toBe(5);
    });
  }
  it("la décision, lue à l'écran du planificateur : Bahnarzt périmé — Helfer planbar, Sipo fermé, Sipo + Helfer fermé pour Sipo ; Aufenthaltstitel périmé — Helfer fermé", async () => {
    const sd = STAMM("nur_abgelaufen");
    await setzen("app:stammdaten", sd);
    const frage = async (ma, fn) => {
      medizinZuruecksetzen(); medizinProfilSetzen("einsatzleiter"); medizinRpcSetzen((fragen) => fragenAls("einsatzleiter", fragen));
      const docs = DOKS.filter((d) => d.mitarbeiterId === ma && !serverTyp(TYPEN.find((t) => t.id === d.typId)));
      const p = await medizinVorab(() => maPlanbar(docs, TYPEN, fn, new Date(), sd, { maId: ma }));
      return [p.planbar, p.alleFunktionen, p.gesperrteFunktionen];
    };
    expect(await frage("p-ba-alt", ["200 HELFER"])).toEqual([true, false, []]);
    expect(await frage("p-ba-alt", ["100 SI"])).toEqual([false, false, ["100"]]);
    expect(await frage("p-ba-alt", ["100 SI", "200 HELFER"])).toEqual([false, false, ["100"]]);
    expect(await frage("p-psy-neu", ["300 SAS"])).toEqual([true, false, []]);
    expect(await frage("p-g25-alt", ["200 HELFER"])).toEqual([false, true, []]);
    expect(await frage("p-auf-alt", ["200 HELFER"])).toEqual([false, true, []]);
  });
});

describe("Hotfix Sperre 10.11 · ⑥ le miroir en table suit la même exemption — et rien d'autre", () => {
  const ALLE = ["100 SI", "200 HELFER", "250 BAE"];
  it("avant la migration (les deux régimes) : un Bahnarzt périmé fermait tout le monde, Helfer compris", () => {
    for (const regel of REGELN) {
      const v = VOR.spiegel[regel];
      expect(v.helfer, regel).toEqual({ offen: true, gesperrt: ["200 HELFER"] });
      expect(v.sas, regel).toEqual({ offen: true, gesperrt: ["300 SAS"] });
      expect(v.beide, regel).toEqual({ offen: true, gesperrt: ALLE });
    }
  });
  it("après : Helfer, SAS, BAE + Helfer ouverts ; Sipo fermé ; Sipo + Helfer + BAE fermé pour Sipo seulement", () => {
    for (const regel of REGELN) {
      const n = NACH.spiegel[regel];
      expect(n.helfer, regel).toEqual({ offen: false, gesperrt: [] });
      expect(n.sas, regel + " (Bahnarzt et Psycho périmés)").toEqual({ offen: false, gesperrt: [] });
      expect(n.bae, regel).toEqual({ offen: false, gesperrt: [] });
      expect(n.sipo, regel).toEqual({ offen: true, gesperrt: ["100 SI"] });
      expect(n.beide, regel).toEqual({ offen: true, gesperrt: ["100 SI"] });
    }
  });
  it("après : ce qui ne devait PAS bouger n'a pas bougé — autre Pflicht, homme sans fonction, « Bahnarzt » non Pflicht, pièce jamais déposée", () => {
    for (const regel of REGELN) {
      const n = NACH.spiegel[regel], v = VOR.spiegel[regel];
      for (const k of ["sipo", "ohne", "helferAuf", "helferBaf"]) expect(n[k], `${regel} · ${k}`).toEqual(v[k]);
      expect(n.helferAuf, regel).toEqual({ offen: true, gesperrt: ["200 HELFER"] });       // Aufenthaltstitel périmé : Helfer fermé
      expect(n.ohne, regel).toEqual({ offen: true, gesperrt: [] });                        // sans fonction : dû APRÈS 111100 — 20261110112000 (restes 2 A) le lit Helfer et l'ouvre
      expect(n.helferBaf, regel).toEqual({ offen: true, gesperrt: ["200 HELFER"] });       // type à fonctions : la maison l'a voulu
    }
    // jamais déposés : ouverts en régime souple (avant comme après) ; en régime strict, fermés avant, ouverts après
    expect([VOR.spiegel.nur_abgelaufen.helferFehlt, NACH.spiegel.nur_abgelaufen.helferFehlt]).toEqual([{ offen: false, gesperrt: [] }, { offen: false, gesperrt: [] }]);
    expect(VOR.spiegel.auch_fehlend.helferFehlt).toEqual({ offen: true, gesperrt: ["200 HELFER"] });
    expect(NACH.spiegel.auch_fehlend.helferFehlt).toEqual({ offen: false, gesperrt: [] });
  });
});
