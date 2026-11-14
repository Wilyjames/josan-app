// MOD-UNTERKUNFT-1111 — audit de menue.js, glocken.js, kwBelegung.js,
// verbund.js, erfahrung.js, planFreigabe.js. Bancs de COMPORTEMENT.
import { describe, it, expect } from "vitest";
import { unterkunftFehltListe } from "../menue.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { planEintraegeAb } from "../glocken.js";
import { nahBeieinander, verbundeBilden } from "../verbund.js";
import { naeheZwischen } from "../erfahrung.js";
import { sucheAufgabe, freigabeHinweis } from "../planFreigabe.js";
import { kwBelegung } from "../kwBelegung.js";

const LOIN = "90402 Nürnberg", CHANTIER = "68159 Mannheim Hbf";

describe("① le compteur « Unterkunft fehlt » lit le domicile par le NOM, même quand la cellule porte un maId", () => {
  const woche = { tag: "KW40", monday: "2026-09-28T00:00:00.000Z" };
  const einsatz = (x = {}) => ({ tag: 0, name: "Anton Muster", maId: "m10", baustelle: "Musterstadt", status: "", ...x });
  // La coque ne connaît le domicile que par le nom (`maByName`) : un id lui rend "".
  const startVon = (qui) => (qui === "Anton Muster" ? LOIN : "");
  const lese = (e, unterkuenfte = []) => unterkunftFehltListe({ week: woche, einsaetze: [e], unterkuenfte,
    baustellenAdr: { Musterstadt: CHANTIER }, startVon });
  it("homme loin, sans lit, cellule avec maId : UN fait — plus « nicht gemessen »", () => {
    const l = lese(einsatz());
    expect(l).toHaveLength(1);
    expect(l[0].person).toBe("Anton Muster");
  });
  it("la même cellule sans maId rend le même fait", () => {
    expect(lese(einsatz({ maId: "" }))).toHaveLength(1);
  });
  it("son lit posé par le NOM est trouvé : liste vide", () => {
    const haus = [{ id: "u1", name: "Haus", baustelle: "Musterstadt",
      belegungen: [{ name: "Anton Muster", maId: null, von: "2026-09-27", bis: "2026-10-05" }] }];
    expect(lese(einsatz(), haus)).toEqual([]);
  });
  it("son lit posé par l'ID est trouvé aussi", () => {
    const haus = [{ id: "u1", name: "Haus", baustelle: "Musterstadt",
      belegungen: [{ name: "", maId: "m10", von: "2026-09-27", bis: "2026-10-05" }] }];
    expect(lese(einsatz(), haus)).toEqual([]);
  });
  it("une Ausfallschicht ne réclame aucun lit, comme une Schicht storniert", () => {
    expect(lese(einsatz({ status: "Ausfallschicht (Kunde)" }))).toEqual([]);
    expect(lese(einsatz({ status: "Storniert" }))).toEqual([]);
  });
  it("et le chemin entier depuis le plan (weekEinsaetze) tient", () => {
    const w = { ...woche, blocks: [{ addr: CHANTIER, titles: { 0: "Musterstadt" },
      days: { 0: { uhrzeit: "07:00-16:00", status: "" } }, pers: [{ perDay: { 0: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster", maId: "m10", abMaId: "m10" } } }] }] };
    const l = unterkunftFehltListe({ week: w, einsaetze: weekEinsaetze(w), unterkuenfte: [], startVon });
    expect(l).toHaveLength(1);
  });
});

describe("② les cloches du besoin tiennent une liste de Mitarbeiter trouée", () => {
  const woche = (titles, perDay) => ({ monday: "2026-11-09T00:00:00.000Z", blocks: [{ titles, days: {}, pers: [{ perDay }] }] });
  it("une entrée vide dans la liste des Mitarbeiter ne fait pas tomber le veilleur", () => {
    const w = woche({ 0: "Mannheim Hbf" }, { 0: { gemeldet: "Tobias Kern", abgerechnet: "Tobias Kern" } });
    expect(() => planEintraegeAb([w], [null, { name: "Tobias Kern", start: LOIN }], "")).not.toThrow();
    expect(planEintraegeAb([w], [null, { name: "Tobias Kern", start: LOIN }], "")["Mannheim Hbf"][0].start).toBe(LOIN);
    expect(() => kwBelegung({ weeks: [w], mitarbeiter: [null, { name: "Tobias Kern", start: LOIN }], unterkuenfte: [],
      kw: "2026-11-09" })).not.toThrow();
  });
});

describe("③ le carnet d'adresses se lit sans égard à la casse (n°399), ici aussi", () => {
  const buch = { "Mannheim Hbf": "Bahnhofplatz 1, 68161 Mannheim", "Mannheim Rbf": "Güterstr 5, 68161 Mannheim" };
  it("deux chantiers proches restent proches quand le plan écrit « mannheim hbf »", () => {
    expect(nahBeieinander("Mannheim Hbf", "Mannheim Rbf", buch)).toBe("nah");
    expect(nahBeieinander("mannheim hbf", "Mannheim Rbf", buch)).toBe("nah");
    expect(naeheZwischen("mannheim hbf ", "Mannheim Rbf", buch)).toBe("gleicher_ort");
  });
  it("et le Verbund se forme", () => {
    const faelle = [{ mitarbeiterName: "A B", baustelle: "mannheim hbf", tage: ["2026-11-02", "2026-11-03"] },
      { mitarbeiterName: "A B", baustelle: "Mannheim Rbf", tage: ["2026-11-04", "2026-11-05", "2026-11-06"] }];
    expect(verbundeBilden({ faelle, baustellenAdr: buch })).toHaveLength(1);
  });
  it("sans adresse, toujours `null` : on n'invente pas une proximité", () => {
    expect(nahBeieinander("Unbekannt", "Mannheim Rbf", buch)).toBe(null);
    expect(naeheZwischen("Unbekannt", "Mannheim Rbf", buch)).toBe(null);
  });
});

describe("④ une seule nuit se dit « 1 Nacht »", () => {
  const e = { id: "e1", wahl: "unterkunft", schritt: "bedarf_bestaetigt", mitarbeiterId: "m10", mitarbeiterName: "Tobias Kern",
    baustelle: "Mannheim Hbf", von: "2026-11-12", bis: "2026-11-12", nachtSchicht: false };
  it("dans la tâche du manager et dans l'avis au Mitarbeiter", () => {
    expect(sucheAufgabe(e).text).toContain("1 Nacht");
    expect(sucheAufgabe(e).text).not.toContain("1 Nächte");
    expect(freigabeHinweis(e).text).toContain("1 Nacht");
    expect(freigabeHinweis(e).text).not.toContain("1 Nächte");
  });
  it("et plusieurs restent « Nächte »", () => {
    expect(sucheAufgabe({ ...e, bis: "2026-11-14" }).text).toMatch(/\d Nächte/);
  });
});

describe("⑤ la cloche du besoin : un seul se dit au singulier (le serveur suit : migration 20261111305000)", () => {
  it("« 1 Person mit Bedarf », « 2 Personen mit Bedarf »", async () => {
    const { bedarfGlocken } = await import("../glocken.js");
    const text = (n) => bedarfGlocken({ planEintraege: { "Mannheim Hbf": Array.from({ length: n }, (_, i) => ({ name: "P" + i, start: "10115 Berlin" })) },
      baustellenAdr: () => "Bahnhofplatz 1, 68161 Mannheim", heute: "2026-11-11" }).lot[0].text;
    expect(text(1)).toBe("Mannheim Hbf: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft");
    expect(text(2)).toBe("Mannheim Hbf: 2 Personen mit Bedarf, 0 Plätze vorgesehen — 2 ohne Unterkunft");
  });
});
