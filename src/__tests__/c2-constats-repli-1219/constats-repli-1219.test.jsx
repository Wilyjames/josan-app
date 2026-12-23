// ============================================================
//  C2-CONSTATS-REPLI (I164, compte 2, 19.12.2026) — règle C1 : clé concept:v2_echte_daten_1217 AN → sans source, un texte
//  V2 dit « nicht gelesen » / « nicht gemessen » ; jamais un faux « réel », jamais un zéro ni une affirmation favorable
//  inventés. Clé du lot : fix:v2_constats_repli_1219 (AUS), fiche docs/schalter/fix-v2-constats-repli-1219.md.
//  Banc echte_daten AN, trois scènes par correctif : ① réel (vraie valeur, inchangée) ; ② source manquante (« nicht
//  gelesen », aucun zéro, aucun « möglich ») ; ③ Kopie forcée (≠ réel, rien du réel). Plus : clé AUS = à l'octet ;
//  les DEUX clés nécessaires. Données INVENTÉES. Minutes par schichtSegment/berlinMinuten : même résultat UTC et Berlin.
//  Aucun module de paie chargé (contrôlé en fin de banc).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, afterAll, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../lib/rechteSpeicher.js";
import { VERLAUF_RECHT } from "../../modules/v2/anschluss/sicht.js";
import { appStandMelden, appStandTeilMelden, appStand, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { anschlussLesen } from "../../modules/v2/anschluss/lesen.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { V2_CONSTATS_REPLI, repliAn } from "../../modules/v2/repli/schalter.js";
import { nichtGelesen } from "../../modules/v2/repli/texte.js";
import { V2TerrainLeitung } from "../../modules/v2/ansicht/terrain/V2TerrainLeitung.jsx";
import { termineAusFenster } from "../../modules/v2/szenario/index.js";
import { aenderungBeziffern, annahmenAB } from "../../modules/v2/szenario/equipe.js";
import { annahmenAB as annahmenMotor } from "../../modules/v2/szenario/aenderung.js";
import { teamPruefen } from "../../modules/v2/personal/equipe.js";
import { personalEingabeAusApp } from "../../modules/v2/personal/lesen/quellen.js";
import { antwortPruefen } from "../../modules/v2/personal/antwortTor.js";
import { GELESEN, IMMER, person, bedarf } from "../../modules/v2/personal/__tests__/_welt.js";
import { welt09 } from "../../modules/v2/szenario/__tests__/_welt09.js";
import { _ladephaseSetzen } from "../../lib/ladephase.js";

const geladen = () => { const m = globalThis.__vitest_worker__?.evaluatedModules?.fileToModulesMap; return m && typeof m.keys === "function" ? [...m.keys()].map(String) : []; };
afterAll(() => { const l = geladen(); expect(l.length).toBeGreaterThan(3); expect(l.filter((f) => /lohn|backendFlag|lib\/woche\.js/i.test(f))).toEqual([]); });

const ECHT = "concept:v2_echte_daten_1217";
const FIX = "fix:v2_constats_repli_1219";
const BASIS = { [ECHT]: "an", "concept:v2_equipe_1219": "an", "concept:v2_szenario_1216": "an", "concept:v2_antwort_1219": "an",
  "concept:v2_personal_1216": "an", "concept:v2_resilienz_1216": "an", "concept:v2_ressourcen_1216": "an",
  "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_audit_04_05_1219": "an", "concept:v2_audit_reste_1219": "an", "concept:v2_ecran_terrain_1217": "an" };
let KARTE = {};
const karte = (k) => { KARTE = k; schalterLeserSetzen(() => KARTE); };
const AN = (extra = {}) => karte({ ...BASIS, [FIX]: "an", ...extra });
const AUS = (extra = {}) => karte({ ...BASIS, ...extra });
const KOPIE = (s) => (s.match(/data-v2-kopie/g) || []).length;
const json = (x) => JSON.stringify(x);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-16T09:00:00Z"));   // mercredi 16.12.
  akteurLeserSetzen(() => ({ name: "", rolle: "einsatzleiter", drole: "einsatzleiter" }));
  setRechteZeilen([...new Set(Object.values(VERLAUF_RECHT).flat())].map((p) => ({ rolle: DROLE_ZU_ROLLE.einsatzleiter, permission: p })));
  _appStandLeeren(); AN();
});
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); _appStandLeeren(); vi.useRealTimers(); });

// ------------------------------------------------------------
describe("clé fix:v2_constats_repli_1219 — AUS par défaut, les deux clés nécessaires", () => {
  it("absente, « aus », « AN », « true » → éteinte ; « an » sans echte_daten → éteinte ; les deux « an » → allumée", () => {
    expect(V2_CONSTATS_REPLI).toBe(FIX);
    for (const v of [undefined, "aus", "AN", "true", 1]) { AN({ [FIX]: v }); expect(repliAn()).toBe(false); }
    AN({ [ECHT]: "aus" }); expect(repliAn()).toBe(false);
    AN(); expect(repliAn()).toBe(true);
  });
  it("nichtGelesen : seules les sources ≠ « gelesen », triées ; `pflicht` restreint", () => {
    expect(nichtGelesen({ Wochenplan: "nicht gelesen", Abwesenheiten: "gelesen", Qualifikationen: "x" })).toEqual(["Qualifikationen", "Wochenplan"]);
    expect(nichtGelesen({ Wochenplan: "gelesen" }, ["Wochenplan", "Verfügbarkeit"])).toEqual(["Verfügbarkeit"]);
    expect(nichtGelesen(null)).toEqual([]);
  });
});

// ------------------------------------------------------------
//  §5.5 · V2TerrainLeitung (constat b d'I149e, « CONSTAT I159 »)
// ------------------------------------------------------------
const ORT = "Hafenbecken 7";
const echtTerrain = () => { const s = echtStand(); s.weeks[0].blocks[2].titles = s.weeks[0].blocks[2].titles.map((t) => (t ? ORT : t)); return s; };
const melden = (s) => appStandMelden(s, { an: () => true });
const terrain = () => r(h(V2TerrainLeitung));

describe("§5.5 · cartes terrain — jamais « Real festgestellt » sans source", () => {
  it("① réel : la carte lue (Hafenbecken 7), marque « real », aucun « nicht gelesen » de la clé, à l'octet de la clé AUS", () => {
    melden(echtTerrain());
    const an = terrain();
    expect(an).toContain(ORT);
    expect(an).toContain('data-v2-arbeitsstand="real"');
    expect(an).not.toContain("data-v2t-nicht-gelesen");
    expect(KOPIE(an)).toBe(0);
    AUS(); expect(terrain()).toBe(an);
  });
  it("② source manquante : « Wochenplan: nicht gelesen », ni « Real festgestellt » ni « kein Einsatz », 0 [data-v2-kopie]", () => {
    // 23.12 (e8232e07986) : au démarrage la première lecture court encore — « wird geladen … », et rien d'autre : ni « nicht gelesen », ni réel, ni vide.
    _ladephaseSetzen(Date.now()); const start = terrain();
    expect(start).toContain("Wochenplan: wird geladen …");
    expect(start).not.toContain("nicht gelesen");
    expect(start).not.toContain("Real festgestellt");
    expect(start).not.toContain("Heute ist kein Einsatz");
    _ladephaseSetzen(0); const t = terrain();   // démarrage passé
    expect(t).toContain('data-v2-arbeitsstand="nicht_gelesen"');
    expect(t).toContain("Wochenplan: nicht gelesen");
    expect(t).toContain("Wochenplan nicht gelesen: keine Aussage über die Einsätze von heute.");
    expect(t).not.toContain("Real festgestellt");
    expect(t).not.toContain('data-v2-arbeitsstand="real"');
    expect(t).not.toContain("Heute ist kein Einsatz");
    expect(KOPIE(t)).toBe(0);
  });
  it("③ Kopie forcée (echte_daten AUS) : marque « kopie », bandeau Kopie, la Baustelle réelle absente ; la clé ne change rien", () => {
    melden(echtTerrain());
    const real = terrain();
    AN({ [ECHT]: "aus" });
    const k = terrain();
    expect(k).not.toBe(real);
    expect(k).toContain('data-v2-arbeitsstand="kopie"');
    expect(k).not.toContain(ORT);
    expect(k).not.toContain("nicht_gelesen");
    expect(KOPIE(k)).toBe(1);
    AUS({ [ECHT]: "aus" }); expect(terrain()).toBe(k);
  });
  it("AUS à l'octet : sans source, clé absente = constat d'origine inchangé", () => {
    AUS();
    const t = terrain();
    expect(t).toContain('data-v2-arbeitsstand="real"');
    expect(t).toContain("Heute ist kein Einsatz mit Pflichtteam geplant.");
    AN({ [FIX]: "aus" }); expect(terrain()).toBe(t);
  });
});

// ------------------------------------------------------------
//  §7.7 · nouveau chantier : aenderung.js:67 et teamNachweis.js:150 (constat h d'I149e)
// ------------------------------------------------------------
const MO = "2026-12-21", DI = "2026-12-22", MI = "2026-12-23";
const IDS = ["ma-5851", "ma-5852", "ma-5853"];
const kasten = (tag, titel, funktion) => {
  const days = Array.from({ length: 7 }, () => ({})); days[tag] = { uhrzeit: "05:30-15:00" };
  const titles = Array(7).fill(""); titles[tag] = titel;
  return { titles, days, soll: [{ funktion, anzahl: 1 }], pers: [] };
};
const richter = {
  qualifikationFuer: (q, n, f, d, maId) => (q.some((x) => x.maId === maId && x.funktion === f) ? "ja" : "fehlt"),
  abwesenheitAm: () => null, schulungAm: () => null, maPlanbar: () => ({ planbar: true }),
};
function relais77() {
  appStandMelden({
    weeks: [{ tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z", blocks: [kasten(1, "Q5", "100 SI"), kasten(0, "Q6", "200 HELFER")] }], week: null, antraege: [],
    sd: { mitarbeiter: IDS.map((id, i) => ({ id, kuerzel: `KB${i + 1}` })) },
    verf: { "ma-5851": { [MO]: "ja", [DI]: "ja", [MI]: "ja" }, "ma-5852": { [MO]: "ja", [DI]: "nein", [MI]: "ja" }, "ma-5853": { [MO]: "ja", [DI]: "nein", [MI]: "ja" } },
    qualis: [{ maId: "ma-5851", funktion: "100" }, { maId: "ma-5852", funktion: "100" }, { maId: "ma-5853", funktion: "200" }],
  });
  appStandTeilMelden({ maDokumente: [], dokumentTypen: [], schulungen: [] });
}
const lesen77 = () => anschlussLesen(appStand() || {}, { von: MO, bis: MI, richter });
const VORLAGE = { engagementId: "NB-5850", baustelle: "NB-5850", posten: [{ funktion: "100", anzahl: 1, pflicht: true }, { funktion: "200", anzahl: 1, pflicht: true }] };
const termine = () => termineAusFenster(DI, MI, "05:30", "15:00");
const ECHT_DI = "Mit Verstärkung 1 × 100, 1 × 200 am 2026-12-22: 19 Std. von 19 Std. möglich (vorher 0 Std.), unter Bedingung: Zusage der Verstärkung fehlt. "
  + "Geschützte Einsätze bleiben unverändert. Anderer Termin: 2026-12-23 ist möglich (19 Std. bereit, 0 Std. unter Bedingungen, von 19 Std.). "
  + "Teilung des Teams nicht vorgeschlagen: keine Projektregel erlaubt sie.";
const ZAHL_STD = /\d+(,\d+)? Std\./;

describe("§7.7 · aenderung.js — la modification chiffrée ne dit jamais « möglich » sans source", () => {
  it("① réel : la vraie modification (19 Std., autre date 23.12.), à l'octet de la clé AUS", () => {
    relais77();
    const an = aenderungBeziffern(lesen77().welt, VORLAGE, termine());
    expect(an.spalten[0].text).toBe(ECHT_DI);
    expect(an.moeglicheTermine).toEqual([MI]);
    AUS(); expect(json(aenderungBeziffern(lesen77().welt, VORLAGE, termine()))).toBe(json(an));
  });
  it("② source manquante : chaque colonne « nicht gemessen – Daten nicht gelesen: … », aucun « möglich », aucune heure chiffrée", () => {
    const r0 = aenderungBeziffern(lesen77().welt, VORLAGE, termine());
    expect(r0.moeglicheTermine).toEqual([]);
    expect(r0.nichtGelesen).toContain("Wochenplan");
    for (const s of r0.spalten) {
      expect(s.text.startsWith(`${s.tag}: nicht gemessen – Daten nicht gelesen: `)).toBe(true);
      expect(s.text).not.toMatch(/möglich \(|ist möglich|Std\. von/);
      expect(s.text).not.toMatch(ZAHL_STD);
      expect(s.vorschlag.verstaerkung.reicht).toBeNull();
      expect(s.vorschlag.andererTermin.tag).toBeNull();
    }
    for (const x of [...IDS, "KB1", '"R-A"', '"S1"', "Testdaten"]) expect(json(r0)).not.toContain(x);
    AUS();
    expect(aenderungBeziffern(lesen77().welt, VORLAGE, termine()).spalten[0].text).toMatch(/19 Std\. von 19 Std\. möglich/);   // le constat d'origine sous la clé AUS
  });
  it("③ Kopie forcée (monde fictif ch. 09, sources lues) : ≠ réel, rien du réel ; la clé n'y change rien", () => {
    relais77();
    const reel = aenderungBeziffern(lesen77().welt, VORLAGE, termine());
    const k = aenderungBeziffern(welt09(), VORLAGE, termine());
    expect(k.spalten.map((s) => s.text)).not.toEqual(reel.spalten.map((s) => s.text));
    for (const x of [...IDS, "KB1", "Q5", "Q6"]) expect(json(k)).not.toContain(x);
    AUS(); expect(json(aenderungBeziffern(welt09(), VORLAGE, termine()))).toBe(json(k));
  });
});

//  I164b · aenderung.js:101 — annahmenAB : l'A/B ne dit jamais « 0 Std. bereit » sans source (porte szenario/equipe.js)
describe("§7.7 · annahmenAB — jamais « 0 Std. bereit » ni « dieselbe Deckung » sans source", () => {
  const nbAm = (seg, id) => ({ engagementId: id, baustelle: "NB-5850", segment: seg, posten: VORLAGE.posten });
  const ab = () => { const [di, mi] = termine(); return [{ name: "Dienstag", plusEngagements: [nbAm(di, "NB-5850@DI")] }, { name: "Mittwoch", plusEngagements: [nbAm(mi, "NB-5850@MI")] }]; };
  const NG = "nicht gemessen – Daten nicht gelesen: ";
  it("① réel : les vraies heures des deux variantes, identiques au moteur et à l'octet de la clé AUS", () => {
    relais77();
    const an = annahmenAB(lesen77().welt, ...ab());
    expect(an.text).toContain("Dienstag: 19 Std. bereit, 0 Std. unter Bedingungen, 19 Std. nicht möglich (von 38 Std.). Mittwoch: 38 Std. bereit");
    expect(an.text).not.toContain("nicht gelesen");
    expect(json(an)).toBe(json(annahmenMotor(lesen77().welt, ...ab())));
    AUS(); expect(json(annahmenAB(lesen77().welt, ...ab()))).toBe(json(an));
  });
  it("② source manquante : « nicht gemessen – Daten nicht gelesen: … », aucun « bereit » ni heure chiffrée ; les hypothèses restent", () => {
    const r0 = annahmenAB(lesen77().welt, ...ab());
    expect(r0.text).toBe("Dienstag: + Einsatz NB-5850@DI am 2026-12-22. Mittwoch: + Einsatz NB-5850@MI am 2026-12-23. Keine geschützten Einsätze. "
      + `Dienstag: ${NG}Abwesenheiten, Qualifikationen, Stammdaten, Wochenplan. Mittwoch: ${NG}Abwesenheiten, Qualifikationen, Stammdaten, Wochenplan.`);
    expect(r0.text).not.toMatch(/bereit|möglich|dieselbe Deckung|Unterschiede/);
    expect(r0.text).not.toMatch(ZAHL_STD);
    expect(r0.a.kurz.summe.minutenBereit).toBeNull(); expect(r0.b.ergebnis.summe.minutenBereit).toBeNull();
    expect(r0.gleich).toBeNull(); expect(r0.unterschiede).toEqual([]);
    expect(r0.nichtGelesen).toContain("Wochenplan");
    for (const x of [...IDS, "KB1", '"R-A"', "Testdaten"]) expect(json(r0)).not.toContain(x);
    AUS();
    const k = annahmenAB(lesen77().welt, ...ab());
    expect(k.text).toContain("Dienstag: 0 Std. bereit");   // le constat d'origine sous la clé AUS
    expect(json(k)).toBe(json(annahmenMotor(lesen77().welt, ...ab())));   // AUS = le moteur, à l'octet
  });
  it("② une seule variante sans source (welt de B ≠ welt de A) : A garde ses heures, B « nicht gemessen »", () => {
    relais77();
    const [a, b] = ab();
    const bOhne = { ...b, aendern: (w) => { w.personal.quellen = { ...w.personal.quellen, Wochenplan: "nicht gelesen" }; } };
    const r1 = annahmenAB(lesen77().welt, a, bOhne);
    expect(r1.text).toContain("Dienstag: 19 Std. bereit");
    expect(r1.text).toContain(`Mittwoch: ${NG}Wochenplan.`);
    expect(r1.a.nichtGelesen).toBeUndefined(); expect(r1.b.nichtGelesen).toEqual(["Wochenplan"]);
    AUS(); expect(annahmenAB(lesen77().welt, a, bOhne).text).not.toContain("nicht gemessen");
  });
  it("③ Kopie forcée (monde fictif ch. 09) : ≠ réel, rien du réel ; la clé n'y change rien (à l'octet)", () => {
    relais77();
    const reel = annahmenAB(lesen77().welt, ...ab());
    const k = annahmenAB(welt09(), ...ab());
    expect(k.text).not.toBe(reel.text);
    for (const x of [...IDS, "KB1", "Q5", "Q6"]) expect(json(k)).not.toContain(x);
    AUS(); expect(json(annahmenAB(welt09(), ...ab()))).toBe(json(k));
  });
});

describe("§7.7 · teamNachweis.js — jamais « alle Posten sind gemeinsam besetzbar » ni « 0 Std. von 0 Std. » sans source", () => {
  const nb = (l) => { const [di] = termine(); return { ...l.eingabe, bedarfe: [...l.eingabe.bedarfe, { engagementId: "NB-5850@DI", baustelle: "NB-5850", segment: di, posten: VORLAGE.posten }] }; };
  it("① réel : la preuve lue (KB1 seule admissible), à l'octet de la clé AUS", () => {
    relais77();
    const an = teamPruefen(nb(lesen77()));
    expect(an.text).toContain("zulässig ist nur 1 verschiedene Person (KB1): mindestens 2 Posten bleiben offen.");
    expect(an.nichtGelesen).toBeUndefined();
    AUS(); expect(json(teamPruefen(nb(lesen77())))).toBe(json(an));
  });
  it("② source manquante, aucun poste lu : « Posten: nicht gelesen » et « Gemeinsame Besetzung: nicht gemessen », aucun zéro", () => {
    const t = teamPruefen(lesen77().eingabe);
    expect(t.text).toMatch(/^Posten: nicht gelesen – Daten nicht gelesen: .*Wochenplan.*\. Gemeinsame Besetzung: nicht gemessen – Daten nicht gelesen: /);
    expect(t.text).not.toContain("alle Posten sind gemeinsam besetzbar");
    expect(t.text).not.toMatch(/\b0 Posten|0 Std\./);
    expect(t.kontrolle.minutenBereit).toBeNull();
    AUS(); expect(teamPruefen(lesen77().eingabe).text).toContain("Vollständig gesucht: alle Posten sind gemeinsam besetzbar.");   // constat d'origine
  });
  it("② source manquante, poste du chantier connu (NB-5850) : « bereit: nicht gemessen (von 19 Std.) », jamais « 0 Std. von 19 Std. bereit »", () => {
    const t = teamPruefen(nb(lesen77()));
    expect(t.kontrolle.text).toContain("bereit: nicht gemessen (von 19 Std.)");
    expect(t.text).not.toMatch(/0 Std\. von \d+ Std\. bereit/);
    expect(t.text).not.toContain("alle Posten sind gemeinsam besetzbar");
  });
  it("③ Kopie forcée (entrée fictive X/Y, sources lues) : ≠ réel, rien du réel ; la clé n'y change rien", () => {
    relais77();
    const reel = teamPruefen(nb(lesen77()));
    const ein = { quellen: GELESEN, bedarfe: [bedarf("A", [["SI"], ["SA"]])], ressourcen: [person("X", ["SI"]), person("Y", ["SA"], { unsicher: IMMER })] };
    const k = teamPruefen(ein);
    expect(k.text).not.toBe(reel.text);
    for (const x of [...IDS, "KB1", "NB-5850"]) expect(json(k)).not.toContain(x);
    AUS(); expect(json(teamPruefen(ein))).toBe(json(k));
  });
});

// ------------------------------------------------------------
//  Réserve g · antwortWirkung.js:88 — Verfügbarkeit non lue ≠ « Antwort offen »
// ------------------------------------------------------------
const TAG = "2026-12-22";
function relais74({ verf = { "ma-5831": { [TAG]: "ja" } } } = {}) {
  const days = Array.from({ length: 7 }, () => ({})); days[1] = { uhrzeit: "05:30-15:00" };
  const titles = Array(7).fill(""); titles[1] = "Q3";
  appStandMelden({
    weeks: [{ tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z", blocks: [{ titles, days, soll: [{ funktion: "100 SI", anzahl: 1 }, { funktion: "200 HELFER", anzahl: 1 }], pers: [] }] }],
    week: null, antraege: [], verf,
    sd: { mitarbeiter: [{ id: "ma-5831", kuerzel: "KT1" }, { id: "ma-5832", kuerzel: "KT2" }] },
    qualis: [{ maId: "ma-5831", funktion: "100" }, { maId: "ma-5832", funktion: "200" }],
  });
  appStandTeilMelden({ maDokumente: [], dokumentTypen: [], schulungen: [] });
}
const eingabe74 = () => personalEingabeAusApp({ ...(appStand() || {}), von: TAG, bis: TAG, richter: { ...richter, abwesenheitAm: () => null } });

describe("réserve g · antwortWirkung.js — « Verfügbarkeit nicht gelesen » au lieu de « Antwort offen »", () => {
  it("① réel : KT2 « Antwort offen », effets chiffrés sur la vraie valeur (19 Std.), à l'octet de la clé AUS", () => {
    relais74();
    const an = antwortPruefen(eingabe74());
    expect(an.text).toMatch(/^KT2 · Antwort offen \(nicht als sicher verfügbar gezählt\)\. Bei Zusage: 19 Std\. von 19 Std\. bereit/);
    AUS(); expect(json(antwortPruefen(eingabe74()))).toBe(json(an));
  });
  it("② Verfügbarkeit non lue : « Verfügbarkeit nicht gelesen … Wirkung einer Antwort: nicht gemessen », aucun « Antwort offen », aucun « 0 Std. »", () => {
    relais74({ verf: null });
    const t = antwortPruefen(eingabe74());
    expect(t.personen.length).toBeGreaterThan(0);
    for (const p of t.personen) expect(p.text).toBe(`${p.anzeige} · Verfügbarkeit nicht gelesen (nicht als sicher verfügbar gezählt). Wirkung einer Antwort: nicht gemessen.`);
    expect(t.text).not.toContain("Antwort offen");
    expect(t.text).not.toMatch(ZAHL_STD);
    AUS(); relais74({ verf: null }); expect(antwortPruefen(eingabe74()).text).toContain("Antwort offen");   // constat d'origine
  });
  it("② rien déposé : « Antworten: nicht gemessen – Daten nicht gelesen », jamais « Keine Person mit offener Antwort »", () => {
    const t = antwortPruefen(eingabe74());
    expect(t.personen).toEqual([]);
    expect(t.text).toMatch(/^Antworten: nicht gemessen – Daten nicht gelesen: .*Verfügbarkeit.*Wochenplan/);
    for (const x of ["ma-583", "KT1", "KT2", '"X"', '"Y"']) expect(json(t)).not.toContain(x);
  });
  it("③ Kopie forcée (X/Y fictifs, sources lues) : ≠ réel, rien du réel ; la clé n'y change rien", () => {
    relais74();
    const reel = antwortPruefen(eingabe74());
    const ein = { quellen: GELESEN, bedarfe: [bedarf("A", [["SI"], ["SA"]])], ressourcen: [person("X", ["SI"]), person("Y", ["SA"], { unsicher: IMMER })] };
    const k = antwortPruefen(ein);
    expect(k.text).not.toBe(reel.text);
    for (const x of ["KT2", "ma-5832", "19 Std."]) expect(json(k)).not.toContain(x);
    AUS(); expect(json(antwortPruefen(ein))).toBe(json(k));
  });
});
