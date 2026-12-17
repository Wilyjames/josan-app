// V2 · T-C · Épreuve de résistance du chapitre 9.4 (toutes les lignes) + R12, R13, R15, R17, R08, R09, 8.3.
import { describe, it, expect } from "vitest";
import { welt09, MISSION } from "./_welt09.js";
import { besteZuteilung, entfernen, einzelpunkte, reserve, exposition, postenVon, vorAnwendungPruefen, teilErgebnis, ablehnen, mitfahrerBetroffen, kostenNachBuchung } from "../index.js";
import { schichtSegment, pruefeVerdikt } from "../../kern/index.js";

const W = welt09();
const AB = { engagements: ["A", "B"], geschuetzt: ["A", "B"] };
const ABC = { engagements: ["A", "B", "C"], geschuetzt: ["A", "B"] };
const wer = (r, e, rolle) => (r.zuteilungen.find((z) => z.engagementId === e && z.rolle === rolle) || {}).ressourceId;

describe("9.3 / R12 — références P0 et P1 (Testdaten)", () => {
  it("P0 = 320 € (R-A+E-A, R-B+S1, V-R sur B)", () => {
    const r = besteZuteilung(W, AB);
    expect(r.gedeckt).toEqual(["A", "B"]);
    expect(r.kosten.bekannt).toBe(320);
    expect([wer(r, "A", "SI"), wer(r, "B", "SI"), wer(r, "B", "fahrzeug")]).toEqual(["E-A", "S1", "V-R"]);
    expect(r.kosten.posten.every((p) => p.quelle === "Testdaten")).toBe(true);
  });
  it("P1 = 465 € (+ V-L 90 + lit 55) ; écart marginal 145 €", () => {
    const r = besteZuteilung(W, ABC);
    expect(r.gedeckt).toEqual(["A", "B", "C"]);
    expect(r.kosten.bekannt).toBe(465);
    expect(r.kosten.bekannt - besteZuteilung(W, AB).kosten.bekannt).toBe(145);
    expect(r.unbestaetigt).toEqual(["Bett-C2", "E-A", "R-C", "V-L"]);   // rien n'est « bereit » tant que ce n'est pas confirmé
  });
  it("R02 — inverser l'ordre des entrées ne change rien", () => {
    const inv = { ...W, bedarfe: [...W.bedarfe].reverse(), ressourcen: [...W.ressourcen].reverse() };
    const a = besteZuteilung(W, ABC), b = besteZuteilung(inv, { ...ABC, engagements: ["C", "B", "A"] });
    expect(b.kosten.bekannt).toBe(a.kosten.bekannt);
    expect(new Set(b.zuteilungen.map((z) => `${z.engagementId}:${z.ressourceId}`))).toEqual(new Set(a.zuteilungen.map((z) => `${z.engagementId}:${z.ressourceId}`)));
  });
});

describe("9.4 — épreuve de résistance, ligne par ligne", () => {
  it("① E-A se retire, E-B dispo : P0/P1 périmés ; A+B = 400 € (S1 sur A, E-B sur B) ; P2 545 € = +145 € (contre +225 € à l'ancienne référence)", () => {
    const p0 = besteZuteilung(W, AB), p1 = besteZuteilung(W, ABC);
    for (const p of [p0, p1]) expect(vorAnwendungPruefen({ zuteilungen: p.zuteilungen, aktionen: [] }, W, { ohne: ["E-A"] }).fehlendeRessourcen).toEqual(["E-A"]);
    const ref = besteZuteilung(W, { ...AB, ohne: ["E-A"] });
    expect(ref.kosten.bekannt).toBe(400);
    expect([wer(ref, "A", "SI"), wer(ref, "B", "SI")]).toEqual(["S1", "E-B"]);
    const p2 = besteZuteilung(W, { ...ABC, ohne: ["E-A"] });
    expect(p2.kosten.bekannt).toBe(545);
    expect(p2.kosten.bekannt - ref.kosten.bekannt).toBe(145);
    expect(p2.kosten.bekannt - p0.kosten.bekannt).toBe(225);
    // depuis le plan P0 : le repli de A exige de DÉPLACER S1 de B vers A et de prendre E-B (umbau, à confirmer)
    const e = entfernen(W, p0, { ohne: ["E-A"], geschuetzt: ["A", "B"] });
    expect(e.betroffen[0].engagementId).toBe("A");
    expect(e.betroffen[0].ersatz.neu.map((z) => z.ressourceId)).toEqual(["S1"]);
    expect(e.umbau.map((z) => `${z.engagementId}:${z.ressourceId}`)).toEqual(["B:E-B"]);
    expect(e.kosten.bekannt).toBe(400);
  });
  it("② la location V-L disparaît : P1/P2 inapplicables, V-R reste à B, C sans mobilité", () => {
    const r = besteZuteilung(W, { ...ABC, ohne: ["V-L"] });
    expect(r.gedeckt).toEqual(["A", "B"]);
    expect(wer(r, "B", "fahrzeug")).toBe("V-R");
    expect(r.offen[0].engagementId).toBe("C");
    expect(r.offen[0].fehlend.map((f) => f.funktion)).toContain("fahrzeug");
    const p1 = besteZuteilung(W, ABC);
    const e = entfernen(W, p1, { ohne: ["V-L"], geschuetzt: ["A", "B"] });
    expect(e.betroffen.map((b) => b.engagementId)).toEqual(["C"]);
    expect(e.unberuehrt).toEqual(["A", "B"]);
    expect(e.betroffen[0].verdikt.zustand).toBe("nicht_moeglich");
  });
  it("③ second lit + équipement manquent sur C : exposition unique 16 Std. ; le seul lit ne rend pas l'équipe prête", () => {
    const team = postenVon(W, ["C"]).filter((p) => p.segment === MISSION && p.funktion !== "fahrzeug");
    const x = exposition(team, [{ id: "bett", segment: MISSION }, { id: "material", segment: MISSION }]);
    expect(x.minuten).toBe(16 * 60);
    expect(x.stunden).toBe("16 Std.");
    expect(x.gewinnEinzeln).toEqual({ bett: 0, material: 0 });
    expect(x.gewinnAlle).toBe(16 * 60);
  });
  it("④ / R13 — S1 indisponible : A+B = 720 € ; avec C, location et lit = 865 €", () => {
    expect(besteZuteilung(W, { ...AB, ohne: ["S1"] }).kosten.bekannt).toBe(720);
    expect(besteZuteilung(W, { ...ABC, ohne: ["S1"] }).kosten.bekannt).toBe(865);
    const e = entfernen(W, besteZuteilung(W, AB), { ohne: ["S1"], geschuetzt: ["A", "B"] });
    expect(e.betroffen.map((b) => b.engagementId)).toEqual(["B"]);
    expect(e.betroffen[0].ersatz.neu.map((z) => z.ressourceId)).toEqual(["E-B"]);
    expect(e.betroffen[0].verdikt.zustand).toBe("zu_bestaetigen");         // E-B doit confirmer
  });
  it("⑤ V-R indisponible : B perd sa solution ; V-L admissible seulement sur C → B non couvert", () => {
    const r = besteZuteilung(W, { ...AB, ohne: ["V-R"] });
    expect(r.geschuetztOffen).toEqual(["B"]);
    const e = entfernen(W, besteZuteilung(W, AB), { ohne: ["V-R"], geschuetzt: ["A", "B"] });
    const b = e.betroffen.find((x) => x.engagementId === "B");
    expect(b.verdikt.zustand).toBe("nicht_moeglich");
    expect(b.verdikt.gruende[0].text).toMatch(/B ist nicht gedeckt, bis eine andere Lösung belegt ist/);
    expect(b.verdikt.fehlend.map((f) => f.funktion)).toEqual(["fahrzeug"]);
    expect(pruefeVerdikt(b.verdikt).ok).toBe(true);
  });
  it("⑥ C refusé : seules ses dépendances tombent ; A+B gardés ; dépense déjà engagée signalée", () => {
    const p1 = besteZuteilung(W, ABC);
    const r = ablehnen(p1, "C", { gebucht: ["V-L"], ressourcen: W.ressourcen });
    expect(r.erhalten).toEqual(["A", "B"]);
    expect(r.freigegeben.sort()).toEqual(["Bett-C1", "Bett-C2", "R-C", "S2", "V-L"]);
    expect(r.bereitsAusgegeben[0]).toMatchObject({ ressourceId: "V-L", betrag: 90, quelle: "Testdaten" });
  });
});

describe("8.3 — fragilité", () => {
  const p0 = besteZuteilung(W, AB);
  it("point unique de rupture : V-R, R-A, R-B font chacun tomber un service ; S1 et E-A ont un repli", () => {
    const r = einzelpunkte(W, p0, { geschuetzt: ["A", "B"] });
    expect(r.einzelpunkte.sort()).toEqual(["R-A", "R-B", "V-A", "V-R"]);
    expect(r.zeilen.find((z) => z.ressourceId === "S1").einzelpunkt).toBe(false);
    expect(r.zeilen.find((z) => z.ressourceId === "E-A").einzelpunkt).toBe(false);
  });
  it("réserve nominale de deux ne résiste pas à la perte de la ressource COMMUNE (même véhicule)", () => {
    const w = { ...W, ressourcen: [...W.ressourcen,
      { typ: "person", id: "X", verfuegbar: W.ressourcen[0].verfuegbar, eigenschaften: { funktionen: ["SI"], haengtAn: ["V-X"] } },
      { typ: "person", id: "Y", verfuegbar: W.ressourcen[0].verfuegbar, eigenschaften: { funktionen: ["SI"], haengtAn: ["V-X"] } },
      { typ: "fahrzeug", id: "V-X", verfuegbar: W.ressourcen[0].verfuegbar, eigenschaften: { zulaessig: [] } }] };
    const plan = besteZuteilung(W, AB);                                     // P0 réel : E-A et S1 déjà pris
    const vorher = reserve(w, plan, { funktion: "SI", segment: MISSION, ohne: ["E-B", "S2"] });
    expect(vorher.anzahl).toBe(2);
    expect(vorher.ressourcen).toEqual(["X", "Y"]);
    const nachher = reserve(w, plan, { funktion: "SI", segment: MISSION, ohne: ["E-B", "S2", "V-X"] });
    expect(nachher.anzahl).toBe(0);
  });
  it("retirer une personne de qui dépend un autre (haengtAn) touche aussi le dépendant (chemin expliqué)", () => {
    const w = { ...W, ressourcen: W.ressourcen.map((r) => (r.id === "S1" ? { ...r, eigenschaften: { ...r.eigenschaften, haengtAn: ["V-R"] } } : r)) };
    const e = entfernen(w, besteZuteilung(w, AB), { ohne: ["V-R"], geschuetzt: ["A", "B"] });
    const b = e.betroffen.find((x) => x.engagementId === "B");
    expect(b.erweitert).toEqual([{ ressourceId: "S1", rolle: "SI", warum: "V-R → S1" }]);
    expect(b.stundenBetroffen).toBe("24 Std.");                              // équipe indivisible : R + SI + véhicule
  });
  it("vague 2 — un repli qui dépend de la même ressource n'est pas un repli (même agence de renfort)", () => {
    const ag = (r) => ({ ...r, eigenschaften: { ...r.eigenschaften, haengtAn: ["Agentur-X"] } });
    const ea2 = { typ: "person", id: "E-A2", verfuegbar: W.ressourcen[0].verfuegbar, eigenschaften: { funktionen: ["SI"], zulaessig: ["A"], extern: true, preis: { betrag: 330, quelle: "Testdaten" }, haengtAn: ["Agentur-X"] } };
    const w = { ...W, ressourcen: [...W.ressourcen.map((r) => (["E-A", "E-B"].includes(r.id) ? ag(r) : r)), ea2] };
    const e = entfernen(w, besteZuteilung(w, AB), { ohne: ["E-A"], geschuetzt: ["A", "B"] });
    const a = e.betroffen.find((x) => x.engagementId === "A");
    expect(e.gemeinsamAusgeschlossen).toEqual(["E-A2", "E-B"]);
    expect(a.ersatz).toBeNull();
    expect(a.verdikt.zustand).toBe("nicht_moeglich");
    expect(a.nurAbhaengigerErsatz).toEqual(["E-A2"]);
    expect(a.gemeinsam).toEqual([{ id: "E-A2", gemeinsam: ["Agentur-X"] }]);
    // sans la dépendance commune, E-A2 serait un vrai repli
    const frei = entfernen({ ...W, ressourcen: [...W.ressourcen, { ...ea2, eigenschaften: { ...ea2.eigenschaften, haengtAn: [] } }] }, besteZuteilung(W, AB), { ohne: ["E-A"], geschuetzt: ["A", "B"] });
    expect(frei.betroffen[0].ersatz.unabhaengig).toBe(true);
  });
  it("« bereit » interdit si une source obligatoire n'est pas lue", () => {
    const w = welt09({ quellen: { plan: "gelesen", fuhrpark: "nicht gelesen" } });
    const wSans = { ...w, ressourcen: w.ressourcen.map((r) => ({ ...r, eigenschaften: { ...r.eigenschaften, bestaetigt: undefined } })) };
    const e = entfernen(wSans, besteZuteilung(wSans, AB), { ohne: ["S1"], geschuetzt: ["A", "B"] });
    expect(e.betroffen[0].verdikt.zustand).toBe("zu_bestaetigen");
    expect(e.betroffen[0].verdikt.gruende.some((g) => g.code === "QUELLE_NICHT_GELESEN")).toBe(true);
  });
});

describe("R15 — retirer V-L après prévisualisation, avant application", () => {
  it("actions dépendantes invalidées, A+B conservés, rien sur l'ancienne version", () => {
    const p1 = besteZuteilung(W, ABC);
    const vorschau = { version: 7, zuteilungen: p1.zuteilungen, aktionen: [
      { id: "a1", art: "bestaetigen", ressourceId: "E-A", engagementId: "A" },
      { id: "a2", art: "mieten", ressourceId: "V-L", engagementId: "C" },
      { id: "a3", art: "bett", ressourceId: "Bett-C2", engagementId: "C" },
      { id: "a4", art: "informieren", engagementId: "X", abhaengig: ["a2"] }] };
    const welt = { ...W, version: 8, ressourcen: W.ressourcen.filter((r) => r.id !== "V-L") };
    const r = vorAnwendungPruefen(vorschau, welt);
    expect(r.ungueltig).toEqual(["a2", "a3", "a4"]);
    expect(r.gueltig).toEqual(["a1"]);
    expect(r.erhalten).toEqual(["A", "B"]);
    expect(r.versionGeaendert).toBe(true);
    expect(r.text).toMatch(/Nichts wird auf der alten Version gebucht/);
  });
});

describe("R17 — véhicule obtenu, lit échoué : dossier partiel", () => {
  it("véhicule gardé, suites du lit suspendues, reprise proposée, aucune double location ; repli 320 € + frais de sortie", () => {
    const r = teilErgebnis([
      { id: "fz", art: "fahrzeug", ressourceId: "V-L", zustand: "erhalten", referenz: "MIET-FIKTIV-1" },
      { id: "bett", art: "bett", ressourceId: "Bett-C2", zustand: "gescheitert" },
      { id: "info", art: "informieren", zustand: "offen", abhaengig: ["bett"] }]);
    expect(r.zustand).toBe("teilweise");
    expect(r.erhalten).toEqual([{ id: "fz", referenz: "MIET-FIKTIV-1" }]);
    expect(r.ausgesetzt).toEqual(["info"]);
    expect(r.nichtWiederholen).toEqual(["V-L"]);
    expect(r.reprise[0].vorschlag).toMatch(/Anderes Bett suchen/);
    const k = kostenNachBuchung({ referenz: [{ id: "E-A", betrag: 320, quelle: "Testdaten" }], storno: [{ id: "V-L-Storno" }] });
    expect(k.rueckzugJetzt).toBeNull();
    expect(k.text[1]).toBe("Rückzug jetzt: ab 320 €, Storno nicht gemessen.");
  });
});

describe("R08 — même véhicule demandé par deux sites", () => {
  const seg = (a, b) => schichtSegment("2026-12-14", a, b);
  const w = (bSeg) => ({ bedarfe: [
    { engagementId: "A", baustelle: "A", segment: seg("22:00", "06:00"), posten: [{ funktion: "fahrzeug", anzahl: 1, pflicht: true }] },
    { engagementId: "B", baustelle: "B", segment: bSeg, posten: [{ funktion: "fahrzeug", anzahl: 1, pflicht: true }] }],
  ressourcen: [{ typ: "fahrzeug", id: "V", verfuegbar: [{ von: seg("00:00", "23:59").von, bis: seg("00:00", "23:59").von + 3 * 1440 }], eigenschaften: { nachlaufMin: 60 } }] });
  it("usage simultané refusé", () => expect(besteZuteilung(w(seg("22:00", "06:00"))).gedeckt).toHaveLength(1));
  it("réemploi refusé avant retour + contrôle (06:30), admis à 07:00", () => {
    const morgen = (a, b) => schichtSegment("2026-12-15", a, b);
    expect(besteZuteilung(w(morgen("06:30", "14:00"))).gedeckt).toEqual(["A"]);
    expect(besteZuteilung(w(morgen("07:00", "14:00"))).gedeckt).toEqual(["A", "B"]);
  });
});

describe("R09 — un conducteur quitte le groupe, le véhicule reste libre", () => {
  const ress = [{ typ: "person", id: "M1", verfuegbar: [], eigenschaften: { fahrer: true } }, { typ: "person", id: "M2", verfuegbar: [], eigenschaften: {} }];
  const g = [{ id: "g1", fahrzeugId: "F1", fahrerId: "D", mitfahrerIds: ["M1", "M2"], segment: MISSION, engagementIds: ["A"] }];
  it("tous les passagers retrouvés, nouvelle composition à confirmer", () => {
    const [r] = mitfahrerBetroffen(g, { ohne: ["D"], ressourcen: ress });
    expect(r.art).toBe("fahrer_weg");
    expect(r.betroffen).toEqual(["M1", "M2"]);
    expect(r.fahrzeugFrei).toBe(true);
    expect(r.neuerFahrer).toBe("M1");
    expect(r.zustand).toBe("zu_bestaetigen");
    expect(r.text).toMatch(/muss bestätigt werden/);
  });
  it("sans autre conducteur : nicht_moeglich, passagers toujours listés", () => {
    const [r] = mitfahrerBetroffen(g, { ohne: ["D"], ressourcen: [ress[1]] });
    expect(r.zustand).toBe("nicht_moeglich");
    expect(r.betroffen).toEqual(["M1", "M2"]);
  });
  it("le véhicule retiré touche le conducteur et les passagers", () => {
    const [r] = mitfahrerBetroffen(g, { ohne: ["F1"], ressourcen: ress });
    expect(r.betroffen).toEqual(["D", "M1", "M2"]);
  });
});
