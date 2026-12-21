// V2 · ZIEL (T-B) — recettes du lot L4 avec les chiffres exacts du concept (données fictives, prix = Testdaten).
import { describe, it, expect } from "vitest";
import { schichtSegment, nacht, pruefeVerdikt } from "../../kern/index.js";
import {
  zielSuche, belastungsprobe, rueckzug, gewinnRechnen, terminSuche, mandatLesen, kostenVon, euroText,
  bettPreisAusEntscheidung, stornoAusEntscheidung, bettAusUnterkunft, ohnePreisquelle, SCHALTER,
} from "../index.js";
import { zustand09, mandat09, SEG } from "./_kapitel09.js";

const tief = (o) => { if (o && typeof o === "object") { Object.freeze(o); Object.values(o).forEach(tief); } return o; };
const kosten = (r, key) => r.varianten.find((v) => v.key === key).kosten.summe;
const team = (v, e) => v.zuteilungen.filter((z) => z.engagementId === e).map((z) => z.ressourceId).sort();

describe("ch. 09 · P0, P1, P2 (R12)", () => {
  const r = zielSuche(mandat09(), tief(zustand09()));
  it("trois variantes classées selon 8.2 : référence 320 €, sparsam 465 €, robust 545 €", () => {
    expect(r.varianten.map((v) => v.key)).toEqual(["referenz", "sparsam", "robust"]);
    expect([kosten(r, "referenz"), kosten(r, "sparsam"), kosten(r, "robust")]).toEqual([320, 465, 545]);
    expect(r.referenz.kosten.text).toBe("320 €");
  });
  it("les 145 € marginaux de P1 sont distincts du total de 465 € ; P2 +225 €", () => {
    expect(r.sparsam.mehrGegenReferenz).toEqual({ betrag: 145, text: "+145 €" });
    expect(r.sparsam.kosten.summe).toBe(465);
    expect(r.robust.mehrGegenReferenz.betrag).toBe(225);
  });
  it("équipes du tableau 9.3", () => {
    expect(team(r.referenz, "A")).toEqual(["E-A", "R-A", "V-A"]);
    expect(team(r.referenz, "B")).toEqual(["R-B", "S1", "V-R"]);
    expect(r.referenz.abgedeckt).toEqual(["A", "B"]);
    expect(team(r.sparsam, "C")).toEqual(["Bett-C1", "Bett-C2", "R-C", "S2", "V-L"]);
    expect(team(r.robust, "A")).toEqual(["R-A", "S1", "V-A"]);
    expect(team(r.robust, "B")).toEqual(["E-B", "R-B", "V-R"]);
  });
  it("volume : 32 Std. ferme, 48 Std. avec C sous conditions", () => {
    expect(r.referenz.volumen.text).toBe("32 Std.");
    expect(r.sparsam.volumen.text).toBe("48 Std.");
    expect(r.zielMinuten).toBe(48 * 60);
  });
  it("risques : P0 dépend de E-A ; P1 de E-A, V-L, lit et équipe C ; P2 de E-B…", () => {
    expect(r.referenz.abhaengigkeiten).toEqual(["E-A"]);
    expect(r.sparsam.abhaengigkeiten).toEqual(["Bett-C2", "E-A", "R-C", "S2", "V-L"]);
    expect(r.robust.abhaengigkeiten).toEqual(["Bett-C2", "E-B", "R-C", "S2", "V-L"]);
  });
  it("robust = la variante qui résiste à l'incident défini (E-A sagt ab) ; P1 n'y résiste pas", () => {
    expect(r.robust.widersteht).toEqual(["E-A-sagt-ab"]);
    expect(r.sparsam.widersteht).toEqual([]);
  });
  it("conséquences sur les autres chantiers : P2 change A et B", () => {
    expect(r.sparsam.folgen).toEqual([]);
    expect(r.robust.folgen.map((f) => f.text)).toEqual(["A: R-A + S1 + V-A statt R-A + E-A + V-A.", "B: R-B + E-B + V-R statt R-B + S1 + V-R."]);
  });
  it("solutions rejetées avec motif (engagement ferme violé, plus cher à couverture égale)", () => {
    const motive = r.abgelehnt.map((a) => a.motiv);
    expect(motive).toContain("Verletzt die feste Zusage B. Rechnerisch ±0 Std., trotzdem ausgeschlossen.");
    expect(motive).toContain("Gleiche Deckung, +400 € gegenüber „Sparsam“.");
  });
  it("hypothèses décisives : sans E-A, référence 400 € et sparsam 545 € ; sans V-L, 32 Std.", () => {
    const ea = r.entscheidendeAnnahmen.find((a) => a.ressourceId === "E-A");
    expect([ea.referenzOhne, ea.kostenOhne, ea.minutenOhne]).toEqual([400, 545, 48 * 60]);
    expect(r.entscheidendeAnnahmen.find((a) => a.ressourceId === "V-L").folge).toBe("Ohne V-L: höchstens 32 Std. statt 48 Std.");
  });
  it("verdicts : jamais « bereit » avec dépendances ouvertes ; ids stables ; kopie", () => {
    for (const v of r.varianten) for (const d of v.verdikte) { expect(pruefeVerdikt(d).ok).toBe(true); expect(d.kopie).toBe(true); expect(d.zustand).not.toBe("bereit"); }
    expect(r.referenz.verdikte[0].id).toBe(zielSuche(mandat09(), zustand09()).referenz.verdikte[0].id);
    expect(r.sparsam.zustand).toBe("zu_bestaetigen");
  });
  it("lit à obtenir : tâche de recherche « zu_bestaetigen », jamais une réservation", () => {
    expect(r.suchAuftraege).toHaveLength(1);
    expect(r.suchAuftraege[0]).toMatchObject({ ressourceId: "Bett-C2", art: "bett_bestaetigen", zustand: "zu_bestaetigen" });
    expect(r.suchAuftraege[0].text).toMatch(/Josan bucht nie selbst/);
  });
  it("énumération complète, sans le mot « optimal »", () => {
    expect(r.vollstaendig).toBe(true);
    expect(JSON.stringify(r)).not.toMatch(/optimal/i);
    expect(r.satz).toBe("A und B bleiben geschützt. Sparsam: 48 Std. möglich unter Bedingungen, 465 € modellierte Mehrkosten, +145 € gegenüber „Bestehende Zusagen halten“.");
  });
});

describe("ch. 09.2 · sans renfort externe", () => {
  const r = zielSuche(mandat09({ hebel: ["intern", "miete", "bett_zukauf"] }), zustand09());
  it("A ou B reste découvert ; maximum démontré 32 Std. sur 48 ; concession : admettre d'autres leviers", () => {
    expect(r.referenz.zustand).toBe("nicht_moeglich");
    expect(r.maximum.text).toBe("Höchstens 32 Std. von 48 Std. nachgewiesen.");
    expect(r.maximum.geschuetztGehalten).toBe(false);
    expect(r.maximum.zugestaendnisse[0]).toBe("Weitere Hebel zulassen: bis 48 Std. möglich.");
    expect(r.abgelehnt.filter((a) => a.art === "hebel").map((a) => a.ids[0])).toEqual(["E-A", "E-B"]);
    expect(r.sparsam).toBe(null);
  });
});

describe("ch. 09.4 · épreuve de résistance (R13, R15, R19, R60)", () => {
  const p = belastungsprobe(mandat09(), zustand09(), [
    { id: "ea", art: "ressource_weg", ids: ["E-A"] },
    { id: "vl", art: "ressource_weg", ids: ["V-L"] },
    { id: "s1", art: "ressource_weg", ids: ["S1"] },
    { id: "vr", art: "ressource_weg", ids: ["V-R"] },
    { id: "c", art: "engagement_weg", ids: ["C"] },
  ], { gebunden: [{ id: "V-L", betrag: 90, storno: "unbekannt" }] });
  const pr = (id) => p.proben.find((x) => x.id === id);
  it("E-A se retire : P0 et P1 périmés, A+B à 400 €, P2 545 € = +145 € (nouvelle réf.) / +225 € (ancienne)", () => {
    expect(pr("ea").veraltet).toEqual(["referenz", "sparsam"]);
    expect(pr("ea").referenz.nachher).toBe(400);
    const s = pr("ea").vergleich.find((v) => v.key === "sparsam");
    expect([s.kosten, s.gegenNeueReferenz.betrag, s.gegenAlteReferenz.betrag]).toEqual([545, 145, 225]);
  });
  it("R15 · la location disparaît : P1/P2 inapplicables, V-R reste à B, autre mobilité pour C", () => {
    expect(pr("vl").veraltet).toEqual(["sparsam", "robust"]);
    expect(pr("vl").ergebnis.referenz.zuteilungen.find((z) => z.ressourceId === "V-R").engagementId).toBe("B");
    expect(pr("vl").offenePosten[0].text).toBe("C: es fehlt gleichzeitig ein Fahrzeug; die vorhandenen sind für feste Zusagen gebunden.");
    expect(pr("vl").maximum.text).toBe("Höchstens 32 Std. von 48 Std. nachgewiesen.");
  });
  it("R13 · S1 indisponible : renforts 720 € pour A+B, 865 € avec C", () => {
    expect(pr("s1").referenz.nachher).toBe(720);
    expect(pr("s1").vergleich.find((v) => v.key === "sparsam").kosten).toBe(865);
  });
  it("V-R indisponible : B non couvert jusqu'à preuve d'une autre solution ; V-L reste réservé à C", () => {
    expect(pr("vr").referenz.zustand).toBe("nicht_moeglich");
    expect(pr("vr").geschuetztVerloren).toHaveLength(1);
    expect(pr("vr").offenePosten.map((o) => o.text)).toEqual(["B: kein zulässiger Kandidat für ein Fahrzeug."]);
    expect(pr("vr").maximum.abgedeckt).toEqual(["A", "C"]);
  });
  it("C refusé : seules les dépendances provisoires de C tombent ; A+B préservés ; dépense engagée signalée", () => {
    expect(pr("c").referenz.nachher).toBe(320);
    expect(pr("c").aufgegeben).toEqual(["Bett-C1", "Bett-C2", "R-C", "S2", "V-L"]);
    expect(pr("c").ausgegeben).toEqual([{ id: "V-L", betrag: 90, storno: "unbekannt" }]);
  });
});

describe("R19 · lit à 70 € au lieu de 55 €, mandat 470 €", () => {
  const p = belastungsprobe(mandat09({ grenzen: { kostenObergrenze: 470 } }), zustand09(), [
    { id: "bett70", art: "aenderung", patch: { "Bett-C2": { kosten: { betrag: 70, quelle: "Testdaten" } }, "E-A": { bestaetigt: true }, "V-L": { bestaetigt: true } } },
  ]);
  const s = p.proben[0].vergleich.find((v) => v.key === "sparsam");
  it("P1 passe à 480 € (+15 €), +160 € contre le plan sans C, dépassement de 10 € et nouvel accord", () => {
    expect(s.kosten).toBe(480);
    expect(s.gegenVorher.betrag).toBe(15);
    expect(s.gegenNeueReferenz.betrag).toBe(160);
    expect(s.mandat).toMatchObject({ ueberschritten: true, um: 10 });
    expect(s.mandat.text).toBe("Mandat um 10 € überschritten (Grenze 470 €). Neue Freigabe nötig, bevor du weitermachst.");
  });
  it("à devis inchangés, P2 coûterait 560 €", () => {
    expect(p.proben[0].vergleich.find((v) => v.key === "robust").kosten).toBe(560);
  });
  it("les étapes réussies restent (E-A, V-L confirmés) ; le lit reste à confirmer", () => {
    const v = p.proben[0].ergebnis.sparsam;
    expect(v.abhaengigkeiten).toEqual(["Bett-C2", "R-C", "S2"]);
  });
});

describe("R60 · repli après location", () => {
  it("annulation gratuite : repli 320 €, poursuite +160 € ; 90 € dus : repli 410 €, poursuite +70 €", () => {
    const r = rueckzug({ weiter: 480, ursprung: 465, referenz: 320, gebunden: [{ id: "V-L", betrag: 90, storno: "unbekannt" }] });
    expect(r.szenarien.map((s) => [s.storno, s.rueckzug, s.weiterKostetMehr])).toEqual([["frei", 320, 160], ["voll", 410, 70]]);
    expect(r.gegenUrsprung).toBe(15);
    expect(r.gegenReferenz).toBe(160);
    expect(r.text).toBe("Stornokosten nicht gemessen: V-L. Beide Fälle werden gezeigt.");
  });
  it("conditions connues : un seul scénario", () => {
    expect(rueckzug({ weiter: 480, referenz: 320, gebunden: [{ id: "V-L", betrag: 90, storno: "voll" }] }).szenarien.map((s) => s.rueckzug)).toEqual([410]);
    expect(rueckzug({ weiter: 480, referenz: 320, gebunden: [{ id: "V-L", betrag: 90, storno: "frei" }] }).szenarien.map((s) => s.rueckzug)).toEqual([320]);
  });
});

describe("R14 · renfort qui promet sans répondre", () => {
  const pruefer = { person: () => ({ ok: true }), fahrzeug: () => ({ ok: true }), bett: () => ({ ok: true }) };
  it("variante conditionnelle, « bereit » refusé jusqu'à la confirmation", () => {
    const r = zielSuche(mandat09({ ziel: { neue: [] } }), { ...zustand09(), pruefer });
    expect(r.referenz.verdikte.find((v) => v.gruende.some((g) => /E-A ist noch nicht bestätigt/.test(g.text))).zustand).toBe("zu_bestaetigen");
  });
  it("confirmé + R-B/R-C branchés + sources lues : « bereit » ; une source non lue le rétrograde", () => {
    const z = zustand09();
    z.ressourcen = z.ressourcen.map((x) => (x.id === "E-A" ? { ...x, eigenschaften: { ...x.eigenschaften, bestaetigt: true } } : x));
    const ok = zielSuche(mandat09({ ziel: { neue: [] } }), { ...z, pruefer });
    expect(ok.referenz.zustand).toBe("bereit");
    const ungelesen = zielSuche(mandat09({ ziel: { neue: [] } }), { ...z, pruefer, quellen: { ...z.quellen, fuhrpark: "nicht gelesen" } });
    expect(ungelesen.referenz.zustand).toBe("zu_bestaetigen");
  });
  it("sans pruefer R-B/R-C : « Daten fehlen » visible, jamais « bereit »", () => {
    const z = zustand09();
    z.ressourcen = z.ressourcen.map((x) => ({ ...x, eigenschaften: { ...x.eigenschaften, bestaetigt: true } }));
    const r = zielSuche(mandat09({ ziel: { neue: [] } }), z);
    expect(r.referenz.zustand).toBe("zu_bestaetigen");
    expect(r.referenz.verdikte[0].gruende.map((g) => g.text)).toContain("Daten fehlen: Personal- und Ressourcenprüfung (R-B/R-C)");
  });
});

describe("R40, R41 · deux jours-personnes dispersés", () => {
  const seg = (d) => schichtSegment(d, "06:00", "14:00");
  const engagementFuer = (d) => ({ engagementId: `N-${d}`, baustelle: "N", segment: seg(d), fest: false, posten: [{ funktion: "SI", anzahl: 2, pflicht: true }] });
  const si = (id, tage) => ({ typ: "person", id, verfuegbar: tage.map(seg), eigenschaften: { funktionen: ["SI"], hebel: "intern", bestaetigt: true } });
  it("R40 · X lundi, Y mardi : 2 jours-personnes, aucune équipe, 0 Std. sur 16", () => {
    const r = terminSuche({ starts: ["2026-12-14", "2026-12-15"], engagementFuer, ressourcen: [si("X", ["2026-12-14"]), si("Y", ["2026-12-15"])] });
    expect([r.personentage, r.moeglich.length, r.bereitMinuten, r.gefragtMinuten]).toEqual([2, 0, 0, 16 * 60]);
    expect(r.text).toBe("2 Personentage theoretisch, kein ganzes Team am selben Tag: 0 Std. von 16 Std. einsatzbereit.");
    expect(r.tage[0].besetzbar).toBe("1 von 2");
  });
  it("R41 · ensemble lundi : possible ; projet limité au mardi : sans solution ; plan inchangé", () => {
    const res = tief([si("X", ["2026-12-14"]), si("Y", ["2026-12-14"])]);
    const frei = terminSuche({ starts: ["2026-12-14", "2026-12-15"], engagementFuer, ressourcen: res });
    expect(frei.moeglich).toEqual(["2026-12-14"]);
    expect(frei.bereitMinuten).toBe(16 * 60);
    const nurDi = terminSuche({ starts: ["2026-12-14", "2026-12-15"], engagementFuer, ressourcen: res, erlaubt: ["2026-12-15"] });
    expect(nurDi.moeglich).toEqual([]);
    expect(nurDi.tage[0].gesperrt).toBe(true);
    expect(nurDi.planUnveraendert).toBe(true);
  });
});

describe("R10, 6.3 · gain marginal et combiné", () => {
  const seg = SEG;
  const e = { engagementId: "T", baustelle: "T", segment: seg, fest: false, posten: [{ funktion: "SI", anzahl: 2, pflicht: true }],
    betten: [{ nacht: "2026-12-15", anzahl: 1 }], artikel: [{ artikel: "Funkgerät", anzahl: 1 }] };
  const p = (id) => ({ typ: "person", id, verfuegbar: [seg], eigenschaften: { funktionen: ["SI"], hebel: "intern", bestaetigt: true } });
  const bett = { typ: "bett", id: "Bett-T", verfuegbar: [nacht("2026-12-15").segment], eigenschaften: { hebel: "bett_zukauf", bestaetigt: false } };
  const funk = { typ: "artikel", id: "Funk-1", verfuegbar: [seg], eigenschaften: { artikel: "Funkgerät", hebel: "material_zukauf", bestaetigt: false } };
  it("R10 · lit seul 0 Std., matériel seul 0 Std., les deux +16 Std. ; exposition unique 16 Std.", () => {
    const g = gewinnRechnen({ mandat: { ziel: { neue: ["T"] }, geschuetzt: [] }, zustand: { engagements: [e], ressourcen: [p("X"), p("Y")], quellen: {} },
      aktionen: [{ id: "bett", label: "Bett besorgen", ressourcen: [bett] }, { id: "material", label: "Material bringen", ressourcen: [funk] }] });
    expect(g.einzeln.map((x) => x.gewinn)).toEqual([0, 0]);
    expect(g.gemeinsam.gewinn).toBe(16 * 60);
    expect(g.exponiert).toBe(16 * 60);
    expect(g.empfehlung).toBe("kombination");
    expect(g.alleNoetig).toEqual(["bett", "material"]);
    expect(g.text).toBe("16 Std. bedroht · 2 Ursachen · 0 Std. durch eine einzelne Maßnahme · 16 Std., wenn alle erledigt sind");
  });
  it("6.3 · déplacer le matériel du site voisin (12 Std. fermes) : solde +4 Std., variante écartée", () => {
    const nb = { engagementId: "NB", baustelle: "NB", segment: schichtSegment("2026-12-14", "22:00", "10:00"), fest: true,   // 12 Std., un poste
      posten: [{ funktion: "R", anzahl: 1, pflicht: true }], artikel: [{ artikel: "Funkgerät", anzahl: 1 }] };
    const t = { ...e, betten: [] };
    const r = zielSuche({ ziel: { neue: ["T"] }, geschuetzt: ["NB"] }, { engagements: [t, nb], ressourcen: [p("X"), p("Y"), { ...p("Z"), eigenschaften: { funktionen: ["R"], hebel: "intern", bestaetigt: true }, verfuegbar: [nb.segment] }, { ...funk, verfuegbar: [nb.segment] }], quellen: {} });
    expect(r.sparsam).toBe(null);
    const a = r.abgelehnt.find((x) => x.art === "zusage_verletzt");
    expect(a.saldoMinuten).toBe(4 * 60);
    expect(a.motiv).toBe("Verletzt die feste Zusage NB. Rechnerisch +4 Std., trotzdem ausgeschlossen.");
  });
});

describe("8.2 · variantes identiques et ordre stable (R02)", () => {
  it("deux renforts interchangeables au même prix : une seule variante + note", () => {
    const z = zustand09();
    z.ressourcen.push({ typ: "person", id: "E-A2", verfuegbar: [SEG], eigenschaften: { funktionen: ["SI"], zulaessig: ["A"], hebel: "verstaerkung", bestaetigt: false, kosten: { betrag: 320, quelle: "Testdaten" } } });
    const r = zielSuche(mandat09({ robustheit: [] }), z);
    expect(r.varianten.map((v) => v.key)).toEqual(["referenz", "sparsam"]);
    expect(r.robust).toBe(null);
  });
  it("robuste = sparsam (même couverture, coût, dépendances) : pas présentée deux fois", () => {
    const r = zielSuche(mandat09({ robustheit: [{ id: "V-A-weg", art: "ressource_weg", ids: ["V-B"] }] }), zustand09());
    expect(r.robust).toBe(null);
    expect(r.hinweise).toContain("Die robuste Variante ist dieselbe wie die sparsame (gleiche Deckung, gleiche Kosten, gleiche Abhängigkeiten): sie wird nicht doppelt gezeigt.");
  });
  it("inverser l'ordre des engagements et des ressources donne le même résultat", () => {
    const z = zustand09();
    const inv = { ...z, engagements: [...z.engagements].reverse(), ressourcen: [...z.ressourcen].reverse() };
    const a = zielSuche(mandat09(), z), b = zielSuche(mandat09(), inv);
    expect(b.varianten.map((v) => [v.key, v.kosten.summe, v.signatur])).toEqual(a.varianten.map((v) => [v.key, v.kosten.summe, v.signatur]));
  });
});

// concept 8.1 (mandat du jumeau inversé : valeur manquante → hypothèse visible ou question ciblée)
describe("8.1 · mandat incomplet → hypothèses visibles et questions ciblées", () => {
  it("chaque champ manquant est nommé", () => {
    const m = mandatLesen({}, zustand09());
    expect(m.geschuetzt).toEqual(["A", "B"]);
    expect(m.neue).toEqual(["C"]);
    expect(m.annahmen.map((a) => a.feld)).toEqual(["geschuetzt", "ziel", "hebel", "grenzen", "robustheit"]);
    expect(m.fragen.map((f) => f.feld)).toEqual(["ziel", "grenzen", "robustheit", "empfaenger"]);
    expect(m.fragen.find((f) => f.feld === "grenzen").text).toBe("Bis zu welchem Betrag darfst du ohne neue Freigabe entscheiden?");
  });
  it("la recherche tourne quand même avec ces hypothèses", () => {
    const r = zielSuche({}, zustand09());
    expect(r.sparsam.kosten.summe).toBe(465);
    expect(r.robust).toBe(null);
  });
});

describe("coûts · jamais de montant inventé", () => {
  it("prix absent → « nicht gemessen », total partiel, marginal non calculé", () => {
    const z = zustand09();
    z.ressourcen = z.ressourcen.map((x) => (x.id === "V-L" ? { ...x, eigenschaften: { ...x.eigenschaften, kosten: ohnePreisquelle() } } : x));
    const r = zielSuche(mandat09(), z);
    expect(r.sparsam.kosten).toMatchObject({ summe: null, bekannt: 375, vollstaendig: false });
    expect(r.sparsam.kosten.text).toBe("375 € bekannt · 1 Betrag nicht gemessen");
    expect(r.sparsam.mehrGegenReferenz.text).toBe("nicht gemessen");
    expect(euroText(null)).toBe("nicht gemessen");
    expect(kostenVon([], new Map()).summe).toBe(0);
  });
  it("lecteur des prix existants (unterkunft_entscheidungen.daten, unterkuenfte.kosten_monat)", () => {
    expect(bettPreisAusEntscheidung({ daten: { kostenEuro: 275, naechte: 5 } })).toEqual({ betrag: 55, quelle: "unterkunft_entscheidungen.daten (kostenEuro ÷ naechte)" });
    expect(bettPreisAusEntscheidung({ daten: { angebot: { preisProNachtEuro: 70 } } }).betrag).toBe(70);
    expect(bettPreisAusEntscheidung({ daten: {} }).betrag).toBe(null);
    expect(stornoAusEntscheidung({ daten: { angebot: {} } }).storno).toBe("unbekannt");
    expect(stornoAusEntscheidung({ daten: { angebot: { stornoEuro: 0 } } }).storno).toBe("frei");
    expect(bettAusUnterkunft({ kosten_monat: 900 })).toEqual({ betrag: null, quelle: "unterkuenfte.kosten_monat", gebunden: 900 });
  });
  it("clé livrée AUS", () => { expect(SCHALTER).toBe("concept:v2_ziel_1216"); });
});
