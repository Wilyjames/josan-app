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
import { klartext, klartextLaden, KLARTEXT_SCHALTER } from "../auftragKlartext.js";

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

describe("la carte « Aufträge des Zwillings »", () => {
  beforeEach(() => { sGet.mockClear(); }); afterEach(() => { abbauen(); schalterLeserSetzen(null); });
  const bild = async (keys) => { schalterLeserSetzen(() => keys); const el = createElement(ZwillingAuftraege, { porten: { lesen: async ({ p_status }) => (p_status.length === 1 ? [] : [{ id: "1", geste: "z.ohne", status: "vorschlag", stufe: 2, entwurf: { ma: "41" } }]) } }); zeichnen(el); await ruhe(); await ruhe(); zeichnen(el); await ruhe(); await ruhe(); return zeichnen(el).allesText(); };
  it("AUS : la ligne d'hier, rien de lu en plus ; AN : le nom", async () => {
    expect(await bild({})).toContain("ma: 41"); expect(sGet).not.toHaveBeenCalledWith("app:stammdaten", null); abbauen();
    const t = await bild({ [KLARTEXT_SCHALTER]: "an" }); expect(t).toContain("Person: Mira Muster"); expect(t).not.toContain("ma: 41");
  });
});
