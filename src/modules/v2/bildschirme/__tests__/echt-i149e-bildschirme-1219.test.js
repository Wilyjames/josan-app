// ============================================================
//  V2 · BILDSCHIRME · banc C1 « VRAIES données » (i149e, 19.12.2026) — concept 2.1, 2.4, 2.5.
//  Règle C1 (BILAN-GETESTET) : un banc vert qui POSE concept:v2_echte_daten_1217 = « an » (avec concept:v2_bildschirme_1219 AN)
//  et joue l'entrée réelle du moteur. Le moteur bildschirme.js est PUR : son entrée réelle est son paramètre (aucun écran ne
//  l'appelle encore, aucune Kopie propre). Le lecteur réel est simulé derrière le relais `datenWahl` (anschluss/schalter.js) :
//  `echt` rend les lignes « lues », `fiktiv` rend la Kopie (les données de référence du banc bildschirme-1219).
//  Quatre scènes par exigence : ① clés AN ; ② réel → la VRAIE valeur ; ③ source manquante → « nicht gelesen », jamais 0 ni
//  la Kopie ; ④ contre-épreuve : Kopie forcée → la sortie diffère et ne contient pas la vraie valeur.
//  Données inventées, aucun nom de personne. Jours ISO seulement : même résultat en TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { ablaeufeNachDossier, dreiListen, prognoseGegenIst, katalogeVergleichen, NICHT_GELESEN } from "../bildschirme.js";
import { V2_BILDSCHIRME, v2BildschirmeAn } from "../schalter.js";
import { V2_ECHTE_DATEN, v2EchteDatenAn, datenWahl } from "../../anschluss/schalter.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const ECHTE_DATEN = "concept:v2_echte_daten_1217";
const AN = { [ECHTE_DATEN]: "an", [V2_BILDSCHIRME]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
beforeEach(() => karte(AN));
afterEach(() => schalterLeserSetzen(null));

/** Le relais réel : clé AN → le lecteur ; sinon la Kopie. */
const lesen = (kopie, echt) => datenWahl({ fiktiv: () => kopie, echt: () => echt });
const json = (x) => JSON.stringify(x);
const HEUTE = "2026-12-15";

// ------------------------------------------------------------ Kopie (référence fictive du banc bildschirme-1219)
const KOPIE_ABL = [
  ...Array.from({ length: 30 }, (_, i) => ({ id: `s${i}`, art: "schritt", dossier: `D${i % 3}`, ablauf: i % 2 ? "A1" : "A2", faelligAm: i === 0 ? "2026-12-16" : "2026-12-10" })),
  { id: "e1", art: "entscheidung", dossier: "D0", faelligAm: "2026-12-14" }, { id: "e2", art: "entscheidung", faelligAm: null }, { id: "p1", art: "prozess" },
];
const KOPIE_PUNKTE = { ich: ["dispo"], punkte: [
  { id: "a", profil: "dispo", faelligAm: "2026-12-14" }, { id: "b", profil: "dispo", faelligAm: "2026-12-20" },
  { id: "c", profil: "buchhaltung", blockiert: true, hilfeVon: ["dispo"] }, { id: "d", profil: "buchhaltung", blockiert: true, hilfeVon: ["einsatzleitung"] },
  { id: "e", profil: "einsatzleitung" }] };
const KOPIE_PROGNOSE = { prognose: { stunden: 280.5 }, plan: { stunden: 270, gelesen: true }, ausfuehrung: { stunden: 211.5, gelesen: true }, abgeschlossen: true };
const ids = (p, n, von = 0) => Array.from({ length: n }, (_, i) => `${p}${i + von}`);
const KOPIE_INV = { a: { name: "Inventar 15.12", einheit: "Einträge", ids: ids("y", 765) }, b: { name: "Katalog 14.12", einheit: "Einträge", ids: ids("y", 661) } };

// ------------------------------------------------------------ réel (lignes « lues » par le lecteur, distinctes de la Kopie)
const ECHT_ABL = [
  { id: "SCH-11", art: "schritt", dossier: "DOS-4711", ablauf: "AB-7", faelligAm: "2026-12-11" },
  { id: "SCH-12", art: "schritt", dossier: "DOS-4711", ablauf: "AB-7", faelligAm: "2026-12-18" },
  { id: "SCH-21", art: "schritt", dossier: "DOS-5820", ablauf: "AB-9", faelligAm: "2026-12-02" },
  { id: "SCH-22", art: "schritt", dossier: "DOS-5820" },
  { id: "ENT-1", art: "entscheidung", dossier: "DOS-5820", faelligAm: "2026-12-14" },
  { id: "ENT-2", art: "entscheidung", dossier: "DOS-4711", faelligAm: "2026-12-20" },
  { id: "PRZ-1", art: "prozess" },
  { id: "SCH-99", art: "schritt", dossier: "DOS-4711", faelligAm: "2026-11-01", erledigt: true },
];
const ECHT_PUNKTE = { ich: ["einsatzleitung"], punkte: [
  { id: "P-1", profil: "einsatzleitung", faelligAm: "2026-12-10" }, { id: "P-2", profil: "einsatzleitung", faelligAm: HEUTE },
  { id: "P-3", profil: "qm", blockiert: true, hilfeVon: ["einsatzleitung"] }, { id: "P-4", profil: "fuhrpark", blockiert: true, hilfeVon: ["qm", "einsatzleitung"] },
  { id: "P-5", profil: "fuhrpark", blockiert: true, hilfeVon: ["qm"] }, { id: "P-6", profil: "einsatzleitung", faelligAm: "2027-01-04" },
  { id: "P-7", profil: "dispo" }, { id: "P-8", profil: "buchhaltung" }, { id: "P-9", profil: "einsatzleitung", faelligAm: "2026-12-01", erledigt: true }] };
const ECHT_PROGNOSE = { prognose: { stunden: 164 }, plan: { stunden: 171.5, gelesen: true }, ausfuehrung: { stunden: 158, gelesen: true }, abgeschlossen: true };
const mids = (von, bis) => Array.from({ length: bis - von + 1 }, (_, i) => `M-${von + i}`);
const ECHT_INV = { a: { name: "Inventar 17.12", einheit: "Einträge", ids: mids(101, 112) }, b: { name: "Katalog 18.12", einheit: "Einträge", ids: mids(105, 120) } };

const ECHT_ABL_TEXT = "4 offene Schritte · 2 verspätet · 2 offene Entscheidungen · 1 verspätet · 3 Abläufe · 2 Dossiers";
const ECHT_LISTEN_TEXT = "Meine fälligen Pflichten: 2 · Geteilte Blockaden, die meine Hilfe brauchen: 2 · Weitere sichtbare Fälle: 4";
const ECHT_PLAN_TEXT = "gegen den später gelesenen Plan: Prognose 164 Std. · Ist 171,5 Std. · Abweichung +7,5 Std.";
const ECHT_AUSF_TEXT = "gegen die dokumentierte Ausführung: Prognose 164 Std. · Ist 158 Std. · Abweichung -6 Std.";
const ECHT_QUOTE_TEXT = "8 von 12 Einträge aus „Inventar 17.12“ auch in „Katalog 18.12“";

describe("concept 2.1 / 2.4 / 2.5 · clés : concept:v2_echte_daten_1217 = « an » posée, concept:v2_bildschirme_1219 AN", () => {
  it("les deux clés lues AN par la carte ; le relais prend le lecteur réel (echt: true)", () => {
    expect(V2_ECHTE_DATEN).toBe(ECHTE_DATEN);
    expect([v2EchteDatenAn(), v2BildschirmeAn()]).toEqual([true, true]);
    const w = lesen(KOPIE_ABL, ECHT_ABL);
    expect([w.echt, w.daten === ECHT_ABL, w.grund]).toEqual([true, true, null]);
  });
});

describe("concept 2.1 · Entscheidungen & Abläufe — vraies données (concept:v2_echte_daten_1217 AN)", () => {
  const echt = () => ablaeufeNachDossier(lesen(KOPIE_ABL, ECHT_ABL).daten, { heute: HEUTE });
  it("réel : les étapes lues, par dossier, la VRAIE valeur", () => {
    const r = echt();
    expect(r.stand).toBe("gelesen");
    expect(r.text).toBe(ECHT_ABL_TEXT);
    expect(r.dossiers.map((d) => [d.dossier, d.schritte, d.entscheidungen, d.verspaetet, d.prozesse])).toEqual([["DOS-5820", 2, 1, 2, 1], ["DOS-4711", 2, 1, 1, 1]]);
    expect(r.schritte).toEqual({ offen: 4, verspaetet: 2, ohneFrist: 1 });
  });
  it("source manquante : « nicht gelesen », jamais 0 ni la Kopie", () => {
    const r = ablaeufeNachDossier(null, { heute: HEUTE });
    expect([r.stand, r.text, r.dossiers]).toEqual([NICHT_GELESEN, `Abläufe ${NICHT_GELESEN}`, []]);
    expect(json(r)).not.toMatch(/\b0\b|30 offene|D0/);
  });
  it("contre-épreuve : Kopie forcée (clé réelle AUS) → sortie ≠ réelle, la vraie valeur absente", () => {
    karte({ ...AN, [ECHTE_DATEN]: "aus" });
    const w = lesen(KOPIE_ABL, ECHT_ABL);
    expect(w.echt).toBe(false);
    const k = ablaeufeNachDossier(w.daten, { heute: HEUTE });
    karte(AN);
    expect(k.text).not.toBe(echt().text);
    expect(json(k)).not.toContain(ECHT_ABL_TEXT);
    expect(json(k)).not.toMatch(/DOS-4711|DOS-5820/);
  });
});

describe("concept 2.1 · Mein digitaler Zwilling, trois listes — vraies données (concept:v2_echte_daten_1217 AN)", () => {
  const echt = () => { const d = lesen(KOPIE_PUNKTE, ECHT_PUNKTE).daten; return dreiListen(d.punkte, { ich: d.ich, heute: HEUTE }); };
  it("réel : trois comptes lus, la VRAIE valeur", () => {
    const r = echt();
    expect(r.text).toBe(ECHT_LISTEN_TEXT);
    expect(r.listen.map((l) => l.ids)).toEqual([["P-1", "P-2"], ["P-3", "P-4"], ["P-5", "P-6", "P-7", "P-8"]]);
  });
  it("source manquante : « nicht gelesen », aucun compte (null), jamais 0 ni la Kopie", () => {
    const r = dreiListen(null, { ich: ["einsatzleitung"], heute: HEUTE });
    expect([r.stand, r.text]).toEqual([NICHT_GELESEN, `Eigene Aufgaben ${NICHT_GELESEN}`]);
    expect(r.listen.map((l) => l.anzahl)).toEqual([null, null, null]);
    expect(r.text).not.toMatch(/\d/);
  });
  it("contre-épreuve : Kopie forcée → sortie ≠ réelle, la vraie valeur absente", () => {
    const d = KOPIE_PUNKTE;
    const k = dreiListen(d.punkte, { ich: d.ich, heute: HEUTE });
    expect(k.text).not.toBe(echt().text);
    expect(json(k)).not.toContain(ECHT_LISTEN_TEXT);
    expect(json(k)).not.toMatch(/P-\d/);
  });
});

describe("concept 2.4 · Prognose gegen Ist — vraies données (concept:v2_echte_daten_1217 AN)", () => {
  const echt = () => prognoseGegenIst(lesen(KOPIE_PROGNOSE, ECHT_PROGNOSE).daten);
  it("réel : prévision gardée contre plan relu ET exécution documentée, la VRAIE valeur, séparément", () => {
    const r = echt();
    expect(r.vergleiche.map((v) => [v.key, v.abweichung])).toEqual([["plan", 7.5], ["ausfuehrung", -6]]);
    expect(r.vergleiche.map((v) => v.text)).toEqual([ECHT_PLAN_TEXT, ECHT_AUSF_TEXT]);
    expect(r.text).toBe("beide Vergleiche verfügbar · getrennt, nie zusammengezählt");
  });
  it("source manquante (plan et exécution non lus) : « nicht gelesen », jamais 0 Std. ni la Kopie", () => {
    const r = prognoseGegenIst({ prognose: { stunden: 164 }, plan: null, ausfuehrung: { stunden: 0, gelesen: false }, abgeschlossen: true });
    expect(r.stand).toBe(NICHT_GELESEN);
    expect(r.vergleiche.map((v) => [v.stand, v.abweichung, v.text])).toEqual([
      [NICHT_GELESEN, null, `gegen den später gelesenen Plan: ${NICHT_GELESEN}`], [NICHT_GELESEN, null, `gegen die dokumentierte Ausführung: ${NICHT_GELESEN}`]]);
    expect(json(r)).not.toMatch(/0 Std\.|280,5|211,5/);
  });
  it("contre-épreuve : Kopie forcée → sortie ≠ réelle, la vraie valeur absente", () => {
    const k = prognoseGegenIst(KOPIE_PROGNOSE);
    expect(k.vergleiche.map((v) => v.text)).not.toEqual(echt().vergleiche.map((v) => v.text));
    expect(json(k)).not.toContain(ECHT_PLAN_TEXT);
    expect(json(k)).not.toContain(ECHT_AUSF_TEXT);
  });
});

describe("concept 2.5 · inventaires comparés par identifiants — vraies données (concept:v2_echte_daten_1217 AN)", () => {
  const echt = () => { const d = lesen(KOPIE_INV, ECHT_INV).daten; return katalogeVergleichen(d.a, d.b); };
  it("réel : identifiants lus, la VRAIE valeur (8 communs sur 12)", () => {
    const r = echt();
    expect([r.stand, r.gemeinsam, r.nurA, r.nurB, r.quote.wert]).toEqual(["gelesen", 8, 4, 8, 66.7]);
    expect(r.quote.text).toBe(ECHT_QUOTE_TEXT);
  });
  it("source manquante : « nicht gelesen », aucune quote, jamais 0 ni la Kopie", () => {
    for (const r of [katalogeVergleichen(null, null), katalogeVergleichen(ECHT_INV.a, null)]) {
      expect([r.stand, r.text, r.gemeinsam, r.quote.wert]).toEqual([NICHT_GELESEN, `Inventar ${NICHT_GELESEN}`, null, null]);
      expect(json(r)).not.toMatch(/\b0\b|661|765/);
    }
  });
  it("contre-épreuve : Kopie forcée → sortie ≠ réelle, la vraie valeur absente", () => {
    const k = katalogeVergleichen(KOPIE_INV.a, KOPIE_INV.b);
    expect(k.quote.text).not.toBe(echt().quote.text);
    expect(json(k)).not.toContain(ECHT_QUOTE_TEXT);
    expect(json(k)).not.toMatch(/M-1\d\d/);
  });
});

// I160b (P-55, aligné sur le HOTFIX7 de C1, 2f742e3f78 / 4827b151a4) : clé echte_daten AN + lecteur en échec → daten null,
// « Echte Daten nicht gelesen », JAMAIS la Kopie. Avant : la Kopie marquée echt:false (comportement d'hier, retiré par C1).
const ohneKopie = (w) => w.echt === false && /^Echte Daten nicht gelesen/.test(w.grund || "") && w.daten === null;
describe("constat du relais (anschluss/schalter.js) : lecteur sans réponse → « nicht gelesen », jamais la Kopie (HOTFIX7)", () => {
  it("datenWahl, lecteur null : daten null, echt: false, « Echte Daten nicht gelesen » — pas la Kopie", () => {
    const w = datenWahl({ fiktiv: () => KOPIE_ABL, echt: () => null });
    expect([w.echt, w.grund, w.daten === KOPIE_ABL, w.daten]).toEqual([false, "Echte Daten nicht gelesen", false, null]);
    expect(ohneKopie(w)).toBe(true);
  });
  it("datenWahl, lecteur qui lève : daten null, la raison avec le message — pas la Kopie", () => {
    const w = datenWahl({ fiktiv: () => KOPIE_ABL, echt: () => { throw new Error("weg"); } });
    expect([w.echt, w.grund, w.daten]).toEqual([false, "Echte Daten nicht gelesen: weg", null]);
    expect(ohneKopie(w)).toBe(true);
  });
  it("clé AUS : la Kopie, le lecteur jamais appelé (inchangé)", () => {
    karte({ [V2_BILDSCHIRME]: "an" });
    let n = 0;
    const w = datenWahl({ fiktiv: () => KOPIE_ABL, echt: () => { n += 1; return null; } });
    expect([w.daten === KOPIE_ABL, w.echt, w.grund, n]).toEqual([true, false, null, 0]);
  });
  it("contre-épreuve : le relais d'hier (Kopie rendue sur échec) est ROUGE pour cette règle", () => {
    const gestern = ({ fiktiv, echt }) => { try { const d = echt(); return d == null ? { daten: fiktiv(), echt: false, grund: "Echte Daten nicht gelesen" } : { daten: d, echt: true, grund: null }; } catch (e) { return { daten: fiktiv(), echt: false, grund: `Echte Daten nicht gelesen: ${e.message}` }; } };
    expect(ohneKopie(gestern({ fiktiv: () => KOPIE_ABL, echt: () => null }))).toBe(false);
    expect(ohneKopie(gestern({ fiktiv: () => KOPIE_ABL, echt: () => { throw new Error("weg"); } }))).toBe(false);
  });
});
