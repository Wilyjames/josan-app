import { describe, it, expect } from "vitest";
import { personalPruefen, GRUND, ZUSTAND } from "../motor.js";
import { stabileId, pruefeVerdikt } from "../../kern/index.js";
import { IMMER, NACHT, GELESEN, seg, person, bedarf } from "./_welt.js";

const lauf = (x) => personalPruefen({ quellen: GELESEN, ...x });
const v = (r, id) => r.verdikte.find((x) => x.engagementId === id);

describe("R-B · affectation commune (ch. 07.6, essai 1, R01–R03, R37–R39)", () => {
  it("essai 1 / R01 : deux SI de 22 à 6 h sur A et B, un seul agent → au plus 1 poste sur 2", () => {
    const r = lauf({ bedarfe: [bedarf("A", [["SI"]]), bedarf("B", [["SI"]])], ressourcen: [person("X", ["SI"])] });
    expect(r.summe.postenBesetzt).toBe(1);
    expect(r.summe.postenFehlend).toBe(1);
    expect(r.verdikte.map((x) => x.zustand).sort()).toEqual([ZUSTAND.BEREIT, ZUSTAND.NICHT_MOEGLICH]);
    const leer = r.verdikte.find((x) => x.zustand === ZUSTAND.NICHT_MOEGLICH);
    expect(leer.gruende.some((g) => g.code === "RESSOURCE_GETEILT" && /nur an einer Stelle/.test(g.text))).toBe(true);
    expect(r.zuteilungen.filter((z) => z.ressourceId === "X")).toHaveLength(1);
  });
  it("R37 : A exige SI, B exige SA, X seul possède les deux → un poste manquant", () => {
    const r = lauf({ bedarfe: [bedarf("A", [["SI"]]), bedarf("B", [["SA"]])], ressourcen: [person("X", ["SI", "SA"])] });
    expect(r.summe.postenFehlend).toBe(1);
  });
  it("R38 : Y (SI seul) ajouté → Y sur A, X sur B ; ordre des sites et des candidats inversé : même résultat", () => {
    const a = lauf({ bedarfe: [bedarf("A", [["SI"]]), bedarf("B", [["SA"]])], ressourcen: [person("X", ["SI", "SA"]), person("Y", ["SI"])] });
    const b = lauf({ bedarfe: [bedarf("B", [["SA"]]), bedarf("A", [["SI"]])], ressourcen: [person("Y", ["SI"]), person("X", ["SI", "SA"])] });
    for (const r of [a, b]) {
      expect(r.summe.postenFehlend).toBe(0);
      expect(r.zuteilungen.find((z) => z.engagementId === "A").ressourceId).toBe("Y");
      expect(r.zuteilungen.find((z) => z.engagementId === "B").ressourceId).toBe("X");
      expect(r.verdikte.every((x) => x.zustand === ZUSTAND.BEREIT)).toBe(true);
    }
    expect(JSON.stringify(a.verdikte.map((x) => [x.id, x.zustand]).sort())).toBe(JSON.stringify(b.verdikte.map((x) => [x.id, x.zustand]).sort()));
  });
  it("R39 : 3 SI dans un bloc et 1 candidat = 2 manquants dans 1 bloc ; 3 blocs simultanés = 2 manquants dans 2 blocs", () => {
    const ein = lauf({ bedarfe: [bedarf("A", [["SI", 3]])], ressourcen: [person("X", ["SI"])] });
    expect(ein.summe.postenFehlend).toBe(2);
    expect(ein.summe.bloeckeImDefizit).toBe(1);
    const drei = lauf({ bedarfe: [bedarf("A", [["SI"]]), bedarf("B", [["SI"]]), bedarf("C", [["SI"]])], ressourcen: [person("X", ["SI"])] });
    expect(drei.summe.postenFehlend).toBe(2);
    expect(drei.summe.bloeckeImDefizit).toBe(2);
  });
  it("R03 : une personne libre, quatre postes le même jour → une seule affectation", () => {
    const r = lauf({ bedarfe: ["A", "B", "C", "D"].map((s) => bedarf(s, [["SI"]])), ressourcen: [person("X", ["SI"])] });
    expect(r.summe.postenBesetzt).toBe(1);
  });
  it("une personne polyvalente va là où elle manque (retour sur un choix temporaire, tableau 7.6)", () => {
    // A·SI : X et Y ; B·SA : X seulement — un premier choix local X→A déclarerait une pénurie évitable.
    const r = lauf({ bedarfe: [bedarf("A", [["SI"]]), bedarf("B", [["SA"]])], ressourcen: [person("X", ["SA", "SI"]), person("Y", ["SI"])] });
    expect(r.summe.postenFehlend).toBe(0);
  });
});

describe("R-B · équipe indivisible", () => {
  it("s'il manque le SI, toute l'équipe est empêchée ; ses 16 Std. sont exposées une fois", () => {
    const r = lauf({ bedarfe: [bedarf("A", [["R"], ["SI"]])], ressourcen: [person("RA", ["R"])] });
    const a = v(r, "A");
    expect(a.zustand).toBe(ZUSTAND.NICHT_MOEGLICH);
    expect(a.fehlend).toEqual([{ funktion: "SI", segment: NACHT, anzahl: 1 }]);
    expect(a.gruende.find((g) => g.code === "TEAM_UNVOLLSTAENDIG").text).toBe("Team nicht vollständig: 1 × SI fehlt. Ohne diese Funktion kann das ganze Team nicht arbeiten (16 Std. betroffen).");
    expect(r.summe.minutenBetroffen).toBe(16 * 60);
    expect(r.summe.minutenBereit).toBe(0);
    expect(r.summe.minutenBesetzbar).toBe(8 * 60);
  });
  it("deux équipes dans un même engagement (`team`) : l'une prête, l'autre empêchée", () => {
    const r = lauf({ bedarfe: [bedarf("A", [["R", 1, "t1"], ["SI", 1, "t1"], ["SA", 1, "t2"]])], ressourcen: [person("P", ["R"]), person("Q", ["SI"])] });
    expect(r.summe.teamsVollstaendig).toBe(1);
    expect(r.summe.minutenBereit).toBe(16 * 60);
    expect(r.summe.minutenBetroffen).toBe(8 * 60);
  });
});

describe("R-B · kern : teilbar et dossier personnel", () => {
  it("`teilbar: true` : le SI manquant n'empêche pas le R ; 8 Std. prêtes, 8 Std. exposées", () => {
    const r = lauf({ bedarfe: [bedarf("A", [["R"], ["SI"]], NACHT, { teilbar: true })], ressourcen: [person("RA", ["R"])] });
    expect(r.summe.teamsVollstaendig).toBe(1);
    expect(r.summe.minutenBereit).toBe(480);
    expect(r.summe.minutenBetroffen).toBe(480);
    expect(v(r, "A").gruende.find((g) => g.code === "FEHLT").text).toBe("1 × SI fehlt (8 Std. betroffen).");
  });
  it("dossier personnel (`maPlanbar` refusé) : exclusion « laut Personalakte », sans motif", () => {
    const p = person("X", []); p.eigenschaften.funktionen = { SI: { gueltig: [], gesperrt: IMMER } };
    const r = lauf({ bedarfe: [bedarf("A", [["SI"]])], ressourcen: [p] });
    expect(v(r, "A").detail.teams[0].posten[0].kandidaten[0].text).toBe("laut Personalakte für SI nicht einsetzbar");
  });
});

describe("R-B · ch. 09 — personnel des trois équipes R + SI (P0, P1, P2, épreuve de résistance)", () => {
  const welt = () => ({
    bedarfe: [bedarf("A", [["R"], ["SI"]], NACHT, { geschuetzt: true }), bedarf("B", [["R"], ["SI"]], NACHT, { geschuetzt: true }), bedarf("C", [["R"], ["SI"]])],
    ressourcen: [person("R-A", ["R"], { baustellen: ["A"] }), person("R-B", ["R"], { baustellen: ["B"] }), person("R-C", ["R"], { baustellen: ["C"] }),
      person("S1", ["SI"], { baustellen: ["A", "B"] }), person("S2", ["SI"], { baustellen: ["C"] })],
  });
  it("9.2 : sans renfort, 5 affectations (40 Std. individuelles), 2 équipes complètes, A ou B reste découvert", () => {
    const r = lauf(welt());
    expect(r.summe.postenBesetzt).toBe(5);
    expect(r.summe.minutenBesetzbar).toBe(40 * 60);
    expect(r.summe.teamsVollstaendig).toBe(2);
    expect(v(r, "C").zustand).toBe(ZUSTAND.BEREIT);
    expect([v(r, "A").zustand, v(r, "B").zustand].sort()).toEqual([ZUSTAND.BEREIT, ZUSTAND.NICHT_MOEGLICH]);
    expect(r.summe.minutenBereit).toBe(32 * 60);   // 40 Std. individuelles ≠ 40 Std. de service prêt
  });
  it("P1 : renfort E-A sur A → les trois équipes complètes, A à confirmer (E-A sans confirmation)", () => {
    const w = welt(); w.ressourcen.push(person("E-A", ["SI"], { baustellen: ["A"], fiktiv: true }));
    const r = lauf(w);
    expect(r.summe.teamsVollstaendig).toBe(3);
    expect(r.zuteilungen.find((z) => z.ressourceId === "S1").engagementId).toBe("B");
    expect(v(r, "A").zustand).toBe(ZUSTAND.ZU_BESTAETIGEN);
    expect(v(r, "B").zustand).toBe(ZUSTAND.BEREIT);
  });
  it("P2 : renfort E-B sur B → S1 passe sur A", () => {
    const w = welt(); w.ressourcen.push(person("E-B", ["SI"], { baustellen: ["B"], fiktiv: true }));
    const r = lauf(w);
    expect(r.summe.teamsVollstaendig).toBe(3);
    expect(r.zuteilungen.find((z) => z.ressourceId === "S1").engagementId).toBe("A");
  });
  it("9.4 : S1 indisponible → il faut les deux renforts pour A+B", () => {
    const w = welt();
    w.ressourcen.find((p) => p.id === "S1").eigenschaften.sperren = [{ von: NACHT.von - 60, bis: NACHT.bis }];
    w.ressourcen.push(person("E-A", ["SI"], { baustellen: ["A"], fiktiv: true }), person("E-B", ["SI"], { baustellen: ["B"], fiktiv: true }));
    const r = lauf(w);
    expect(r.summe.teamsVollstaendig).toBe(3);
    expect(new Set(r.zuteilungen.filter((z) => z.rolle === "SI").map((z) => z.ressourceId))).toEqual(new Set(["E-A", "E-B", "S2"]));
  });
  it("engagements protégés : A et B passent avant C quand une seule équipe ferme peut être sauvée", () => {
    const w = welt();
    w.ressourcen = w.ressourcen.filter((p) => p.id !== "S2");
    w.ressourcen.find((p) => p.id === "S1").eigenschaften.baustellen = ["A", "B", "C"];
    const r = lauf(w);
    expect(v(r, "C").zustand).toBe(ZUSTAND.NICHT_MOEGLICH);
    expect([v(r, "A").zustand, v(r, "B").zustand]).toContain(ZUSTAND.BEREIT);
  });
});

describe("R-B · qualifications à la date, repos et enchaînement", () => {
  it("un titre qui expire pendant la vacation n'est pas valable ; un titre « offen » rend l'équipe à confirmer", () => {
    const p = person("X", []);
    p.eigenschaften.funktionen = { SI: { gueltig: [{ von: -1e9, bis: NACHT.von + 60 }], abgelaufen: [{ von: NACHT.von + 60, bis: 1e9 }] } };
    const r = lauf({ bedarfe: [bedarf("A", [["SI"]])], ressourcen: [p] });
    expect(v(r, "A").detail.teams[0].posten[0].kandidaten[0].gruende).toContain(GRUND.SCHEIN_ABGELAUFEN);
    const q = person("Y", []); q.eigenschaften.funktionen = { SI: { gueltig: [], offen: IMMER } };
    const r2 = lauf({ bedarfe: [bedarf("A", [["SI"]])], ressourcen: [q] });
    expect(v(r2, "A").zustand).toBe(ZUSTAND.ZU_BESTAETIGEN);
    expect(v(r2, "A").gruende.find((g) => g.code === "BESTAETIGUNG_OFFEN").text).toMatch(/Nachweis für SI noch nicht geprüft/);
  });
  it("R04 : dimanche 14–22 puis lundi 6–14 = repos trop court, comme mardi 14–22 puis mercredi 6–14", () => {
    for (const [d1, d2] of [["2026-12-13", "2026-12-14"], ["2026-12-15", "2026-12-16"]]) {
      const r = lauf({ bedarfe: [bedarf("A", [["SI"]], seg(d2, "06:00", "14:00"))], ressourcen: [person("X", ["SI"])],
        zuteilungen: [{ ressourceId: "X", engagementId: "ALT", segment: seg(d1, "14:00", "22:00"), rolle: "SI" }] });
      expect(v(r, "A").zustand).toBe(ZUSTAND.NICHT_MOEGLICH);
      expect(v(r, "A").detail.teams[0].posten[0].kandidaten[0].text).toBe("weniger als 11 Std. Ruhe zur nächsten Schicht");
    }
  });
  it("deux engagements de la demande qui se suivent à moins de 11 Std. se disputent la personne", () => {
    const r = lauf({ bedarfe: [bedarf("A", [["SI"]], seg("2026-12-14", "14:00", "22:00")), bedarf("B", [["SI"]], seg("2026-12-15", "06:00", "14:00"))], ressourcen: [person("X", ["SI"])] });
    expect(r.summe.postenBesetzt).toBe(1);
    const r2 = lauf({ bedarfe: [bedarf("A", [["SI"]], seg("2026-12-14", "06:00", "14:00")), bedarf("B", [["SI"]], seg("2026-12-15", "06:00", "14:00"))], ressourcen: [person("X", ["SI"])] });
    expect(r2.summe.postenBesetzt).toBe(2);
  });
  it("absence : seule l'existence compte, au début de la vacation ; aucun motif dans les textes", () => {
    const p = person("X", ["SI"], { sperren: [{ von: NACHT.von - 10, bis: NACHT.von + 10 }] });
    const r = lauf({ bedarfe: [bedarf("A", [["SI"]])], ressourcen: [p] });
    expect(JSON.stringify(r)).not.toMatch(/krank|urlaub|Urlaub|Krank/);
    expect(v(r, "A").detail.teams[0].posten[0].kandidaten[0].gruende).toEqual([GRUND.GESPERRT]);
  });
});

describe("R-B · sources, doublons, heures distinctes", () => {
  it("règle 1 : une source obligatoire non lue interdit « bereit »", () => {
    const r = personalPruefen({ bedarfe: [bedarf("A", [["SI"]])], ressourcen: [person("X", ["SI"])], quellen: { ...GELESEN, Qualifikationen: "nicht gelesen" } });
    expect(v(r, "A").zustand).toBe(ZUSTAND.ZU_BESTAETIGEN);
    expect(v(r, "A").gruende.find((g) => g.code === "DATEN_FEHLEN").text).toBe("Daten fehlen: Qualifikationen nicht gelesen");
    expect(v(r, "A").quellen.Qualifikationen).toBe("nicht gelesen");
    expect(r.summe.minutenBereit).toBe(0);
  });
  it("un agent compté deux fois (même identifiant deux fois) est détecté et ne tient qu'un poste", () => {
    const r = lauf({ bedarfe: [bedarf("A", [["SI"]]), bedarf("B", [["SI"]])], ressourcen: [person("X", ["SI"]), person("X", ["SI"])] });
    expect(r.hinweise.some((h) => h.code === "PERSON_DOPPELT" && h.ressourceId === "X")).toBe(true);
    expect(r.summe.postenBesetzt).toBe(1);
  });
  it("un agent mis deux fois au même instant dans le plan est détecté ; une seule affectation compte", () => {
    const r = lauf({ bedarfe: [bedarf("A", [["SI"]]), bedarf("B", [["SI"]])], ressourcen: [person("X", ["SI"])],
      zuteilungen: [{ ressourceId: "X", engagementId: "A", segment: NACHT, rolle: "SI" }, { ressourceId: "X", engagementId: "B", segment: NACHT, rolle: "SI" }] });
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0].code).toBe("DOPPELT_EINGEPLANT");
    expect(r.summe.postenBesetzt).toBe(1);
    expect(r.verdikte.every((x) => x.gruende.some((g) => g.code === "DOPPELT_EINGEPLANT"))).toBe(true);
  });
  it("8 Std. ne deviennent jamais 16 : deux causes sur le même poste, puis le même besoin remonté deux fois", () => {
    const p = person("X", ["SI"], { sperren: [{ von: NACHT.von, bis: NACHT.bis }] });
    const zwei = lauf({ bedarfe: [bedarf("A", [["SI"]])], ressourcen: [p], zuteilungen: [{ ressourceId: "X", engagementId: "ALT", segment: NACHT, rolle: "SI" }] });
    expect(zwei.verdikte[0].detail.teams[0].posten[0].kandidaten[0].gruende.sort()).toEqual([GRUND.ANDERWEITIG_EINGEPLANT, GRUND.GESPERRT].sort());
    expect(zwei.summe.minutenBetroffen).toBe(480);
    const doppelt = lauf({ bedarfe: [bedarf("A", [["SI"]]), bedarf("A", [["SI"]])], ressourcen: [] });
    expect(doppelt.verdikte).toHaveLength(1);
    expect(doppelt.summe.minutenGefordert).toBe(480);
    expect(doppelt.summe.minutenBetroffen).toBe(480);
    expect(doppelt.hinweise.some((h) => h.code === "BEDARF_DOPPELT")).toBe(true);
  });
  it("le plan protège un poste tenu ; si la personne n'est plus admissible, ce seul poste est rouvert", () => {
    const zt = [{ ressourceId: "X", engagementId: "A", segment: NACHT, rolle: "SI" }];
    const r = lauf({ bedarfe: [bedarf("A", [["SI"]])], ressourcen: [person("X", ["SI"]), person("Y", ["SI"])], zuteilungen: zt });
    expect(r.zuteilungen[0]).toMatchObject({ ressourceId: "X", fest: true });
    const r2 = lauf({ bedarfe: [bedarf("A", [["SI"]])], ressourcen: [person("X", ["SI"], { sperren: [NACHT] }), person("Y", ["SI"])], zuteilungen: zt });
    expect(r2.zuteilungen[0]).toMatchObject({ ressourceId: "Y", fest: false });
    expect(v(r2, "A").gruende.some((g) => g.code === "PLAN_POSTEN_WIEDER_OFFEN")).toBe(true);
  });
  it("Doppelfunktion du plan (SA/BAE) : la même personne tient deux postes du même Kasten", () => {
    const r = lauf({ bedarfe: [bedarf("A", [["150"], ["250"]])], ressourcen: [person("X", ["150", "250"])],
      zuteilungen: [{ ressourceId: "X", engagementId: "A", segment: NACHT, rolle: "150" }, { ressourceId: "X", engagementId: "A", segment: NACHT, rolle: "250", zweitfunktion: true }] });
    expect(r.summe.postenFehlend).toBe(0);
    expect(r.konflikte).toHaveLength(0);
  });
  it("recherche interrompue : « zu bestätigen », jamais une fausse preuve d'impossibilité", () => {
    const r = lauf({ bedarfe: [bedarf("A", [["SI", 2]])], ressourcen: [person("X", ["SI"])], grenzeKnoten: 1 });
    expect(r.suche.vollstaendig).toBe(false);
    expect(v(r, "A").zustand).toBe(ZUSTAND.ZU_BESTAETIGEN);
    expect(v(r, "A").gruende.some((g) => g.code === "SUCHE_ABGEBROCHEN")).toBe(true);
  });
  it("copie seulement : l'entrée n'est pas modifiée, identifiants stables (même engagement, même id)", () => {
    const e = { bedarfe: [bedarf("A", [["SI"]])], ressourcen: [person("X", ["SI"])], quellen: GELESEN };
    const avant = JSON.stringify(e);
    const r = personalPruefen(e);
    expect(JSON.stringify(e)).toBe(avant);
    expect(r.kopie).toBe(true); expect(r.schreibt).toBe(false);
    expect(r.verdikte[0].kopie).toBe(true);
    expect(r.verdikte[0].id).toBe(stabileId("A", NACHT, "personal"));
    for (const x of r.verdikte) expect(pruefeVerdikt(x).ok).toBe(true);
    expect(personalPruefen(e).verdikte[0].id).toBe(r.verdikte[0].id);
    expect(r.verdikte[0].gruende.some((g) => g.code === "NUR_PERSONAL")).toBe(true);
  });
});
