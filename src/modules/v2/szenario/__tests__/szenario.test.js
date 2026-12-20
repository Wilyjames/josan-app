import { describe, it, expect } from "vitest";
import { gesamtPruefen, variante } from "../gesamt.js";
import { neueBaustellePruefen, vergleichAB, termineAusFenster } from "../neueBaustelle.js";
import { machbarkeitsNachweis, nachweisVeraltet } from "../nachweis.js";
import { NACHT, IMMER, Q, person, welt09, OPTIONEN } from "./_welt09.js";

const E = (r, id) => r.jeEngagement.find((x) => x.engagementId === id);

describe("R-B v2 · personnel + ressources sur le même calendrier", () => {
  it("ch. 09 sans renfort : C prêt côté personnel mais lit et véhicule manquent ; A ou B sans SI", () => {
    const r = gesamtPruefen(welt09());
    expect(r.personal.summe.teamsVollstaendig).toBe(2);
    expect([E(r, "A").domaene.personal.zustand, E(r, "B").domaene.personal.zustand].sort()).toEqual(["bereit", "nicht_moeglich"]);
    expect(E(r, "B").domaene.fahrzeug.fahrzeugId).toBe("V-R");        // V-B en panne : la réserve
    expect(E(r, "C").domaene.fahrzeug.zustand).toBe("nicht_moeglich");  // V-R tenu par B (protégé), pas de location
    expect(E(r, "C").domaene.bett.personenNaechte).toMatchObject({ soll: 2, nachgewiesen: 1, fehlt: 1 });
    expect(E(r, "C").zustand).toBe("nicht_moeglich");
    expect(r.kopie).toBe(true); expect(r.schreibt).toBe(false);
  });
  it("le conducteur vient de l'équipe affectée : sans permis dans l'équipe, tout l'équipage est empêché", () => {
    const w = welt09();
    for (const p of w.personal.ressourcen) p.eigenschaften.fuehrerschein = "ungueltig";
    const r = gesamtPruefen(variante(w, { ohneEngagements: ["B", "C"] }));
    expect(E(r, "A").domaene.fahrzeug.gruende.map((g) => g.code)).toContain("FAHRER_FEHLT");
    expect(E(r, "A").zustand).toBe("nicht_moeglich");
  });
});

describe("R-B v2 · §7.7 nouveau chantier, dates, A/B", () => {
  const welt = (verf) => ({ engagements: [], personal: { ressourcen: [{ ...person("X", ["SI"]), verfuegbar: verf.X }, { ...person("Y", ["SI"]), verfuegbar: verf.Y }], zuteilungen: [], quellen: Q } });
  const tag = (iso) => { const t = termineAusFenster(iso, iso, "00:00", "24:00", { wochenende: true })[0]; return [t]; };
  const vorlage = { engagementId: "N", baustelle: "N", posten: [{ funktion: "SI", anzahl: 2, pflicht: true }] };
  const termine = termineAusFenster("2026-12-14", "2026-12-15", "06:00", "14:00");
  it("termineAusFenster : un départ par jour ouvré, week-end seulement si permis", () => {
    expect(termineAusFenster("2026-12-18", "2026-12-21", "06:00", "14:00")).toHaveLength(2);
    expect(termineAusFenster("2026-12-18", "2026-12-21", "06:00", "14:00", { wochenende: true })).toHaveLength(4);
  });
  it("R40 : X lundi seulement, Y mardi seulement → 2 jours-personnes théoriques, aucune date, 0 Std. sur 16", () => {
    const r = neueBaustellePruefen(welt({ X: tag("2026-12-14"), Y: tag("2026-12-15") }), vorlage, termine);
    expect(r.spalten.map((s) => s.zustand)).toEqual(["nicht_moeglich", "nicht_moeglich"]);
    expect(r.spalten.reduce((n, s) => n + s.personenTageTheoretisch, 0)).toBe(2);
    expect(r.spalten[0].minuten).toMatchObject({ gefordert: 960, bereit: 0, individuell: 480 });
    expect(r.spalten[0].aenderung).toBe("Verstärkung für 1 × SI am 2026-12-14 beschaffen oder einen anderen Termin verhandeln.");
    expect(r.moeglicheTermine).toEqual([]);
  });
  it("R41 : les deux libres lundi → lundi possible, mardi non ; séjour de deux jours indissociables : impossible", () => {
    const w = welt({ X: tag("2026-12-14"), Y: tag("2026-12-14") });
    const r = neueBaustellePruefen(w, vorlage, termine);
    expect(r.moeglicheTermine).toEqual(["2026-12-14"]);
    expect(r.spalten[0].minuten.bereit).toBe(960);
    const zwei = neueBaustellePruefen(w, { ...vorlage, tage: 2, uhr: { von: "06:00", bis: "14:00" } }, [termine[0]]);
    expect(zwei.spalten[0].zustand).toBe("nicht_moeglich");
    expect(zwei.spalten[0].segmente).toHaveLength(2);
  });
  it("les engagements protégés sont recalculés avec le nouveau chantier : C ne leur prend rien", () => {
    const w = welt09(); w.engagements = w.engagements.filter((e) => e.engagementId !== "C");
    w.personal.ressourcen.push(person("E-A", ["SI"], { baustellen: ["A"] }));
    const r = neueBaustellePruefen(w, { engagementId: "C", baustelle: "C", posten: [{ funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }] }, [NACHT]);
    expect(r.spalten[0].verletzt).toEqual([]);
    expect(r.basis.jeEngagement.map((x) => x.zustand)).toEqual(["bereit", "bereit"]);
  });
  it("A/B : P1 (E-A) contre P2 (E-B) diffèrent par les affectations ; deux variantes identiques ne sont pas deux choix", () => {
    const [ea, eb] = OPTIONEN;
    const ab = vergleichAB(welt09(), { name: "mit E-A", plusRessourcen: ea.plusRessourcen }, { name: "mit E-B", plusRessourcen: eb.plusRessourcen });
    expect(ab.gleich).toBe(false);
    expect(ab.a.kurz.zuteilungen).toContain("S1>B:SI");
    expect(ab.b.kurz.zuteilungen).toContain("S1>A:SI");
    const gleich = vergleichAB(welt09(), { name: "A", plusRessourcen: ea.plusRessourcen }, { name: "B", plusRessourcen: ea.plusRessourcen });
    expect(gleich.gleich).toBe(true);
    expect(gleich.text).toMatch(/keine echte Alternative/);
  });
});

describe("R-B v2 · §7.9 justificatif de faisabilité", () => {
  it("dit pourquoi, avec qui (identifiants), la certitude, la réserve, la première échéance ; le conflit avec une alternative testée", () => {
    const w = welt09(); w.engagements = w.engagements.filter((e) => e.engagementId !== "C");
    const r = gesamtPruefen(w);
    const n = machbarkeitsNachweis(w, r, { gelesenAm: NACHT.von - 360 });
    const zA = n.zeilen.find((z) => z.engagementId === "A"), zB = n.zeilen.find((z) => z.engagementId === "B");
    const ok = [zA, zB].find((z) => z.zustand === "bereit"), leer = [zA, zB].find((z) => z.zustand === "nicht_moeglich");
    expect(ok.gewissheit).toMatch(/^Geprüft/);
    expect(ok.mitWem.map((p) => p.ressourceId).sort()).toEqual(["S1", ok.engagementId === "A" ? "R-A" : "R-B"].sort());
    expect(ok.ressourcen.find((x) => x.domaene === "fahrzeug").ressourceIds).toHaveLength(1);
    expect(ok.ersteRisikoFrist).toBeNull();
    expect(leer.ersteRisikoFrist).toBe(NACHT.von);
    expect(leer.konflikt.verschiedeneRessourcen).toBe(1);
    expect(leer.konflikt.konkurrenten).toEqual([ok.engagementId]);
    expect(leer.konflikt.alternative).toMatchObject({ art: "verstaerkung", funktion: "SI", loest: true });
    expect(leer.reserve.SI).toBe(0);
    expect(JSON.stringify(n)).not.toMatch(/krank|urlaub/i);
    expect(n.stand.gelesenAm).toBe(NACHT.von - 360);
  });
  it("toute modification d'un élément utilisé rend le justificatif « à revoir » et dit quoi", () => {
    const w = welt09();
    const n = machbarkeitsNachweis(w, gesamtPruefen(w));
    expect(nachweisVeraltet(n, welt09()).veraltet).toBe(false);
    const w2 = welt09(); w2.fahrzeug.fahrzeuge[2].eigenschaften.status = "werkstatt";
    const v = nachweisVeraltet(n, w2);
    expect(v).toMatchObject({ veraltet: true, geaendert: ["fahrzeuge"] });
    expect(v.text).toBe("Nachweis neu prüfen: geändert haben sich fahrzeuge.");
  });
});
