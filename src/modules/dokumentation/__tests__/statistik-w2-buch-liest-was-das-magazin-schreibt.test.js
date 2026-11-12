// ============================================================
//  statistik W2 · W3 · W5 (10.11.2026) — LE WIRTSCHAFTSBUCH LIT CE QUE LE
//  MAGASIN ÉCRIT. Même faute que D4 (« betrag » contre « netto »), trois
//  autres tableaux. Chaque ligne de ce banc passe par le VRAI écrivain
//  (statistikRepository, entscheidungRepository) — pas par une forme inventée
//  pour le livre.
//
//   W2 « Eigene Kosten » : la colonne Bezeichnung lisait `titel` ; le magasin
//      écrit `bezeichnung` → « — » sur chaque ligne. Et un coût MENSUEL saisi
//      en janvier manquait à la liste de novembre alors que le résultat de
//      novembre le porte (le moteur le déplie, `expandRecurring`).
//   W3 « Entscheidungen » : Ziel lisait `ziel`/`zielText` (le magasin écrit
//      `potenzialKosten`/`potenzialErloes`), Von lisait `akteur`/`von` (le
//      magasin écrit `verantwortlich`) ; et « offen » se décidait par
//      /erledigt|abgeschlossen|erreicht/ — aucun des huit statuts de la maison
//      ne s'écrit ainsi : une décision « Wirkung bestätigt » restait
//      « Entscheidung offen » pour toujours. Le Cockpit, lui, la tient close.
//   W5 « Kostenpositionen » : Wirkung, Status, Kategorie et Quelle sortaient
//      en clés du magasin (« pauschal_tage », « vorschlag »).
//  Monde inventé et anonyme.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { statistikRepository } from "../../statistik/repository.js";
import { entscheidungRepository } from "../../statistik/entscheidungen.js";
import { kostenZuordnungListe, rentabilitaetJeBaustelle, expandRecurring } from "../../statistik/logic.js";
import { pilotUebersicht } from "../../statistik/wirtschaft.js";
import { wirtschaftsbuch } from "../buecher/statistik.js";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de novembre 2026 ;
//  sans horloge tenue il rougit dès le 25.11 / 01.12.2026 / 01.01.2027 (rejeu daté). Tenue dès le chargement
//  (le monde du banc peut se calculer à la collecte), rendue à la fin. Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });

const NOV = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
const JETZT = new Date("2026-11-20T10:00:00");
const EINSAETZE = [{ id: "e1", date: "2026-11-03", baustelle: "BS-Probe", kunde: "Kunde Muster", wi: "2026-W45", tag: "Di", wirk: { zaehlt: true } }];
const rent = (kostenPositionen = []) => rentabilitaetJeBaustelle({ einsaetze: EINSAETZE, lohnBy: { e1: 500 }, erloes: { e1: 2000 },
  kostenPositionen, periode: "monat", ankerIso: "2026-11-01" });
const tab = (buch, art, titel = "") => buch.objekte.find((o) => o.art === art).bloecke.find((b) => b.typ === "tabelle" && (!titel || b.titel === titel));
const spalte = (t, name) => t.zeilen.map((z) => z[t.kopf.indexOf(name)]);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Statistik Probe", rolle: "Statistiker" });
});

describe("statistik W2 — Eigene Kosten du Statistiker", () => {
  it("① la Bezeichnung saisie se lit dans le livre ; aucune colonne ne sort « — » partout", async () => {
    await statistikRepository.eigeneKostenSpeichern({ kategorie: "fremdleistung", bezeichnung: "Fremdleistung Sicherung", betrag: 480, datum: "2026-11-04", baustelle: "BS-Probe", verteilungsregel: "direkt" });
    const { eigeneKosten } = await statistikRepository.uebersicht();
    const { buch } = wirtschaftsbuch({ rent: rent(eigeneKosten), kostenListe: [], eigeneKosten, entscheidungen: [], regeln: {}, rechnungen: [] }, { spanne: NOV, jetzt: JETZT });
    const t = tab(buch, "eigene");
    expect(spalte(t, "Bezeichnung")).toEqual(["Fremdleistung Sicherung"]);
    expect(spalte(t, "Betrag")).toEqual(["480,00 €"]);
    expect(spalte(t, "Baustelle")).toEqual(["BS-Probe"]);
    expect(buch.warnungen.join(" | ")).not.toMatch(/Bezeichnung/);
  });

  it("② un Leasing mensuel saisi le 15.01. figure dans le livre de novembre, à sa date de novembre — comme dans le résultat", async () => {
    await statistikRepository.eigeneKostenSpeichern({ kategorie: "leasing", bezeichnung: "Leasing Probe", betrag: 300, datum: "2026-01-15", rhythmus: "monatlich", verteilungsregel: "pro_kopf_tag" });
    const { eigeneKosten } = await statistikRepository.uebersicht();
    const r = rent(expandRecurring(eigeneKosten, { bis: "2026-11-30" }));   // l'écran déplie avant le moteur (firmenkosten.js#kostenPositionenFuer)
    expect(r.summe.kosten, "le résultat de novembre porte 300 € de Leasing").toBe(800);
    const { buch } = wirtschaftsbuch({ rent: r, kostenListe: [], eigeneKosten, entscheidungen: [], regeln: {}, rechnungen: [] }, { spanne: NOV, jetzt: JETZT });
    const t = tab(buch, "eigene");
    expect(t.zeilen).toHaveLength(1);
    expect(spalte(t, "Datum")).toEqual(["15.11.2026"]);
    expect(spalte(t, "Betrag")).toEqual(["300,00 €"]);
    expect(spalte(t, "Rhythmus")).toEqual(["monatlich"]);
  });
});

describe("statistik W3 — Entscheidungen", () => {
  it("③ Ziel = le potentiel saisi, Verantwortlich = le responsable saisi", async () => {
    const e = await entscheidungRepository.vorschlagen({ baustelle: "BS-Probe", problem: "Unterkunft zu teuer", massnahme: "Haus wechseln",
      verantwortlich: "Leitung Probe", potenzialKosten: 300, potenzialErloes: 50 }, "Statistik Probe");
    expect(e.status).toBe("Vorgeschlagen");
    const entscheidungen = await entscheidungRepository.liste();
    const { buch } = wirtschaftsbuch({ rent: rent(), kostenListe: [], eigeneKosten: [], entscheidungen, regeln: {}, rechnungen: [] }, { spanne: NOV, jetzt: JETZT });
    const t = tab(buch, "baustelle", "Entscheidungen");
    expect(spalte(t, "Maßnahme")).toEqual(["Haus wechseln"]);
    expect(spalte(t, "Ziel")).toEqual(["350,00 €"]);
    expect(spalte(t, "Verantwortlich")).toEqual(["Leitung Probe"]);
    expect(buch.offen.map((o) => [o.was, o.wer])).toEqual([["Entscheidung offen", "Leitung Probe"]]);
  });

  it("④ « Wirkung bestätigt » n'est plus « offen » — le livre compte comme le Cockpit", async () => {
    const e = await entscheidungRepository.vorschlagen({ baustelle: "BS-Probe", problem: "Unterkunft zu teuer", massnahme: "Haus wechseln",
      verantwortlich: "Leitung Probe", potenzialKosten: 300 }, "Statistik Probe");
    for (const st of ["In Prüfung", "Entschieden", "In Umsetzung", "Umgesetzt"]) await entscheidungRepository.statusSetzen(e.id, st, "Leitung Probe", "ok");
    await entscheidungRepository.wirkungErfassen(e.id, 300, "Statistik Probe", "gemessen");
    await entscheidungRepository.vorschlagen({ baustelle: "BS-Probe", problem: "Fahrtkosten", massnahme: "Fahrgemeinschaft",
      verantwortlich: "Leitung Probe", potenzialKosten: 100 }, "Statistik Probe");
    const entscheidungen = await entscheidungRepository.liste();
    expect(entscheidungen.map((x) => x.status).sort()).toEqual(["Vorgeschlagen", "Wirkung bestätigt"]);
    const r = rent();
    const cockpit = pilotUebersicht({ zeilen: r.zeilen, entscheidungen }).rows[0].entscheidungenOffen;
    const { buch } = wirtschaftsbuch({ rent: r, kostenListe: [], eigeneKosten: [], entscheidungen, regeln: {}, rechnungen: [] }, { spanne: NOV, jetzt: JETZT });
    const k = Object.fromEntries(buch.kennzahlen.map((x) => [x.label, x.wert]));
    expect(cockpit).toBe(1);
    expect(k["Entscheidungen offen"]).toBe(cockpit);
    expect(buch.offen.filter((o) => o.was === "Entscheidung offen")).toHaveLength(1);
    // la décision close reste DOCUMENTÉE dans le livre de sa période, avec son résultat
    const t = tab(buch, "baustelle", "Entscheidungen");
    expect(spalte(t, "Status").sort()).toEqual(["Vorgeschlagen", "Wirkung bestätigt"]);
  });
});

describe("statistik W5 — Kostenpositionen : les mots de l'écran", () => {
  it("⑤ Wirkung, Status, Kategorie, Quelle se lisent en clair ; un Vorschlag refusé ne porte plus la Baustelle refusée", async () => {
    const pos = [
      { id: "kp-1", kategorie: "psa_kleidung", bezeichnung: "Warnwesten", betrag: 120, datum: "2026-11-05", quelle: "psa_bestellung", erstelltRolle: "verwaltung" },
      { id: "kp-2", kategorie: "frei", kategorieFrei: "Gutachten", bezeichnung: "Gutachten Probe", betrag: 200, datum: "2026-11-06", verteilungsregel: "direkt", baustelle: "BS-Probe" },
    ];
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-2", status: "abgelehnt", akteur: "Statistik Probe", grund: "gehört allen" });
    const { zuordnungen } = await statistikRepository.uebersicht();
    const kostenListe = kostenZuordnungListe({ kostenPositionen: pos, decisions: zuordnungen, baustellen: ["BS-Probe"] });
    const { buch } = wirtschaftsbuch({ rent: rent(pos), kostenListe, eigeneKosten: [], entscheidungen: [], regeln: {}, rechnungen: [] }, { spanne: NOV, jetzt: JETZT });
    const t = tab(buch, "kosten");
    const zeile = (name) => Object.fromEntries(t.kopf.map((k, i) => [k, t.zeilen.find((z) => z[t.kopf.indexOf("Bezeichnung")] === name)[i]]));
    const a = zeile("Warnwesten"), b = zeile("Gutachten Probe");
    expect(a.Status).toBe("Vorschlag offen");
    expect(a["Baustelle / Wirkung"]).toMatch(/^Pauschal auf alle Baustellen/);
    expect(a.Quelle).toBe("Verwaltung");
    expect(a.Kategorie).not.toBe("psa_kleidung");
    expect(b.Status).toBe("abgelehnt (pauschal)");
    expect(b["Baustelle / Wirkung"]).toBe("pauschal verteilt");
    expect(b.Kategorie).toBe("Gutachten");
    expect(JSON.stringify(t.zeilen)).not.toMatch(/pauschal_tage|"vorschlag"|psa_bestellung/);
    expect(t.summe[t.kopf.indexOf("Betrag")]).toBe("320,00 €");
  });
});
