// ============================================================
//  I149e (C1, BILAN-GETESTET) — concept 7.7 (nouveau chantier et comparaison A/B) sur les DONNÉES RÉELLES
//  (clé concept:v2_echte_daten_1217 AN ; clés concept:v2_equipe_1219 et concept:v2_szenario_1216 AN).
//  Chaîne : relais anschluss/appStand.js → lecteur réel anschluss/lesen.js `anschlussLesen` → portes szenario/index.js
//  (`neueBaustelle`, `termineAusFenster`), szenario/equipe.js (`aenderungBeziffern`, `annahmenAB`) et personal/equipe.js
//  (`teamPruefen`, preuve d'équipe 7.6 réutilisée par 7.7).
//  Données « réelles » simulées dans le relais : KW52 ; Q6 lundi 21.12. (200), Q5 mardi 22.12. (100), 05:30–15:00 ;
//  ma-5851 (100), ma-5852 (100, « nein » le 22.12.), ma-5853 (200, « nein » le 22.12.). Chantier nouveau NB-5850
//  (100 + 200, 19 Std.) testé mardi 22.12. et mercredi 23.12. Kopie : le monde fictif du ch. 09 (_welt09.js, 14.12.).
//  CONSTATS (rapport I149e, non masqués) — scène « source manquante », les TEXTES des moteurs ne disent pas
//  « nicht gelesen » (seuls les verdicts le portent) : neueBaustelle.js:87 « 0 Std. von 19 Std. möglich; zuerst fehlt… »,
//  aenderung.js:67 « … möglich …, unter Bedingung: Zusage der Verstärkung fehlt. », teamNachweis.js:150
//  « Vollständig gesucht: alle Posten sind gemeinsam besetzbar. » sur 0 poste lu.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, appStandTeilMelden, appStand, _appStandLeeren } from "../../anschluss/appStand.js";
import { anschlussLesen } from "../../anschluss/lesen.js";
import { neueBaustelle, termineAusFenster } from "../index.js";
import { aenderungBeziffern, annahmenAB } from "../equipe.js";
import { teamPruefen } from "../../personal/equipe.js";
import { neueBaustellePruefen } from "../neueBaustelle.js";
import { welt09 } from "./_welt09.js";

const ECHT = "concept:v2_echte_daten_1217";
const karte = (extra = {}) => schalterLeserSetzen(() => ({ [ECHT]: "an", "concept:v2_equipe_1219": "an", "concept:v2_szenario_1216": "an", ...extra }));

const MO = "2026-12-21", DI = "2026-12-22", MI = "2026-12-23";
const IDS = ["ma-5851", "ma-5852", "ma-5853"];
const kasten = (tag, titel, funktion) => {
  const days = Array.from({ length: 7 }, () => ({})); days[tag] = { uhrzeit: "05:30-15:00" };
  const titles = Array(7).fill(""); titles[tag] = titel;
  return { titles, days, soll: [{ funktion, anzahl: 1 }], pers: [] };
};
const woche = () => ({ tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z", blocks: [kasten(1, "Q5", "100 SI"), kasten(0, "Q6", "200 HELFER")] });
const richter = {
  qualifikationFuer: (q, n, f, d, maId) => (q.some((x) => x.maId === maId && x.funktion === f) ? "ja" : "fehlt"),
  abwesenheitAm: () => null, schulungAm: () => null, maPlanbar: () => ({ planbar: true }),
};
function relais() {
  appStandMelden({
    weeks: [woche()], week: null, antraege: [],
    sd: { mitarbeiter: IDS.map((id, i) => ({ id, kuerzel: `KB${i + 1}` })) },
    verf: { "ma-5851": { [MO]: "ja", [DI]: "ja", [MI]: "ja" }, "ma-5852": { [MO]: "ja", [DI]: "nein", [MI]: "ja" }, "ma-5853": { [MO]: "ja", [DI]: "nein", [MI]: "ja" } },
    qualis: [{ maId: "ma-5851", funktion: "100" }, { maId: "ma-5852", funktion: "100" }, { maId: "ma-5853", funktion: "200" }],
  });
  appStandTeilMelden({ maDokumente: [], dokumentTypen: [], schulungen: [] });
}
const lesen = () => anschlussLesen(appStand() || {}, { von: MO, bis: MI, richter });
const VORLAGE = { engagementId: "NB-5850", baustelle: "NB-5850", posten: [{ funktion: "100", anzahl: 1, pflicht: true }, { funktion: "200", anzahl: 1, pflicht: true }] };
const termine = () => termineAusFenster(DI, MI, "05:30", "15:00");
const TEXT_DI = "2026-12-22: kein vollständiger Einsatz – 0 Std. von 19 Std. möglich; zuerst fehlt 1 × 100.";
const TEXT_MI = "2026-12-23: 19 Std. bereit, 0 Std. unter Bedingungen, von 19 Std..";

beforeEach(() => { _appStandLeeren(); karte(); });
afterEach(() => { _appStandLeeren(); schalterLeserSetzen(null); });

describe("concept 7.7 · scène réelle (concept:v2_echte_daten_1217 an) — date négociable sur le plan lu", () => {
  it("toutes les sources personnel lues ; les deux départs testés sur la vraie équipe", () => {
    relais();
    const l = lesen();
    expect(Object.values(l.welt.personal.quellen).every((q) => q === "gelesen")).toBe(true);
    const r = neueBaustelle(l.welt, VORLAGE, termine());
    expect(r.spalten.map((s) => [s.tag, s.zustand, s.text])).toEqual([
      [DI, "nicht_moeglich", TEXT_DI],
      [MI, "bereit", TEXT_MI],
    ]);
    expect(r.moeglicheTermine).toEqual([MI]);
    expect(r.kopie).toBe(true); expect(r.schreibt).toBe(false);
  });
  it("variante sans solution : la modification chiffrée (renfort 1 × 100, 1 × 200 → 19 Std.) et l'autre date réelle (23.12.)", () => {
    relais();
    const [di, mi] = aenderungBeziffern(lesen().welt, VORLAGE, termine()).spalten;
    expect(di.vorschlag.verstaerkung).toMatchObject({ funktionen: { 100: 1, 200: 1 }, reicht: true, minutenNachher: { bereit: 0, bedingt: 1140 } });
    expect(di.text).toBe("Mit Verstärkung 1 × 100, 1 × 200 am 2026-12-22: 19 Std. von 19 Std. möglich (vorher 0 Std.), unter Bedingung: Zusage der Verstärkung fehlt. "
      + "Geschützte Einsätze bleiben unverändert. Anderer Termin: 2026-12-23 ist möglich (19 Std. bereit, 0 Std. unter Bedingungen, von 19 Std.). "
      + "Teilung des Teams nicht vorgeschlagen: keine Projektregel erlaubt sie.");
    expect(mi.vorschlag).toBeNull();
  });
  it("A/B sur la même base réelle : hypothèses lisibles, deux variantes différentes", () => {
    relais();
    const [di, mi] = termine();
    const r = annahmenAB(lesen().welt,
      { name: "A", plusEngagements: [{ ...VORLAGE, engagementId: "NB-5850@MI", segment: mi }] },
      { name: "B", plusEngagements: [{ ...VORLAGE, engagementId: "NB-5850@DI", segment: di }] });
    expect(r.annahmen).toEqual({ a: ["+ Einsatz NB-5850@MI am 2026-12-23"], b: ["+ Einsatz NB-5850@DI am 2026-12-22"] });
    expect(r.gleich).toBe(false);
    expect(r.unterschiede).toEqual([{ engagementId: "NB-5850@DI", a: "—", b: "nicht_moeglich" }, { engagementId: "NB-5850@MI", a: "bereit", b: "—" }]);
    expect(r.text).toContain("A: 38 Std. bereit, 0 Std. unter Bedingungen, 0 Std. nicht möglich (von 38 Std.). B: 19 Std. bereit, 0 Std. unter Bedingungen, 19 Std. nicht möglich (von 38 Std.).");
    // CONSTAT (rapport I149e) : Q5 et Q6, protégés au lecteur du plan (planLesen `geschuetzt`), arrivent ici sans
    // protection — anschluss/lesen.js:126 ne recopie pas `geschuetzt` dans `welt.engagements`.
  });
  it("preuve d'équipe le 22.12. : trois postes simultanés, une seule personne admissible (KB1)", () => {
    relais();
    const l = lesen();
    const [di] = termine();
    const r = teamPruefen({ ...l.eingabe, bedarfe: [...l.eingabe.bedarfe, { engagementId: "NB-5850@DI", baustelle: "NB-5850", segment: di, posten: VORLAGE.posten }] });
    expect(r.text).toContain("zulässig ist nur 1 verschiedene Person (KB1): mindestens 2 Posten bleiben offen.");
    expect(r.text).not.toMatch(/\d ?h\b/);
  });
});

describe("concept 7.7 · scène « source manquante » — « nicht gelesen », jamais l'exemple", () => {
  it("rien déposé : chaque verdict du chantier porte « Wochenplan nicht gelesen » ; aucun départ « bereit »", () => {
    const l = lesen();
    expect(appStand()).toBeNull();
    expect(Object.values(l.welt.personal.quellen).every((q) => q === "nicht gelesen")).toBe(true);
    const r = neueBaustelle(l.welt, VORLAGE, termine());
    expect(r.moeglicheTermine).toEqual([]);
    for (const s of r.spalten) {
      expect(s.zustand).not.toBe("bereit");
      const gr = s.ergebnis.jeEngagement.flatMap((x) => x.domaene.personal.gruende);
      expect(gr.find((g) => g.code === "DATEN_FEHLEN").text).toContain("Wochenplan nicht gelesen");
    }
  });
  it("rien déposé : le renfort fictif ne rend jamais un départ « bereit » ; aucune personne ni valeur de la Kopie", () => {
    const r = aenderungBeziffern(lesen().welt, VORLAGE, termine());
    for (const s of r.spalten) {
      expect(s.zustand).not.toBe("bereit");
      expect(s.vorschlag.verstaerkung.zustand).not.toBe("bereit");
      expect(s.vorschlag.verstaerkung.minutenNachher.bereit).toBe(0);
    }
    const t = JSON.stringify(r);
    for (const x of [...IDS, "KB1", '"R-A"', '"S1"', "Testdaten"]) expect(t).not.toContain(x);
  });
  it("clé echte_daten aus : le relais ne dépose rien, aucune copie ne prend la place", () => {
    karte({ [ECHT]: "aus" });
    relais();
    expect(appStand()).toBeNull();
    expect(JSON.stringify(neueBaustelle(lesen().welt, VORLAGE, termine()))).not.toContain("ma-585");
  });
});

describe("concept 7.7 · contre-épreuve — la Kopie forcée (monde fictif ch. 09) ne passe pas l'assertion réelle", () => {
  it("Kopie ≠ réel ; aucune valeur réelle dans la Kopie", () => {
    relais();
    const reel = neueBaustelle(lesen().welt, VORLAGE, termine());
    const k = neueBaustellePruefen(welt09(), VORLAGE, termine());
    expect(k.spalten.map((s) => s.text)).not.toEqual([TEXT_DI, TEXT_MI]);
    expect(k.moeglicheTermine).not.toEqual(reel.moeglicheTermine);
    const t = JSON.stringify(k);
    for (const x of [...IDS, "KB1", "Q5", "Q6"]) expect(t).not.toContain(x);
  });
});
