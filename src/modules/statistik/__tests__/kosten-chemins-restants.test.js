// ============================================================
//  12.08 · LES TROIS CHEMINS DE COÛT JAMAIS VÉRIFIÉS
//
//  Le scénario du 11.08 a couvert pro_kopf_tag, umsatzanteil, direkt,
//  schichtenanteil, gleichverteilung, nicht_umlegen, la récurrence mensuelle,
//  le taux €/Einsatztag et le Leistungszeitraum. Restaient trois chemins :
//
//    · `aufteilen` (%)              — répartir UN coût sur plusieurs chantiers
//    · `quartalsweise` / `jaehrlich` — les deux autres récurrences
//    · `€/Einsatz`                   — l'autre unité de taux
//
//  Ce banc les mesure sur le moteur, avec des montants calculés à la main.
//  Un banc qui TROUVE un défaut est concluant : un nombre faux est faux
//  partout. Un banc qui passe ne prouve pas l'écran — c'est dit, et la
//  mesure au navigateur reste due.
// ============================================================
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle, expandRecurring } from "../logic.js";

const einsatz = (baustelle, iso, id) => ({
  id, baustelle, kunde: "", anr: "", date: new Date(iso + "T12:00:00"),
  wi: 0, tag: +iso.slice(8, 10), wirk: { zaehlt: true },
});

/** Trois chantiers : A deux jours (donc deux Schichten), B et C un chacun. */
const EINSAETZE = [
  einsatz("A", "2026-08-03", "e1"), einsatz("A", "2026-08-04", "e2"),
  einsatz("B", "2026-08-05", "e3"), einsatz("C", "2026-08-06", "e4"),
];

const lauf = (kostenPositionen) => rentabilitaetJeBaustelle({
  einsaetze: EINSAETZE, kostenPositionen, decisions: {}, besondereKosten: 0,
  periode: "jahr", ankerIso: new Date("2026-06-15T12:00:00"),
});
const teil = (r, b) => (r.zeilen.find((x) => x.baustelle === b) || {});

describe("① aufteilen — un coût réparti en pourcentages", () => {
  const kost = (aufteilung, betrag = 1000) => ({ id: "k1", kategorie: "fremdleistung",
    betrag, datum: "2026-08-05", bezeichnung: "Kran", verteilungsregel: "aufteilen", aufteilung });

  it("70 / 30 tombe juste, et va en Sonstige (c'est un coût direct)", () => {
    const r = lauf([kost([{ baustelle: "A", prozent: 70 }, { baustelle: "B", prozent: 30 }])]);
    expect(teil(r, "A").sonstige).toBe(700);
    expect(teil(r, "B").sonstige).toBe(300);
    expect(teil(r, "C").sonstige, "C n'est pas nommé — il ne reçoit rien").toBe(0);
  });

  it("…et rien ne part au pool pauschal", () => {
    const r = lauf([kost([{ baustelle: "A", prozent: 70 }, { baustelle: "B", prozent: 30 }])]);
    expect(r.pauschal.gesamt).toBe(0);
  });

  it("un tiers/tiers/tiers ne perd pas le centime — la dernière part l'absorbe", () => {
    const r = lauf([kost([{ baustelle: "A", prozent: 33.33 }, { baustelle: "B", prozent: 33.33 },
      { baustelle: "C", prozent: 33.34 }], 100)]);
    const somme = ["A", "B", "C"].reduce((s, b) => s + teil(r, b).sonstige, 0);
    expect(Math.round(somme * 100) / 100).toBe(100);
  });

  it("une catégorie `material` va bien en Material, pas en Sonstige", () => {
    const r = lauf([{ ...kost([{ baustelle: "A", prozent: 100 }]), kategorie: "material" }]);
    expect(teil(r, "A").material).toBe(1000);
    expect(teil(r, "A").sonstige).toBe(0);
  });

  it("des pourcentages qui ne font pas 100 sont normalisés — le FILET, pas la porte", () => {
    // Le moteur répartit la TOTALITÉ du coût au prorata : 60 + 20 donne
    // 75 % / 25 %. C'est voulu — un coût ne doit jamais s'évaporer, y compris
    // sur une donnée ancienne ou importée.
    //
    // Ce qui manquait, c'est la PORTE : la saisie acceptait 60 + 20 sans un
    // mot (n°84, corrigé — voir `aufteilungFehler` plus bas). Le filet reste,
    // et c'est bien : il rattrape ce qui passerait à côté de la porte.
    const r = lauf([kost([{ baustelle: "A", prozent: 60 }, { baustelle: "B", prozent: 20 }])]);
    expect(teil(r, "A").sonstige).toBe(750);
    expect(teil(r, "B").sonstige).toBe(250);
    const somme = teil(r, "A").sonstige + teil(r, "B").sonstige;
    expect(somme, "la totalité est répartie, pas 80 %").toBe(1000);
  });
});

describe("② les deux autres récurrences", () => {
  const kp = (rhythmus, datum) => ({ id: "r1", kategorie: "leasing", betrag: 500,
    datum, bezeichnung: "Leasing", rhythmus, verteilungsregel: "pro_kopf_tag" });

  it("quartalsweise depuis février → quatre occurrences en 2026", () => {
    const occ = expandRecurring([kp("quartalsweise", "2026-02-15")])
      .filter((x) => x.datum.startsWith("2026"));
    expect(occ.map((x) => x.datum)).toEqual(["2026-02-15", "2026-05-15", "2026-08-15", "2026-11-15"]);
  });

  it("jährlich depuis mars → une seule occurrence en 2026", () => {
    const occ = expandRecurring([kp("jaehrlich", "2026-03-01")])
      .filter((x) => x.datum.startsWith("2026"));
    expect(occ).toHaveLength(1);
  });

  it("…et le pool porte bien 4 × 500 € pour le trimestriel", () => {
    const r = rentabilitaetJeBaustelle({
      einsaetze: EINSAETZE, kostenPositionen: expandRecurring([kp("quartalsweise", "2026-02-15")]),
      decisions: {}, besondereKosten: 0, periode: "jahr", ankerIso: new Date("2026-06-15T12:00:00"),
    });
    expect(r.pauschal.gesamt).toBe(2000);
  });

  it("`guelltigBis` arrête la série — un contrat qui finit ne court pas", () => {
    const occ = expandRecurring([{ ...kp("quartalsweise", "2026-02-15"), guelltigBis: "2026-06-30" }]);
    expect(occ.map((x) => x.datum)).toEqual(["2026-02-15", "2026-05-15"]);
  });

  it("une occurrence répétée garde le MÊME id — la décision de Zuordnung suit", () => {
    const occ = expandRecurring([kp("quartalsweise", "2026-02-15")]);
    expect(new Set(occ.map((x) => x.id)).size).toBe(1);
    expect(occ.filter((x) => x._wiederkehrend).length).toBeGreaterThan(0);
  });
});

describe("③ le taux €/Einsatz", () => {
  const satz = (einheit, wert) => ({ id: "s1", kategorie: "verpflegung", satzModus: "satz",
    satz: wert, einheit, datum: "2026-08-05", bezeichnung: "VMA", verteilungsregel: "pro_kopf_tag" });

  it("€/Einsatz compte les SCHICHTEN — 4 ici", () => {
    const r = lauf([satz("einsatz", 15)]);
    expect(r.pauschal.gesamt).toBe(60);
  });

  it("€/Einsatztag compte les JOURS — 4 aussi, mais pour une autre raison", () => {
    // A a deux jours distincts : jours et Schichten coïncident dans ce jeu.
    const r = lauf([satz("einsatztag", 15)]);
    expect(r.pauschal.gesamt).toBe(60);
  });

  it("…et les deux DIVERGENT dès que deux personnes tiennent le même jour", () => {
    // Deux Einsätze le MÊME jour sur A : 1 jour, 2 Schichten.
    const meme = [einsatz("A", "2026-08-03", "e1"), { ...einsatz("A", "2026-08-03", "e1b") },
      einsatz("B", "2026-08-05", "e3")];
    const mit = (kp) => rentabilitaetJeBaustelle({ einsaetze: meme, kostenPositionen: [kp],
      decisions: {}, besondereKosten: 0, periode: "jahr", ankerIso: new Date("2026-06-15T12:00:00") });
    expect(mit(satz("einsatztag", 10)).pauschal.gesamt, "2 jours").toBe(20);
    expect(mit(satz("einsatz", 10)).pauschal.gesamt, "3 Schichten").toBe(30);
  });
});

// ============================================================
//  12.08 · DÉFAUT n°84 — la normalisation silencieuse, refusée.
// ============================================================
import { aufteilungFehler, eigeneKostenFehler } from "../logic.js";

describe("n°84 · des pourcentages qui ne font pas 100 se disent", () => {
  const base = { kategorie: "fremdleistung", betrag: 1000, verteilungsregel: "aufteilen" };

  it("70 / 30 passe", () => {
    expect(aufteilungFehler({ ...base, aufteilung: [
      { baustelle: "A", prozent: 70 }, { baustelle: "B", prozent: 30 }] })).toBeNull();
  });

  it("60 / 20 est REFUSÉ, et le total obtenu est nommé", () => {
    const f = aufteilungFehler({ ...base, aufteilung: [
      { baustelle: "A", prozent: 60 }, { baustelle: "B", prozent: 20 }] });
    expect(f).toContain("80");
    expect(f).toContain("100");
  });

  it("les tiers restent saisissables — 33,33 × 3 = 99,99", () => {
    expect(aufteilungFehler({ ...base, aufteilung: [
      { baustelle: "A", prozent: 33.33 }, { baustelle: "B", prozent: 33.33 },
      { baustelle: "C", prozent: 33.34 }] })).toBeNull();
  });

  it("une répartition sans aucun chantier est refusée", () => {
    expect(aufteilungFehler({ ...base, aufteilung: [{ baustelle: "", prozent: 100 }] }))
      .toContain("mindestens eine Baustelle");
  });

  it("la porte de saisie porte la règle — pas seulement l'écran", () => {
    const f = eigeneKostenFehler({ ...base, aufteilung: [
      { baustelle: "A", prozent: 60 }, { baustelle: "B", prozent: 20 }] });
    expect(f).toContain("100 %");
  });

  it("les autres modes ne sont pas concernés", () => {
    expect(aufteilungFehler({ ...base, verteilungsregel: "pro_kopf_tag" })).toBeNull();
  });
});
