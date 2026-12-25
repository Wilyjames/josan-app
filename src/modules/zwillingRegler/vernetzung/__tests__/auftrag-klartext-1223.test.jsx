// C2-SIM-FREI (23.12.2026) — un ordre du Zwilling se lit : noms à l'affichage, jamais un id, jamais une pièce médicale. Aucune base, aucun réseau. Données inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
const sGet = vi.fn(async () => ({ mitarbeiter: [{ id: 41, name: "Mira Muster" }] })), uebersicht = vi.fn(async () => ({}));
vi.mock("../../../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: (...a) => sGet(...a) }));
vi.mock("../../../verwaltung/repository.js", async (orig) => ({ ...(await orig()), verwaltungRepository: { uebersicht: (...a) => uebersicht(...a) } }));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import ZwillingAuftraege from "../ZwillingAuftraege.jsx";
import { getanKlartext, klartext, klartextLaden, KLARTEXT_SCHALTER } from "../auftragKlartext.js";

const VW = { dokumentTypen: [{ id: "t1", name: "Erste-Hilfe-Schein", kategorie: "qualifikation" }, { id: "t2", name: "Eignung G25", kategorie: "medizinisch" }], dokumentTypenPapierkorb: [{ id: "t3", name: "Alter Typ" }],
  maDokumente: [{ id: "d1", mitarbeiterId: "41", typId: "t1", ablaufAm: "2027-01-05" }, { id: "d2", mitarbeiterId: "41", typId: "t1", ablaufAm: "2029-01-05" }, { id: "d3", mitarbeiterId: "41", typId: "t2" }] };
const porten = () => ({ stamm: vi.fn(async () => ({ mitarbeiter: [{ id: 41, name: "Mira Muster" }] })), verwaltung: vi.fn(async () => VW) });
const satz = async (e, p = porten()) => klartext(e, await klartextLaden([{ entwurf: e }], p));

describe("klartext", () => {
  it("les huit gestes de la mesure : chacun se lit, sans id", async () => {
    expect(await satz({ ma: "41", felder: "DATEV-Nr., Eintritt" })).toBe("Person: Mira Muster · Es fehlt: DATEV-Nr., Eintritt");
    expect(await satz({ ma: "41" })).toBe("Person: Mira Muster");
    expect(await satz({ ma: "41", typ: "t1", dok: "d1", stufe: "30" })).toBe("Person: Mira Muster · Dokument: Erste-Hilfe-Schein, gültig bis 05.01.2027 · Stand: läuft in höchstens 30 Tagen ab");
    expect(await satz({ ma: "41", typ: "t1", dok: "d1", stufe: "abgelaufen" })).toMatch(/Stand: abgelaufen$/);
    expect(await satz({ typ: "t1" })).toBe("Dokumenttyp: Erste-Hilfe-Schein"); expect(await satz({ typ: "t3", seit: "2026-09-01" })).toBe("Dokumenttyp: Alter Typ · Seit: 01.09.2026");
    expect(await satz({ dok: "d1", neuer: "d2" })).toBe("Dokument: Erste-Hilfe-Schein, Mira Muster, gültig bis 05.01.2027 · Ersetzt durch: Erste-Hilfe-Schein, gültig bis 05.01.2029");
    expect(await satz({ art: "tankanfrage", refId: "x-9", werkstunden: 12, stufe: 8 })).toBe("Wartet seit: 12 Arbeitsstunden");
    expect(await satz({ id: "todo-7", organisationDeadline: "2026-12-30" })).toBe("Vorgeschlagene Frist: 30.12.2026");
    expect(await satz({ id: "dok-1", nachfolger: "dok-2" })).toBe("Welcher Eintrag gemeint ist, steht nicht im Auftrag"); expect(await satz({})).toBe("");
  });
  it("une pièce médicale ne dit pas son type ; introuvable et illisible se disent, jamais un id", async () => {
    expect(await satz({ dok: "d3" })).toBe("Dokument: medizinisches Dokument, Mira Muster"); expect(await satz({ typ: "t2" })).not.toMatch(/G25/);
    expect(await satz({ ma: "99" })).toBe("Person: nicht gefunden");
    expect(await satz({ ma: "41" }, { ...porten(), stamm: async () => { throw new Error("zu"); } })).toBe("Person: nicht gelesen");
    expect(await satz({ typ: "t1" }, { ...porten(), verwaltung: async () => null })).toBe("Dokumenttyp: nicht gelesen"); expect(klartext({ ma: "41" }, null)).toBe("Wird gelesen …");
  });
  it("ne lit que ce que les ordres citent", async () => {
    const p = porten(); await klartextLaden([{ entwurf: { ma: "41" } }], p); expect(p.stamm).toHaveBeenCalledTimes(1); expect(p.verwaltung).not.toHaveBeenCalled();
    const q = porten(); await klartextLaden([{ entwurf: { refId: "1" } }], q); expect(q.stamm).not.toHaveBeenCalled(); expect(q.verwaltung).not.toHaveBeenCalled();
  });
});

describe("JUMEAU-2 24.12 : un ordre qui ne porte qu'un id dit sur quoi porte le Ja", () => {
  const P = () => ({ ...porten(), koordination: vi.fn(async () => ({ todos: [{ id: "t1", titel: "Unterlagen prüfen" }], ziele: [{ id: "z1", titel: "Pünktlich melden" }] })), alle: vi.fn(async () => ({ nachrichten: [{ id: "n1", text: "Treffen um 7 Uhr\nam Tor " + "x".repeat(200) }] })),
    gruppen: vi.fn(async () => ({ gruppen: [{ id: "g1", name: "Halle 3" }] })), anforderungen: vi.fn(async () => { throw new Error("zu"); }) });
  const sag = async (geste, entwurf, p = P()) => klartext(entwurf, await klartextLaden([{ geste, entwurf }], p));
  it("Aufgabe, Ziel, Nachricht, Gruppe : le titre ; rien d'autre n'est lu", async () => {
    const p = P(); expect(await sag("pl.koordination.aufgabePflegen.aufgabeStatusSetzen", { id: "t1", status: "in_arbeit" }, p)).toBe("Aufgabe: Unterlagen prüfen · Neuer Stand: in Arbeit"); expect(p.alle).not.toHaveBeenCalled(); expect(p.stamm).not.toHaveBeenCalled();
    expect(await sag("pl.koordination.zielSetzenUndPruefen.zielLoeschen", { id: "z1" })).toBe("Ziel: Pünktlich melden");
    const n = await sag("km.dispoteam.alleMitarbeiter.alleNachrichtLoeschen", { id: "n1" }); expect(n).toMatch(/^Nachricht: Treffen um 7 Uhr am Tor x+…$/); expect(n.length).toBeLessThan(110);
    expect(await sag("km.dispoteam.teamGruppe.teamGruppeVerlassen", { gruppe: "g1" })).toBe("Gruppe: Halle 3");
  });
  it("« Heute getan » : une Aufgabe effacée garde son nom dans ce que le retour a gardé ; rien à dire = rien", async () => {
    const a = { geste: "pl.koordination.aufgabePflegen.aufgabeLoeschen", entwurf: { id: "weg-9" }, ergebnis: { wieder: JSON.stringify({ weg: { id: "weg-9", titel: "Alte Liste" } }) } }, k = await klartextLaden([a], P());
    expect(getanKlartext(a, k)).toBe("Alte Liste"); expect(getanKlartext({ ...a, ergebnis: { wieder: "0b7c" } }, k)).toBe(""); expect(getanKlartext({ ...a, entwurf: { id: "t1" } }, k)).toBe("Aufgabe: Unterlagen prüfen");
  });
  it("Material, Fahrzeug, Unterkunft : l'ordre dit quel Eintrag, sans montant ni id (JUMEAU-3, 25.12.)", async () => {
    const p = { ...P(), material: async () => ({ inventar: [{ id: "a1", name: "Bake" }], verbrauch: [{ id: "v1", artikelId: "a1", name: "Bake", menge: 2, einheit: "Stk", ts: "2026-12-24T08:00:00Z", schicht: { baustelle: "Testdorf" } }], verlusteNachtraeglich: [{ id: "w1", artikelId: "a1", menge: 3, baustelle: "Testdorf", ts: "2026-12-23T08:00:00Z" }] }),
      fuhrpark: async () => ({ fahrzeuge: [{ id: "f1", kennzeichen: "BA-NC 1" }], fahrzeugAnfragen: [{ id: "q1", maName: "Mira Muster", grund: "Bus" }], protokolle: [{ id: "p1", art: "uebernahme", fahrzeugId: "f1", ts: "2026-12-24T08:00:00Z" }], kfzKosten: [{ id: "k1", art: "kfz_steuer", fahrzeugId: "f1", betrag: 99 }] }),
      unterkunft: async () => ({ haus: { unterkuenfte: [{ id: "u1", name: "Pension Probe" }] }, probleme: { probleme: [{ id: "x1", unterkunftId: "u1", text: "Heizung kalt" }] }, zuordnungen: null }) };
    expect(await sag("rs.material.ablauf.verbrauch.verbrauchZuruecknehmen", { id: "v1", rolle: "material" }, p)).toBe("Verbrauch: 2 × Bake, Testdorf, 24.12.2026");
    expect(await sag("rs.material.ablauf.verlust.verlustNachtraeglichStornieren", { id: "w1" }, p)).toBe("Verlust: 3 × Bake, Testdorf, 23.12.2026");
    expect(await sag("rs.fuhrpark.ablauf.anfrage.fahrzeugAnfrageErledigen", { id: "q1", antwort: "Ja" }, p)).toBe("Anfrage: Mira Muster, Bus · Antwort: Ja");
    expect(await sag("rs.fuhrpark.ablauf.flotte.protokollWiderrufen", { id: "p1" }, p)).toBe("Protokoll: Übernahme, BA-NC 1, 24.12.2026");
    const kosten = await sag("rs.fuhrpark.ablauf.einstellungen.kfzKostenLoeschen", { id: "k1" }, p); expect(kosten).toBe("Kosten: Kfz-Steuer, BA-NC 1");
    expect(await sag("rs.unterkunft.ablauf.problemBuero.problemUebernehmen", { id: "x1" }, p)).toBe("Problem: Heizung kalt, Pension Probe");
  });
  it("introuvable ou illisible : la phrase, jamais l'id", async () => {
    for (const [g, e] of [["pl.koordination.aufgabePflegen.aufgabeLoeschen", { id: "weg-9" }], ["pl.anforderungen.anforderungStellen.anforderungZurueckziehen", { id: "a1" }], ["km.dispoteam.teamGruppe.teamGruppeVerlassen", { gruppe: "g9" }]]) expect(await sag(g, e)).toBe("Welcher Eintrag gemeint ist, steht nicht im Auftrag");
  });
});

describe("la carte « Aufträge des Zwillings »", () => {
  beforeEach(() => { sGet.mockClear(); }); afterEach(() => { abbauen(); schalterLeserSetzen(null); });
  const bild = async (keys) => { schalterLeserSetzen(() => keys); const el = createElement(ZwillingAuftraege, { porten: { lesen: async ({ p_status }) => (p_status.length === 1 ? [] : [{ id: "1", geste: "z.ohne", status: "vorschlag", stufe: 2, entwurf: { ma: "41" } }]) } }); zeichnen(el); await ruhe(); await ruhe(); zeichnen(el); await ruhe(); await ruhe(); return zeichnen(el).allesText(); };
  it("AUS : la ligne d'hier, rien de lu en plus ; AN : le nom", async () => {
    expect(await bild({})).toContain("ma: 41"); expect(sGet).not.toHaveBeenCalledWith("app:stammdaten", null); abbauen();
    const t = await bild({ [KLARTEXT_SCHALTER]: "an" }); expect(t).toContain("Person: Mira Muster"); expect(t).not.toContain("ma: 41");
  });
});
