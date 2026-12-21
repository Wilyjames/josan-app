// ============================================================
//  I149e (C1, BILAN-GETESTET) — concept 7.2 (construction d'une solution) et concept 7.5 (degré de certitude) sur les
//  DONNÉES RÉELLES (clé concept:v2_echte_daten_1217 AN ; clés concept:v2_faisable_1219 et concept:v2_antwort_1219 AN).
//  Chaîne : relais anschluss/appStand.js → lecteur réel anschluss/lesen.js `anschlussLesen` (→ personal/lesen/quellen.js)
//  → `welt` passée comme état de référence (paramètre « source » `referenz`) à la porte szenario/anfrageTor.js `anfrage`.
//  Données « réelles » simulées dans le relais : KW52, mardi 22.12., chantier protégé Q4 05:30–15:00 (100 + 200) ;
//  ma-5841, ma-5842 (100), ma-5843 (200). Demande nouvelle N-5840 (100, même créneau). Kopie : l'Übung fictive de l'écran
//  choix (ansicht/choix/choixWelt.js `gewissheitTafel`, monde kriseWelt du 14.12.).
//  REPLI KOPIE (rapport I149e) : l'écran choix n'a AUCUNE entrée réelle — choixWelt.js:31 `const w = kriseWelt();`
//  (et :72 `abwaegungsWelt()`), raccordé sous le Vergleich réel (V2Vergleich.jsx:67). Ce banc ne le masque pas : il
//  joue le moteur par sa porte ; l'écran reste à brancher.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, appStandTeilMelden, appStand, _appStandLeeren } from "../../anschluss/appStand.js";
import { anschlussLesen } from "../../anschluss/lesen.js";
import { anfrage } from "../anfrageTor.js";
import { gewissheitTafel } from "../../ansicht/choix/choixWelt.js";
import { schichtSegment } from "../../kern/index.js";

const ECHT = "concept:v2_echte_daten_1217";
const karte = (extra = {}) => schalterLeserSetzen(() => ({ [ECHT]: "an", "concept:v2_faisable_1219": "an", "concept:v2_antwort_1219": "an", ...extra }));

const TAG = "2026-12-22";
const BESTAND = "KW52-2026|0|1";
const S = schichtSegment(TAG, "05:30", "15:00");
const PERIODE = { von: S.von, bis: S.bis };
const N = (extra = {}) => ({ engagementId: "N-5840", baustelle: "N-5840", segment: { ...PERIODE }, posten: [{ funktion: "100", anzahl: 1, pflicht: true }], ...extra });
const IDS = ["ma-5841", "ma-5842", "ma-5843"];
const woche = () => {
  const days = Array.from({ length: 7 }, () => ({})); days[1] = { uhrzeit: "05:30-15:00" };
  const titles = Array(7).fill(""); titles[1] = "Q4";
  return { tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z",
    blocks: [{ titles, days, soll: [{ funktion: "100 SI", anzahl: 1 }, { funktion: "200 HELFER", anzahl: 1 }], pers: [] }] };
};
const richter = {
  qualifikationFuer: (q, n, f, d, maId) => (q.some((x) => x.maId === maId && x.funktion === f) ? "ja" : "fehlt"),
  abwesenheitAm: () => null, schulungAm: () => null, maPlanbar: () => ({ planbar: true }),
};
function relais() {
  appStandMelden({
    weeks: [woche()], week: null, antraege: [],
    sd: { mitarbeiter: IDS.map((id, i) => ({ id, kuerzel: `KF${i + 1}` })) },
    verf: Object.fromEntries(IDS.map((id) => [id, { [TAG]: "ja" }])),
    qualis: [{ maId: "ma-5841", funktion: "100" }, { maId: "ma-5842", funktion: "100" }, { maId: "ma-5843", funktion: "200" }],
  });
  appStandTeilMelden({ maDokumente: [], dokumentTypen: [], schulungen: [] });
}
const welt = () => anschlussLesen(appStand() || {}, { von: TAG, bis: TAG, richter }).welt;
const frage = (neu = N(), domaenen = []) => { const w = welt(); return anfrage({ referenz: w, geschuetzt: w.engagements.map((e) => e.engagementId), neu: [neu], periode: PERIODE, regeln: { domaenen } }); };
const ECHT_ABDECKUNG = "Neu: 9,5 Std. bereit, 0 Std. unter Bedingungen von 9,5 Std. · Bestand: 19 Std. bereit, 0 Std. unter Bedingungen von 19 Std.";

beforeEach(() => { _appStandLeeren(); karte(); });
afterEach(() => { _appStandLeeren(); schalterLeserSetzen(null); });

describe("concept 7.2 · scène réelle (concept:v2_echte_daten_1217 an) — les neuf étapes sur le plan lu", () => {
  it("① l'état figé porte les sources réelles lues ; ③ le besoin développé ; ④ l'existant réel est protégé", () => {
    relais();
    const r = frage();
    expect(r.schritte.map((s) => s.nr)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(r.schritte[0].ergebnis.quellen).toEqual({ Wochenplan: "gelesen", Stammdaten: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: "gelesen" });
    expect(r.schritte[2].ergebnis.bedarf).toEqual([{ engagementId: "N-5840", posten: 1, pflicht: 1, funktionen: ["100"], teilbar: false, fahrzeug: false, bett: false, material: 0 }]);
    expect(r.schritte[3].ergebnis.geschuetzt).toEqual([BESTAND]);
  });
  it("⑧ ⑨ un plan réalisable chiffré sur les vraies valeurs (9,5 Std. neuf, 19 Std. d'existant), sur copie", () => {
    relais();
    const r = frage();
    expect(r.antwort).toBe("plaene");
    expect(r.plaene.map((p) => [p.name, p.abdeckung.text])).toEqual([["Plan ohne Änderung", ECHT_ABDECKUNG]]);
    expect(r.lokal).toEqual([{ engagementId: "N-5840", lokal: "bereit", gemeinsam: "bereit", text: "Lokal einsetzbar: bereit · mit der ganzen Woche vereinbar: bereit" }]);
    expect(r.geltung.text).toMatch(/^Gültig für 2026-12-22 bis 2026-12-22 \(Fenster ±11 Std\.\), 2 Engagements/);
    expect(r.kopie).toBe(true); expect(r.schreibt).toBe(false);
  });
});

describe("concept 7.5 · scène réelle — niveau 2 « sous conditions » sur le plan lu", () => {
  it("une demande en 200 (ma-5843 tient Q4 protégé ; ma-5841/5842 sans titre 200 = « à confirmer ») : niveau 2, 0 Std. comptée sûre", () => {
    relais();
    const r = frage(N({ posten: [{ funktion: "200", anzahl: 1, pflicht: true }] }));
    expect(r.antwort).toBe("plaene");
    expect(r.gewissheit).toMatchObject({ fall: "bedingt", stufe: 2, stufeText: "Unter Bedingungen", fuerNaechsteStufe: ["N-5840: Personal bis 2026-12-22 bestätigen"] });
    expect(r.gewissheit.text).toBe("Möglich, wenn bestätigt ist: N-5840: Personal bis 2026-12-22. Annahmen verbrauchen keine echte Ressource.");
    expect(r.plaene[0].abdeckung).toMatchObject({ minutenBereit: 0, minutenBedingt: 570, bestandBereit: 1140 });
    expect(r.plaene[0].verletzt).toEqual([]);
  });
});

describe("concept 7.5 · scène réelle — le degré de certitude dit les versions lues", () => {
  it("niveau 3 « Geprüft », avec les sources réelles et la prochaine échéance (22.12.)", () => {
    relais();
    const g = frage().gewissheit;
    expect(g).toMatchObject({ fall: "bereit_geprueft", stufe: 3, stufeText: "Geprüft", fuerNaechsteStufe: [], optimal: false });
    expect(g.text).toMatch(/^Eine gemeinsame Lösung ist geprüft\. Alle Pflichtbestätigungen liegen vor\. Gelesene Stände: Abwesenheiten, Qualifikationen, Stammdaten, Wochenplan, Stand [0-9a-f]{16}\. Nächste Prüfung: 2026-12-22\.$/);
  });
});

describe("concept 7.2 / 7.5 · scène « source manquante » — « nicht gelesen », jamais l'exemple", () => {
  it("Fuhrpark demandé mais non déposé : niveau 1, « Fahrzeuge nicht gelesen » dans le domaine de validité, jamais « bereit »", () => {
    relais();
    const r = frage(N({ fahrzeug: {} }), ["fahrzeug"]);
    expect(r.antwort).toBe("unvollstaendig");
    expect(r.gewissheit).toMatchObject({ fall: "quellen_fehlen", stufe: 1 });
    expect(r.gewissheit.text).toContain("Fahrzeuge");
    expect(r.geltung.nichtGeprueft).toContain("Fahrzeuge");
    expect(r.geltung.text).toContain("nicht gelesen: ");
    expect(r.lokal[0].gemeinsam).not.toBe("bereit");
  });
  it("rien déposé par le relais : niveau 1, chaque source personnel « nicht gelesen », 0 plan, aucune valeur de la Kopie", () => {
    const r = frage();
    expect(appStand()).toBeNull();
    expect(r.antwort).toBe("unvollstaendig");
    expect(r.gewissheit.stufe).toBe(1);
    expect(r.schritte[0].ergebnis.quellen).toEqual({ Wochenplan: "nicht gelesen", Stammdaten: "nicht gelesen", Qualifikationen: "nicht gelesen", Abwesenheiten: "nicht gelesen" });
    expect(r.plaene).toEqual([]);
    const t = JSON.stringify(r);
    for (const x of [...IDS, BESTAND, '"R-A"', '"S1"', "V-L", "Testdaten"]) expect(t).not.toContain(x);
  });
  it("clé echte_daten aus : le relais ne dépose rien, la réponse reste « unvollstaendig » (aucune copie à la place)", () => {
    karte({ [ECHT]: "aus" });
    relais();
    expect(appStand()).toBeNull();
    expect(frage().antwort).toBe("unvollstaendig");
  });
});

describe("concept 7.2 / 7.5 · contre-épreuve — la Kopie forcée (Übung de l'écran choix) ne passe pas l'assertion réelle", () => {
  it("Kopie ≠ réel ; aucune valeur réelle dans la Kopie", () => {
    relais();
    const reel = frage();
    const k = gewissheitTafel();
    expect(k.gewissheit.text).not.toBe(reel.gewissheit.text);
    expect(k.bester && k.bester.abdeckung).not.toBe(ECHT_ABDECKUNG);
    expect(k.geltung).not.toBe(reel.geltung.text);
    const t = JSON.stringify(k);
    for (const x of [...IDS, "N-5840", BESTAND, "2026-12-22", "9,5 Std."]) expect(t).not.toContain(x);
  });
});
