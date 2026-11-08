// ============================================================
//  R33 · DOKUMENTATION — LA MITARBEITER-CHRONIK ET LES MONTANTS DE PAIE.
//
//  Règle (W3/W4, 27.10.2026, `sonder.verdienst_je_person`) : un montant de
//  paie PAR PERSONNE ne se lit que par Administrator, Geschäftsführung et
//  Lohnbuchhaltung. Décision ③ du 12.09.2026 : le Teamleiter reçoit la
//  fassung SANS montants.
//
//  Ce qui était cassé : la Mitarbeiter-Chronik (une seule personne, donc
//  chaque euro de son Lohnbuch EST un montant par personne) n'avait jamais de
//  fassung sans montants. La Geschäftsführung l'envoyait au Teamleiter →
//  `fuerEmpfaenger` rendait la pièce entière, Brutto, Grundlohn, Zuschläge
//  compris. Et l'archive de l'Abteilung « Mitarbeiter-Chronik », que le
//  Teamleiter ouvre sur son propre écran, lui montrait la pièce de la
//  Geschäftsführung avec ses montants.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { isoDay } from "../../../lib/dates.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { dokumentationRepository } from "../repository.js";

const euroZellen = (dok) => (dok.bloecke || []).filter((b) => b.typ === "tabelle")
  .flatMap((b) => [...b.zeilen.flat(), ...(b.summe || [])]).filter((c) => /\d,\d{2}\s?€/.test(String(c)));

describe("R33 · Mitarbeiter-Chronik : pas de montant de paie par personne chez le Teamleiter", () => {
  let name = "";
  const datum = isoDay(new Date());
  beforeAll(async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    setVerlaufAkteur(null);
    const { demoSpielen } = await import("../../../__tests__/demo-welt-deckung.test.js");
    await demoSpielen();
    // Un homme payé ce mois-ci dans la démo : sa ligne du Lohnbuch porte des euros.
    const lohn = await dokumentationRepository.zusammenstellen({ abteilungId: "lohn", art: "monat", datum, drole: "chefin", akteur: "Sabine" });
    const o = lohn.buch.objekte.find((x) => x.art === "mitarbeiter");
    name = o ? o.titel : "";
  }, 180000);

  it("la chronique tirée par la Geschäftsführung a une fassung sans montants, et c'est elle qui part au Teamleiter", async () => {
    expect(name, "la démo paie au moins un homme ce mois-ci").toBeTruthy();
    const r = await dokumentationRepository.zusammenstellen({ abteilungId: "mitarbeiter", art: "monat", datum, drole: "chefin", akteur: "Sabine", fokus: name });
    expect(euroZellen(r.dok).length, "la Geschäftsführung voit les montants de la paie").toBeGreaterThan(0);
    const fuerTl = dokumentationRepository.fuerEmpfaenger(r, "teamleiter");
    expect(fuerTl, "une fassung à part pour le Teamleiter").not.toBe(r.dok);
    // Le chiffre de tête « Brutto » se tait, et les lignes de paie (Grundlohn,
    // Brutto en euros) de la page Lohnbuchhaltung n'existent pas dans sa fassung.
    const kpi = (d) => (d.bloecke.find((b) => b.typ === "kpis") || { kpis: [] }).kpis.find((k) => k.label === "Brutto");
    expect(kpi(r.dok).wert, "la Geschäftsführung lit le Brutto de l'homme").toMatch(/€/);
    expect(kpi(fuerTl).wert, "le Teamleiter ne le lit pas").toBe("—");
    const lohnZeilen = (d) => JSON.stringify(d.bloecke).match(/"(Grundlohn|Brutto)","[^"]*€"/g) || [];
    expect(lohnZeilen(r.dok).length, "la fassung entière porte les lignes de paie").toBeGreaterThan(0);
    expect(lohnZeilen(fuerTl), "aucune ligne de paie en euros chez le Teamleiter").toEqual([]);
    expect(dokumentationRepository.fuerEmpfaenger(r, "chefin")).toBe(r.dok);
  }, 240000);

  it("l'archive de la chronique ne montre pas au Teamleiter la pièce avec montants", async () => {
    const r = await dokumentationRepository.erstellen({ abteilungId: "mitarbeiter", art: "monat", datum, drole: "chefin", akteur: "Sabine", fokus: name });
    expect(r.archiv && r.archiv.nummer, "la pièce de la Geschäftsführung est archivée").toBeTruthy();
    const chefin = await dokumentationRepository.archivListe({ abteilungIds: ["mitarbeiter"], drole: "chefin" });
    expect(chefin.some((e) => e.id === r.archiv.id), "la Geschäftsführung la retrouve").toBe(true);
    const tl = await dokumentationRepository.archivListe({ abteilungIds: ["mitarbeiter"], drole: "teamleiter" });
    expect(tl.some((e) => e.id === r.archiv.id), "le Teamleiter ne la voit pas").toBe(false);
    // Sa propre chronique (tirée sous son profil, sans montants), il la retrouve.
    const eigen = await dokumentationRepository.erstellen({ abteilungId: "mitarbeiter", art: "monat", datum, drole: "teamleiter", akteur: "Tom", fokus: name });
    const tl2 = await dokumentationRepository.archivListe({ abteilungIds: ["mitarbeiter"], drole: "teamleiter" });
    expect(tl2.some((e) => e.id === eigen.archiv.id), "sa propre pièce reste dans son archive").toBe(true);
  }, 240000);
});

// ============================================================
//  R33 · LA CHRONIQUE DU TEAMLEITER SE DISAIT COMPLÈTE.
//
//  Sous le profil Teamleiter, les livres des Abteilungen qu'il ne documente
//  pas tombaient un à un, et la chronique les taisait. Depuis le
//  Inhaber-Entscheid du 27.10.2026 (« oui » : le Teamleiter lit TOUS les
//  Teilbücher, sans € et sans santé — r33-chronik-teamleiter-liest-alles), il
//  n'en tombe plus aucun ; la règle « ce qui manque se nomme » reste celle du
//  constructeur, mesurée ici sur lui.
// ============================================================
describe("R33 · Mitarbeiter-Chronik : ce qui manque se nomme, le nom se lit", () => {
  const datum = isoDay(new Date());
  it("la chronique du Teamleiter nomme la personne et se dit complète — elle l'est", async () => {
    const r = await dokumentationRepository.zusammenstellen({ abteilungId: "mitarbeiter", art: "monat", datum,
      drole: "teamleiter", akteur: "Tom", fokus: "Dorian Hellmann" });
    const h = r.buch.hinweise.join(" ");
    expect(h, "le nom de la personne").toContain("Mitarbeiter-Chronik — Dorian Hellmann:");
    expect(h, "aucune Abteilung absente").not.toMatch(/Nicht enthalten:/);
  }, 240000);

  it("un livre qui tombe se nomme toujours (constructeur)", async () => {
    const { mitarbeiterChronik } = await import("../buecher/mitarbeiter.js");
    const { buch } = mitarbeiterChronik({ name: "Dorian Hellmann", buecher: {}, labels: {},
      fehlend: [{ id: "lohn", label: "Lohnbuchhaltung", grund: "x" }] }, { spanne: { von: datum, bis: datum } });
    const h = buch.hinweise.join(" ");
    expect(h).toMatch(/Nicht enthalten:.*Lohnbuchhaltung/);
    expect(h).not.toMatch(/in allen Abteilungen betrifft/);
  });
});
