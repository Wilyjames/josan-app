// §9 de bout en bout sur les VRAIS moteurs V2 (personnel R-B, véhicules/lits/matériel R-C, coûts et reprise T-C).
// Monde et prix FICTIFS (« Testdaten »), voir _welt09.js.
import { describe, it, expect } from "vitest";
import { kriseVerstehen, guenstigsterPlan, planBild, planeVergleichen, stresstest, expositionPruefen, chronik, entscheidungsBild, ablehnen, mitOptionen } from "../krise.js";
import { gesamtPruefen } from "../gesamt.js";
import { welt09, OPTIONEN, PLAENE } from "./_welt09.js";

const T = (id, betrag) => ({ id, betrag, quelle: "Testdaten" });
const plaene = (welt, opt = OPTIONEN, ohne = []) => Object.entries(PLAENE).map(([id, p]) => planBild(id, guenstigsterPlan(welt, { ...p, optionen: opt.filter((o) => !ohne.includes(o.id)) }), p.engagements));

describe("R-B v2 · §9.1–9.2 état de départ et ce que comprend le moteur", () => {
  it("32 Std. fermes, 48 Std. étudiées, 5 affectations (40 Std.) mais 2 équipes : A ou B reste découvert", () => {
    const k = kriseVerstehen(welt09(), { fest: ["A", "B"], neu: ["C"] });
    expect(k.festMinuten).toBe(32 * 60);
    expect(k.studiertMinuten).toBe(48 * 60);
    expect(k.postenBesetzbar).toBe(5);
    expect(k.individuellMinuten).toBe(40 * 60);
    expect(k.teamsVollstaendig).toBe(2);
    expect(k.festUngedeckt).toHaveLength(1);
    expect(k.blockiert[0]).toMatchObject({ fehlt: "1 × SI", teamStunden: "16 Std." });
    expect(k.text).toMatch(/40 Std\. Einzelbesetzungen sind weder 40 Std\. einsatzbereiter Dienst noch eine Zusage für C\.$/);
  });
});

describe("R-B v2 · §9.3 trois plans", () => {
  const p = plaene(welt09());
  const v = planeVergleichen(p, { referenz: "P0" });
  const z = Object.fromEntries(v.zeilen.map((x) => [x.id, x]));
  it("P0 320 €, P1 465 € (+145), P2 545 € (+225) ; le surcoût de C n'impute pas deux fois les 320 €", () => {
    expect([z.P0.kosten, z.P1.kosten, z.P2.kosten]).toEqual([320, 465, 545]);
    expect([z.P0.gegenReferenz, z.P1.gegenReferenz, z.P2.gegenReferenz]).toEqual([0, 145, 225]);
    expect(z.P0.optionen).toEqual(["E-A"]);
    expect(z.P1.optionen).toEqual(["Bett-C", "E-A", "V-L"]);
    expect(z.P2.optionen).toEqual(["Bett-C", "E-B", "V-L"]);
  });
  it("équipes et véhicules du tableau 9.3 ; volume potentiel 32 / 48 / 48 Std. si confirmé ; risques nommés", () => {
    expect(z.P1.teams).toEqual({ A: ["R-A", "E-A"], B: ["R-B", "S1"], C: ["R-C", "S2"] });
    expect(z.P2.teams.A).toEqual(["R-A", "S1"]); expect(z.P2.teams.B).toEqual(["R-B", "E-B"]);
    expect(z.P1.fahrzeuge).toEqual({ A: "V-A", B: "V-R", C: "V-L" });
    expect(z.P0.fahrzeuge).toEqual({ A: "V-A", B: "V-R" });
    expect([z.P0.volumenMinuten, z.P1.volumenMinuten, z.P2.volumenMinuten]).toEqual([1920, 2880, 2880]);
    expect(z.P0.risiken).toEqual(["A:personal"]);                                     // E-A doit confirmer
    expect(z.P1.risiken).toEqual(expect.arrayContaining(["A:personal", "C:fahrzeug", "C:bett"]));
    expect(v.doppelt).toEqual([]);
  });
});

describe("R-B v2 · §9.4 épreuve de résistance", () => {
  const w = welt09();
  const vorher = planeVergleichen(plaene(w), { referenz: "P0" });
  const lauf = (st) => stresstest(w, { optionen: OPTIONEN, plaene: PLAENE, referenz: "P0", vorher }, st);
  const z = (r) => Object.fromEntries(r.vergleich.zeilen.map((x) => [x.id, x]));
  it("E-A se retire : P0 et P1 périmés, protéger A+B coûte 400 € ; P2 545 € = +145 € sur la nouvelle référence", () => {
    const r = lauf({ id: "ea-weg", ohneOptionen: ["E-A"] });
    expect(r.veraltet).toEqual(["P0", "P1"]);
    expect(z(r).P0.kosten).toBe(400);
    expect(z(r).P2.gegenReferenz).toBe(145);
  });
  it("la location disparaît : P1 et P2 inapplicables, V-R reste à B", () => {
    const r = lauf({ id: "vl-weg", ohneOptionen: ["V-L"] });
    expect(z(r).P1.anwendbar).toBe(false); expect(z(r).P2.anwendbar).toBe(false);
    expect(z(r).P0.fahrzeuge.B).toBe("V-R");
  });
  it("S1 indisponible : A+B 720 € de renforts ; avec C, location et lit : 865 €", () => {
    const r = lauf({ id: "s1-weg", ohneRessourcen: ["S1"] });
    expect(z(r).P0.kosten).toBe(720); expect(z(r).P1.kosten).toBe(865);
  });
  it("V-R indisponible : B n'a plus de solution, V-L n'est admissible que pour C", () => {
    const r = lauf({ id: "vr-weg", ohneFahrzeuge: ["V-R"] });
    expect(z(r).P0.anwendbar).toBe(false);
    const x = mitOptionen(w, OPTIONEN.filter((o) => o.id !== "E-B"));
    x.fahrzeug.fahrzeuge = x.fahrzeug.fahrzeuge.filter((f) => f.id !== "V-R");
    const g = gesamtPruefen(x);
    expect(g.jeEngagement.find((e) => e.engagementId === "B").domaene.fahrzeug.zustand).toBe("nicht_moeglich");
    expect(g.jeEngagement.find((e) => e.engagementId === "C").domaene.fahrzeug.fahrzeugId).toBe("V-L");
  });
  it("lit et équipement manquent ensemble sur C : 16 Std. exposées une fois, 0 Std. par une seule mesure", () => {
    const mit = welt09({ material: true });
    const basis = mitOptionen(mit, OPTIONEN.filter((o) => ["E-A", "V-L"].includes(o.id)));
    const e = expositionPruefen(basis, "C", [OPTIONEN.find((o) => o.id === "Bett-C"), { id: "Material-C", aendern: (x) => { x.material.artikel[0].imLager = 1; } }]);
    expect(e.vorher).toMatchObject({ betroffen: 960, ursachen: 2 });
    expect(e.einzeln.map((x) => x.betroffen)).toEqual([960, 960]);
    expect(e.zusammen.betroffen).toBe(0);
    expect(e.text).toBe("16 Std. betroffen · 2 Ursachen · 0 Std. durch eine einzelne Maßnahme · 16 Std. wenn alle behoben sind");
  });
  it("C refusé : seules ses dépendances provisoires tombent, A+B gardés, la dépense engagée signalée", () => {
    const p1 = guenstigsterPlan(w, { ...PLAENE.P1, optionen: OPTIONEN });
    const r = ablehnen({ zuteilungen: p1.ergebnis.zuteilungen }, "C", { gebucht: ["V-L"], ressourcen: [{ id: "V-L", eigenschaften: { preis: { betrag: 90, quelle: "Testdaten" } } }] });
    expect(r.erhalten).toEqual(["A", "B"]);
    expect(r.freigegeben).toEqual(expect.arrayContaining(["R-C", "S2", "V-L"]));
    expect(r.bereitsAusgegeben[0].ressourceId).toBe("V-L");
  });
});

describe("R-B v2 · §9.5 chronologie et §9.6 écran de 16 h 40", () => {
  const P1 = { id: "P1", posten: [T("E-A", 320), T("V-L", 90), T("Bett-C", 55)], referenz: [T("E-A", 320)], initial: [T("E-A", 320), T("V-L", 90), T("Bett-C", 55)],
    mandat: { betrag: 470, quelle: "Testdaten" }, minuten: { A: 960, B: 960, C: 960 } };
  const ereignisse = (storno) => [
    { zeit: "16:00", art: "stoerungen" }, { zeit: "16:02", art: "varianten" }, { zeit: "16:12", art: "entscheidung" },
    { zeit: "16:20", art: "bestaetigt", option: "E-A" },
    { zeit: "16:25", art: "bestaetigt", option: "V-L", storno }, { zeit: "16:25", art: "gescheitert", option: "Bett-C" },
    { zeit: "16:40", art: "angebot", option: "Bett-C", betrag: 70, quelle: "Testdaten" },
    { zeit: "17:00", art: "alle_bestaetigt" },
    { zeit: "Di", art: "ergebnis", nachgewiesen: { A: true, B: true, C: false } },
  ];
  it("16 h 25 : état partiel visible, location gardée, lit à reprendre (aucune double location)", () => {
    const v = chronik(P1, ereignisse({ id: "V-L-Storno", betrag: 0, quelle: "Testdaten" }));
    const s = v.find((x) => x.zeit === "16:25" && x.art === "gescheitert");
    expect(s.teil).toBe("teilweise");
    expect(s.erhalten).toEqual(["E-A", "V-L"]);
    expect(s.gescheitert).toEqual(["Bett-C"]);
    expect(s.reprise[0].schritt).toBe("Bett-C");
  });
  it("16 h 40 : P1 à 480 € (+160 sur le plan sans C, +15 sur la décision), mandat 470 dépassé de 10 €, repli 320 € / 410 €, 160 € / 70 € évitables", () => {
    const gratis = chronik(P1, ereignisse({ id: "V-L-Storno", betrag: 0, quelle: "Testdaten" })).find((x) => x.zeit === "16:40");
    expect(gratis.kosten.plan.bekannt).toBe(480);
    expect(gratis.kosten.gegenInitialEntscheidung).toBe(160);
    expect(gratis.kosten.erhoehung).toBe(15);
    expect(gratis.kosten.mandat).toMatchObject({ betrag: 470, ueberschritten: true, um: 10, neueFreigabeNoetig: true });
    expect(gratis.kosten.rueckzugJetzt).toBe(320); expect(gratis.kosten.vermeidbarJetzt).toBe(160);
    const faellig = chronik(P1, ereignisse({ id: "V-L-Storno", betrag: 90, quelle: "Testdaten" })).find((x) => x.zeit === "16:40");
    expect(faellig.kosten.rueckzugJetzt).toBe(410); expect(faellig.kosten.vermeidbarJetzt).toBe(70);
    const unbekannt = chronik(P1, ereignisse({ id: "V-L-Storno" })).find((x) => x.zeit === "16:40");
    expect(unbekannt.kosten.rueckzugJetzt).toBeNull();                    // frais de sortie inconnus : jamais un faux 0
    const bild = entscheidungsBild(unbekannt, { geschuetzt: ["A", "B"], neu: "C", alternative: { id: "P2", kosten: 560 } });
    expect(bild.titel).toBe("A und B bleiben geschützt. Für C fehlt noch: Bett-C und eine neue Freigabe.");
    expect(bild.bereitsErhalten).toEqual(["E-A", "V-L"]);
    expect(bild.rueckzugJetzt.text).toBe("ab 320 € für A+B, Storno nicht gemessen");
    expect(bild.plan.text).toBe("480 € modellierte Mehrkosten · +160 € gegenüber dem Plan ohne C · +15 € gegenüber der ersten Entscheidung");
    expect(bild.befehle).toEqual(["Kosten prüfen", "Freigabe anfragen", "P2 neu prüfen", "Rückzug vorbereiten"]);
    expect(bild.schreibt).toBe(false);
  });
  it("17 h prêt ; mardi : 32 Std. prouvées sur 48, le reste garde son statut", () => {
    const v = chronik(P1, ereignisse({ id: "V-L-Storno", betrag: 0, quelle: "Testdaten" }));
    expect(v.find((x) => x.zeit === "17:00").bereit).toBe(true);
    expect(v.at(-1).nachweis).toEqual({ bewiesenMinuten: 1920, gesamtMinuten: 2880, text: "32 Std. nachgewiesen von 48 Std.; der Rest bleibt mit eigenem Status offen." });
  });
  it("sans prix dans l'app : rien n'est inventé (« nicht gemessen »)", () => {
    const ohnePreis = OPTIONEN.map((o) => ({ ...o, kosten: null }));
    expect(guenstigsterPlan(welt09(), { ...PLAENE.P0, optionen: ohnePreis })).toBeNull();
  });
});
