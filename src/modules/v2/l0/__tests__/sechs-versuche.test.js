// ============================================================
//  V2 · L0 (R-A, 16.12.2026) — LES SIX ESSAIS DU CONCEPT (ch. 03.3), REJOUÉS SUR DONNÉES FICTIVES.
//  concept 3.3 (les six essais de la recette) — rejoués ici ; cité pour le registre (C2-MODELL, 19.12.2026).
//  Pour chaque essai :
//   ① AUS — le VRAI code avec les clés hotfix 1215 éteintes : le défaut d'ORIGINE, ligne citée. Ce n'est PAS l'état de prod :
//      en prod (carte du 16.12 00:37Z) ces clés sont AN, correctif actif ;
//   ② V2/L0 — la règle commune (src/modules/v2/l0) rend le verdict exigé par le concept ;
//   ③ PROD — les mêmes portes, clés AN : le correctif actif donne le même compte que L0.
//  Aucun nom réel (« X », « Y », « Person A (erfunden) »), aucune écriture, aucun réseau. TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { wochePruefen } from "../../../einsatzsteuerung/wochePruefen.js";
import { machbarkeit, ZEILEN_STAND } from "../../../../lib/zwilling/machbarkeit.js";
import { emptyBlock } from "../../../../lib/woche.js";
import { welt as musterstadt } from "../../../../lib/zwilling/__tests__/_musterstadt-welt.js";
import { freieTage } from "../../../zwillingRegler/q2/neueBaustelle.js";
import { bedingungenMessen } from "../../../zwillingRegler/stundenKette.js";
import { zustandKacheln } from "../../../zwillingRegler/leitstand/ausnahmen.js";
import { anteileAusHistorie } from "../../../zwillingRegler/leitstand/kette.js";
import { wirkungGemessen } from "../../../zwillingRegler/q6/wirkung.js";
import { sollMaterialAusText } from "../../../projekte/eingabe.js";
import { schichtSegment, segment } from "../../kern/zeit.js";
import { pruefeVerdikt } from "../../kern/vertrag.js";
import { postenEinmal, gemeinsameTage, naechteDecken, stundenEinmal, wochenPaare, bestandEinmal } from "../regeln.js";
import { personalVerdikt, bettVerdikt, artikelVerdikt } from "../verdikte.js";

const AUS = () => { schalterLeserSetzen(() => ({})); _readFromFuerBank({}); };
const PROD = { "hotfix:machbarkeit_paar_1215": "an", "hotfix:neue_baustelle_paar_1215": "an", "hotfix:stunden_einmal_1215": "an", "hotfix:wirkung_datum_1215": "an", "hotfix:pruefen_statt_verlust_1215": "an" };
const AN = () => { schalterLeserSetzen(() => ({ ...PROD })); _readFromFuerBank({ ...PROD }); };
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });

// ---- une semaine fictive, à la manière du banc hotfix-machbarkeit-paar-1215 ----
const MONTAG = new Date(2026, 9, 12);
const ISO = ["2026-10-12", "2026-10-13", "2026-10-14"];
function kasten(titel, d, uhrzeit, funktionen) {
  const b = emptyBlock();
  b.titles = Array(7).fill(titel);
  b.days[d] = { ...b.days[d], uhrzeit, kunde: "Musterkunde" };
  b.pers = funktionen.map((fn) => { const p = { perDay: Array(7).fill(null).map(() => ({})) }; p.perDay[d] = { funktion: fn, gemeldet: "" }; return p; });
  return b;
}
function woche(kaesten, personen = [{ id: "ma-x", name: "X (erfunden)", scheine: ["SiPo-Schein"] }]) {
  const week = { tag: "12.10-18.10.26", monday: MONTAG.toISOString(), blocks: kaesten };
  return {
    week, weeks: [week], sd: { mitarbeiter: personen.map(({ id, name }) => ({ id, name })) },
    verf: Object.fromEntries(personen.map((p) => [p.id, Object.fromEntries(ISO.map((i) => [i, "ja"]))])), antraege: [],
    dokumente: { maDokumente: [], dokumentTypen: [], schulungen: [], qualis: personen.flatMap((p) => (p.scheine || []).map((n, i) => ({ id: `${p.id}-${i}`, maId: p.id, name: n, ablauf: "2028-01-01" }))) },
    jetzt: "2026-10-01T09:00:00.000Z",
  };
}
const NACHT = schichtSegment("2026-10-12", "22:00", "06:00");
const post = (id, eng, funktion, block = eng, seg = NACHT) => ({ id, engagementId: eng, block, funktion, segment: seg });

// ============================================================
describe("a · ein Agent doppelt gezählt (R01, R37–R39)", () => {
  it("① AUS : wochePruefen.js:127-142 ruft machbarkeit() je Posten (:101) ; machbarkeit.js:511 zählt die Kandidaten je Block → A und B „gedeckt“ mit derselben Person", () => {
    AUS();
    const r = wochePruefen(woche([kasten("A", 0, "22:00-06:00", ["100 SI"]), kasten("B", 0, "22:00-06:00", ["100 SI"])]));
    expect([r.posten, r.luecken]).toEqual([2, 0]);
    expect(r.zeilen.map((z) => z.status)).toEqual([ZEILEN_STAND.GEDECKT, ZEILEN_STAND.GEDECKT]);
  });
  it("② L0 : höchstens 1 von 2 Posten ; Verdikt B „nicht_moeglich“, Team unteilbar", () => {
    const P = [post("A1", "A", "SI"), post("B1", "B", "SI")];
    const r = postenEinmal(P, [{ id: "X", funktionen: ["SI"] }]);
    expect([r.gedeckt, r.fehlen, r.bloeckeImDefizit]).toEqual([1, 1, 1]);
    const v = personalVerdikt({ engagementId: r.offen[0][0], segment: NACHT, posten: P, ergebnis: r, quellen: { wochenplan: "gelesen" } });
    expect(v.zustand).toBe("nicht_moeglich");
    expect(v.fehlend).toEqual([{ funktion: "SI", segment: NACHT, anzahl: 1 }]);
    expect(pruefeVerdikt(v).ok).toBe(true);
  });
  it("② L0 R37 : A verlangt SI, B verlangt SA, ein einziger X mit beiden → 1 fehlt, obwohl jede Funktion für sich gedeckt wäre", () => {
    const r = postenEinmal([post("A1", "A", "SI"), post("B1", "B", "SA")], [{ id: "X", funktionen: ["SI", "SA"] }]);
    expect(r.fehlen).toBe(1);
  });
  // concept 19.3 : l'agent partagé entre deux chantiers est identifié ; même résultat si l'on inverse les chantiers
  it("② L0 R38 : Y nur SI dazu → Y auf A, X auf B ; Reihenfolge der Eingaben egal", () => {
    const P = [post("A1", "A", "SI"), post("B1", "B", "SA")];
    const K = [{ id: "X", funktionen: ["SI", "SA"] }, { id: "Y", funktionen: ["SI"] }];
    for (const [p, k] of [[P, K], [[...P].reverse(), [...K].reverse()]]) {
      const r = postenEinmal(p, k);
      expect(r.fehlen).toBe(0);
      expect(r.zuteilungen.map((z) => [z.postenId, z.ressourceId])).toEqual([["A1", "Y"], ["B1", "X"]]);
    }
  });
  it("② L0 R39 : 3 SI in einem Block und ein Kandidat → 2 fehlen in 1 Block ; auf 3 Blöcke verteilt → 2 fehlen in 2 Blöcken", () => {
    const K = [{ id: "X", funktionen: ["SI"] }];
    const ein = postenEinmal([post("A1", "A", "SI"), post("A2", "A", "SI"), post("A3", "A", "SI")], K);
    expect([ein.fehlen, ein.bloeckeImDefizit]).toEqual([2, 1]);
    const drei = postenEinmal([post("A1", "A", "SI"), post("B1", "B", "SI"), post("C1", "C", "SI")], K);
    expect([drei.fehlen, drei.bloeckeImDefizit]).toEqual([2, 2]);
  });
  it("② L0 : nacheinander ohne Überlappung (22–06 und 06–14) darf dieselbe Person beide tragen — Ruhezeit prüft R-B", () => {
    const r = postenEinmal([post("A1", "A", "SI"), post("B1", "B", "SI", "B", schichtSegment("2026-10-13", "06:00", "14:00"))], [{ id: "X", funktionen: ["SI"] }]);
    expect(r.fehlen).toBe(0);
  });
});

// ============================================================
describe("b · verstreute Tage (R40–R41)", () => {
  // X ist nur montags frei (Di–Fr verplant), Y nur dienstags (Mo, Mi–Fr verplant).
  const plan = [1, 2, 3, 4].map((t) => ({ geplant: true, e: { name: "X (erfunden)", tag: t, funktion: "SI" } }))
    .concat([0, 2, 3, 4].map((t) => ({ geplant: true, e: { name: "Y (erfunden)", tag: t, funktion: "SI" } })));
  it("① AUS : neueBaustelle.js:40-43 summiert freie Tage je Person, :65 deckbar = min(Schichten, frei) → „2 deckbar, Rest 0“", () => {
    AUS();
    const { frei } = freieTage(plan, "SI");
    const schichten = 2 * 1;
    expect(frei).toBe(2);
    expect(Math.min(schichten, frei)).toBe(2);   // neueBaustelle.js:65, mot pour mot, clé AUS
  });
  const TAGE = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"];
  it("② L0 R40 : kein gemeinsamer Tag → 0 von 16 Std. bereit ; 2 Personentage bleiben eine getrennte Angabe", () => {
    const r = gemeinsameTage({ tage: TAGE, personen: 2, stundenJeTag: 8, frei: { X: ["2026-12-14"], Y: ["2026-12-15"] } });
    expect([r.personentage, r.gemeinsam, r.stundenGefragt, r.stundenBereit, r.machbar]).toEqual([2, [], 16, 0, false]);
  });
  it("② L0 R41 : beide montags frei → Montag möglich, 16 Std. ; Projekt nur dienstags → keine Lösung", () => {
    const frei = { X: ["2026-12-14"], Y: ["2026-12-14", "2026-12-15"] };
    expect(gemeinsameTage({ tage: TAGE, personen: 2, frei }).gemeinsam).toEqual(["2026-12-14"]);
    expect(gemeinsameTage({ tage: TAGE, personen: 2, frei }).stundenBereit).toBe(16);
    expect(gemeinsameTage({ tage: ["2026-12-15"], personen: 2, frei }).machbar).toBe(false);
  });
});

// ============================================================
describe("c · eine Nacht bestätigt den ganzen Aufenthalt (R06, R42–R43)", () => {
  it("① AUS : machbarkeit.js:612-615 nimmt jede Buchung, die sich überschneidet ; :616/:620 → „Unterkunft gebucht“, gedeckt", () => {
    AUS();
    const x = musterstadt();
    x.unterkuenfte.entscheidungen[0] = { ...x.unterkuenfte.entscheidungen[0], schritt: "gebucht", von: "2026-10-12", bis: "2026-10-12" };
    const uk = machbarkeit(x).zeilen.find((z) => z.art === "unterkunft");
    expect(uk.status).toBe(ZEILEN_STAND.GEDECKT);
    expect(uk.text).toBe("Unterkunft gebucht");
  });
  const fuenf = { anreise: "2026-10-12", abreise: "2026-10-17" };
  it("② L0 R42 : 1 von 5 Nächten für eine Person, 4 offen ; ein Aufenthalt, der bei Anreise endet, zählt nichts", () => {
    const r = naechteDecken({ ...fuenf, personen: 1 }, [{ id: "b1", anreise: "2026-10-12", abreise: "2026-10-13", betten: 1, belegt: ["X"] }]);
    expect([r.benoetigt, r.gedeckt, r.offen]).toEqual([5, 1, 4]);
    expect(naechteDecken({ ...fuenf, personen: 1 }, [{ id: "b0", anreise: "2026-10-10", abreise: "2026-10-12", betten: 1 }]).gedeckt).toBe(0);
    const v = bettVerdikt({ engagementId: "C", segment: segment(0, 1), ergebnis: r, quellen: { unterkunft: "gelesen" } });
    expect(v.zustand).toBe("zu_bestaetigen");
    expect(v.gruende[0].text).toBe("1 von 5 Personen-Nächten gedeckt, 4 offen. Suche ein Bett über die Links der Unterkunft; Josan bucht nicht selbst.");
  });
  it("② L0 R06 : 4 Personen, 5 Nächte, eine Personen-Nacht belegt → 19 von 20 offen", () => {
    const r = naechteDecken({ ...fuenf, personen: 4 }, [{ id: "b1", anreise: "2026-10-12", abreise: "2026-10-13", betten: 1 }]);
    expect([r.benoetigt, r.gedeckt, r.offen]).toEqual([20, 1, 19]);
  });
  it("② L0 R43 : Stornierung ausgeschlossen ; Zimmer ohne Namen = Kapazität, kein Nachweis ; kein Bett doppelt", () => {
    const r = naechteDecken({ anreise: "2026-10-12", abreise: "2026-10-13", personen: 2 }, [
      { id: "s", anreise: "2026-10-12", abreise: "2026-10-13", betten: 2, storniert: true },
      { id: "z", anreise: "2026-10-12", abreise: "2026-10-13", betten: 1 },
    ]);
    expect([r.gedeckt, r.namentlich, r.offen]).toEqual([1, 0, 1]);
  });
});

// ============================================================
describe("d · 8 Std. werden 16 (R10, R44–R45)", () => {
  const S1 = { sid: "sid-1", baustelle: "Baustelle Nord", iso: "2026-12-16", e: { id: "e1", name: "Person A (erfunden)" }, stunden: 8, geplant: true };
  const UK = { id: "f-u", regel: "unterkunft_fehlt", sid: "sid-1", text: "Unterkunft fehlt", aktion: { view: "unterkunft" } };
  const MAT = { id: "f-m", regel: "material_nicht_bereit", sid: "sid-1", text: "Material nicht bereit", aktion: { view: "material" } };
  it("① AUS : stundenKette.js:307 entdoppelt nur innerhalb einer Bedingung ; ausnahmen.js:103 summiert die Bedingungen → 16 h", () => {
    AUS();
    const k = zustandKacheln({ kette: { luecke: 0, engpass: null, glieder: [] }, bed: bedingungenMessen([UK, MAT], [S1]), aus: [] }).find((x) => x.key === "bedingungen");
    expect([k.wert, k.einheit]).toEqual([16, "h"]);
  });
  const P = [{ id: "p", segment: schichtSegment("2026-12-16", "22:00", "06:00") }];
  it("② L0 R44 : zwei volle Ursachen → 8 Std. bedroht, 2 Blockaden, keine einzelne Aufhebung gewinnt etwas ; beide → 8 Std.", () => {
    const r = stundenEinmal(P, [{ postenId: "p", ursache: "unterkunft" }, { postenId: "p", ursache: "material" }]);
    expect([r.minutenBedroht / 60, r.blockaden, r.jeUrsache.unterkunft / 60, r.jeUrsache.material / 60]).toEqual([8, 2, 8, 8]);
    expect([r.gewinn.unterkunft, r.gewinn.material, r.gewinnAlle / 60]).toEqual([0, 0, 8]);
  });
  it("② L0 R44 : zwei gleiche Meldungen nur Unterkunft → 8 Std., 1 Blockade, Aufhebung gewinnt 8 Std.", () => {
    const r = stundenEinmal(P, [{ postenId: "p", ursache: "unterkunft" }, { postenId: "p", ursache: "unterkunft" }]);
    expect([r.minutenBedroht / 60, r.blockaden, r.gewinn.unterkunft / 60]).toEqual([8, 1, 8]);
  });
  it("② L0 R45 : 22–02 Uhr Unterkunft, 00–06 Uhr Material : teilbar → 8 Std., 2 Std. durch Unterkunft ; unteilbar → 0 Std.", () => {
    const sig = [
      { postenId: "p", ursache: "unterkunft", segment: schichtSegment("2026-12-16", "22:00", "02:00") },
      { postenId: "p", ursache: "material", segment: schichtSegment("2026-12-17", "00:00", "06:00") },
    ];
    const teilbar = stundenEinmal([{ ...P[0], teilbar: true }], sig);
    expect([teilbar.minutenBedroht / 60, teilbar.jeUrsache.unterkunft / 60, teilbar.jeUrsache.material / 60, teilbar.gewinn.unterkunft / 60]).toEqual([8, 4, 6, 2]);
    const fest = stundenEinmal(P, sig);
    expect([fest.minutenBedroht / 60, fest.minutenDirekt / 60, fest.gewinn.unterkunft]).toEqual([8, 8, 0]);
  });
});

// ============================================================
describe("e · fehlende Wochen kehren ein Ergebnis um (R46–R47)", () => {
  const MONTAGE = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"];
  const BEST = [75, 90, 75, 90, 75, null], NACHW = [null, 35, 60, 35, 60, 35];
  const zeilen = MONTAGE.flatMap((m, i) => [{ montag: m, glied: 1, stunden: 100 },
    ...(BEST[i] == null ? [] : [{ montag: m, glied: 3, stunden: BEST[i] }]), ...(NACHW[i] == null ? [] : [{ montag: m, glied: 5, stunden: NACHW[i] }])]);
  it("① AUS : kette.js:311-323 liefert Reihen ohne Montag ; wirkung.js:26 filtert getrennt, :18/:43 richtet am Ende aus → r = +1", () => {
    AUS();
    const anteile = anteileAusHistorie(zeilen);
    expect(anteile[3]).toHaveLength(5);
    expect(anteile[5]).toHaveLength(5);
    const w = wirkungGemessen(anteile, 3, { wirkt: [3, 5] });
    expect(w.gemessen).toBe(true);
    expect(w.wirkt.find((x) => x.nr === 5).r).toBe(1);
  });
  const reihe = (werte) => MONTAGE.map((montag, i) => ({ montag, wert: werte[i] }));
  it("② L0 R46 : nur die 4 gemeinsamen Wochen S2–S5 → r = −1 ; umgekehrte Reihenfolge gleich", () => {
    const r = wochenPaare(reihe(BEST), reihe(NACHW));
    expect([r.n, r.r, r.zustand]).toEqual([4, -1, "gemessen"]);
    expect(r.ausgeschlossen.map((x) => x.grund)).toEqual(["B fehlt", "A fehlt"]);
    expect(wochenPaare([...reihe(BEST)].reverse(), [...reihe(NACHW)].reverse()).r).toBe(-1);
    expect(r.text).toBe("4 gemeinsame Wochen · hängt negativ zusammen · kleine Stichprobe, keine Wirkung belegt");
  });
  it("② L0 R47 : gemessene Null bleibt, Jahr zählt ; 3 Paare werden gemessen (24.12.: kein Minimum von 4 mehr), 1 Paar oder konstante Reihe → nicht messbar", () => {
    const a = [{ montag: "2025-12-15", wert: 1 }, { montag: "2026-12-14", wert: 0 }, { montag: "2026-12-07", wert: 5 }, { montag: "2026-11-30", wert: 7 }];
    const b = [{ montag: "2026-12-14", wert: 3 }, { montag: "2026-12-07", wert: 2 }, { montag: "2026-11-30", wert: 1 }];
    const r = wochenPaare(a, b);
    expect(r.paare.find((p) => p.woche === "2026-W51")).toEqual({ woche: "2026-W51", a: 0, b: 3 });
    expect(r.ausgeschlossen).toEqual([{ woche: "2025-W51", grund: "B fehlt" }]);
    expect([r.zustand, r.n]).toEqual(["gemessen", 3]);
    expect(r.r).toBeLessThan(0);
    const eins = wochenPaare(a.slice(0, 2), b.slice(0, 1));
    expect([eins.zustand, eins.n, eins.r, eins.text]).toEqual(["zu_wenig", 1, null, "1 gemeinsame Woche · ein Zusammenhang zeigt sich erst ab der zweiten Woche"]);
    expect(wochenPaare(reihe([5, 5, 5, 5, 5, 5]), reihe([1, 2, 3, 4, 5, 6])).zustand).toBe("flach");
  });
});

// ============================================================
describe("f · doppelter Bestand (R48)", () => {
  it("① AUS : eingabe.js:25-39 liest zwei Zeilen „Funkgerät: 2“ ; machbarkeit.js:571-590 prüft jede gegen denselben Bestand → gedeckt", () => {
    AUS();
    expect(sollMaterialAusText("Funkgerät: 2, Funkgerät: 2")).toEqual([{ name: "Funkgerät", menge: 2 }, { name: "Funkgerät", menge: 2 }]);
    const x = musterstadt(); x.weeks[0].blocks[0].mat = []; x.auftrag.material = [{ name: "Funkgerät", menge: 2 }, { name: "Funkgerät", menge: 2 }];
    expect(machbarkeit(x).zeilen.find((z) => z.art === "material").status).toBe(ZEILEN_STAND.GEDECKT);
  });
  const N = schichtSegment("2026-10-12", "22:00", "06:00");
  it("② L0 : zwei Zeilen à 2, Bestand 2 → 4 gebraucht, 2 fehlen, Doppelung zu bestätigen", () => {
    const [p] = bestandEinmal(
      [{ zeileId: "z1", artikel: "Funkgerät", ort: "Lager", menge: 2, segment: N }, { zeileId: "z2", artikel: "Funkgerät", ort: "Lager", menge: 2, segment: N }],
      [{ artikel: "Funkgerät", ort: "Lager", menge: 2 }]);
    expect([p.bedarfSpitze, p.verfuegbar, p.fehlt, p.zustand]).toEqual([4, 2, 2, "fehlt"]);
    expect(p.hinweis).toBe("Funkgerät steht mehrfach mit derselben Menge im selben Zeitraum. Bitte bestätige, ob das Absicht ist.");
    const v = artikelVerdikt({ engagementId: "C", segment: N, position: p, quellen: { material: "gelesen" } });
    expect(v.zustand).toBe("zu_bestaetigen");
    expect(v.fehlend).toEqual([{ typ: "artikel", segment: N, anzahl: 2 }]);
  });
  it("② L0 : dieselbe Zeile technisch zweimal übertragen (gleiche ID) → 2 gebraucht, nichts fehlt", () => {
    const z = { zeileId: "z1", artikel: "Funkgerät", ort: "Lager", menge: 2, segment: N };
    const [p] = bestandEinmal([z, { ...z }], [{ artikel: "Funkgerät", ort: "Lager", menge: 2 }]);
    expect([p.bedarfSpitze, p.fehlt, p.hinweis]).toEqual([2, 0, null]);
  });
  it("② L0 : derselbe Bestand an einer anderen Baustelle zur selben Zeit zählt mit ; nacheinander nicht", () => {
    const a = { zeileId: "z1", artikel: "Funkgerät", ort: "Lager", menge: 2, segment: N };
    const anderswo = { artikel: "Funkgerät", ort: "Lager", menge: 1, segment: N };
    expect(bestandEinmal([a], [{ artikel: "Funkgerät", ort: "Lager", menge: 2 }], [anderswo])[0].fehlt).toBe(1);
    const spaeter = { ...anderswo, segment: schichtSegment("2026-10-13", "08:00", "16:00") };
    expect(bestandEinmal([a], [{ artikel: "Funkgerät", ort: "Lager", menge: 2 }], [spaeter])[0].fehlt).toBe(0);
  });
});

// ============================================================
describe("③ état prod (clés hotfix 1215 AN) : le correctif actif rejoint L0", () => {
  it("a : wochePruefen → 1 Lücke, comme postenEinmal", () => {
    AN();
    const r = wochePruefen(woche([kasten("A", 0, "22:00-06:00", ["100 SI"]), kasten("B", 0, "22:00-06:00", ["100 SI"])]));
    expect(r.luecken).toBe(postenEinmal([post("A1", "A", "SI"), post("B1", "B", "SI")], [{ id: "X", funktionen: ["SI"] }]).fehlen);
  });
  it("c : 1 nuit sur 5 n'est plus « gebucht »", () => {
    AN();
    const x = musterstadt();
    x.unterkuenfte.entscheidungen[0] = { ...x.unterkuenfte.entscheidungen[0], schritt: "gebucht", von: "2026-10-12", bis: "2026-10-12" };
    expect(machbarkeit(x).zeilen.find((z) => z.art === "unterkunft").status).not.toBe(ZEILEN_STAND.GEDECKT);
  });
  it("d : la tuile « Bedingungen » dit 8 h, comme stundenEinmal", () => {
    AN();
    const S1 = { sid: "sid-1", baustelle: "Baustelle Nord", iso: "2026-12-16", e: { id: "e1", name: "Person A (erfunden)" }, stunden: 8, geplant: true };
    const f = (id, regel, view) => ({ id, regel, sid: "sid-1", text: regel, aktion: { view } });
    const k = zustandKacheln({ kette: { luecke: 0, engpass: null, glieder: [] }, bed: bedingungenMessen([f("f-u", "unterkunft_fehlt", "unterkunft"), f("f-m", "material_nicht_bereit", "material")], [S1]), aus: [] }).find((x) => x.key === "bedingungen");
    expect(k.wert).toBe(stundenEinmal([{ id: "p", segment: schichtSegment("2026-12-16", "22:00", "06:00") }], [{ postenId: "p", ursache: "u" }, { postenId: "p", ursache: "m" }]).minutenBedroht / 60);
  });
  it("f : Funkgerät 2 + 2 pour 2 en stock n'est plus couvert", () => {
    AN();
    const x = musterstadt(); x.weeks[0].blocks[0].mat = []; x.auftrag.material = [{ name: "Funkgerät", menge: 2 }, { name: "Funkgerät", menge: 2 }];
    expect(machbarkeit(x).zeilen.find((z) => z.art === "material").status).not.toBe(ZEILEN_STAND.GEDECKT);
  });
});
