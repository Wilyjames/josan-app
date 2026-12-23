// PLANSPIEL-FASSUNG · PROJEKT (L6) — de « Was wäre wenn? » au formulaire « Neues Projekt ». Données inventées ; rien n'est lu ni écrit au serveur.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import * as SK from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { handFensterMelden } from "../../../planspiel1215/host/plan1222/hand/fenster.js";
import { neuesProjektOeffnen, KEIN_RECHT } from "../../../planspiel1215/host/plan1222/projekt/neuesProjekt1222.js";
import { projektVorlageNehmen, projektVorlageAusProbe } from "../../../zwillingRegler/q6/weitere.js";
import { vorlageText } from "../../../zwillingRegler/q6/projektVorlage.js";
import { projektLesen, ablageNehmen, ABLAGE } from "../vertrag.js";
import { projektAnnehmen, OFFEN } from "../ProjektEmpfang.jsx";
import { fassungProjektAn, FASSUNG_PROJEKT_SCHALTER } from "../schalter.js";

const P = (mehr = {}) => ({ ort: "Probe Nord", von: "2026-12-30", tage: 3, stundenJeTag: 8, team: [{ funktion: "Sicherungsposten", anzahl: 2 }, { funktion: "Sakra", anzahl: 1 }], ...mehr });
const M = (projekt = P(), mehr = {}) => ({ kanal: "josan-planspiel", v: 1, art: "projekt", ruf: "j1", projekt, ...mehr });
let sp;
beforeEach(() => { sp = new Map(); vi.stubGlobal("sessionStorage", { getItem: (k) => sp.get(k) ?? null, setItem: (k, v) => sp.set(k, v), removeItem: (k) => sp.delete(k) }); _readFromFuerBank({ "zwilling:q6_konzept_1213": "an" }); SK.schalterLeserSetzen(() => ({ "zwilling:q6_konzept_1213": "an" })); });
afterEach(() => { SK.schalterLeserSetzen(null); _readFromFuerBank(null); vi.unstubAllGlobals(); });
const auf = (darf, oeffnen) => (probe) => neuesProjektOeffnen(probe, { an: () => true, darf: () => darf, oeffnen });

describe("Schalter", () => {
  it("aus: nichts wird geladen ; nur „an“ zählt", () => {
    expect(fassungProjektAn(() => "an")).toBe(false); expect(fassungProjektAn(() => { throw new Error("x"); })).toBe(false); expect(fassungProjektAn((k) => k === FASSUNG_PROJEKT_SCHALTER)).toBe(true);
    expect(handFensterMelden({ weeks: [] }, () => false)).toBe(null); expect(handFensterMelden({ weeks: [] }, (k) => k === FASSUNG_PROJEKT_SCHALTER, () => "einsatzleiter")).not.toBe(null); expect(handFensterMelden({ weeks: [] }, (k) => k === FASSUNG_PROJEKT_SCHALTER, () => null)).toBe(null); handFensterMelden(null, () => false);
  });
});
describe("Vertrag", () => {
  it("nur lesbare Nachrichten, Feld für Feld", () => {
    for (const m of [null, {}, M(P(), { v: 2 }), M(P(), { ruf: "" }), M(P(), { art: "uebernehmen" }), M(null), M(P({ ort: " " })), M(P({ von: "2026-02-30" })), M(P({ von: "30.12.2026" })), M(P({ tage: 0 })), M(P({ tage: 1.5 })), M(P({ team: [] })), M(P({ team: [{ funktion: "Sakra", anzahl: 0 }] })), M(P({ team: [{ funktion: "", anzahl: 1 }] }))]) expect(projektLesen(m).ok).toBe(false);
    expect(projektLesen(M(P({ preis: 9, person: "Erika Muster" })))).toEqual({ ok: true, ruf: "j1", probe: { titel: "Probe Nord", von: "2026-12-30", tage: 3, personen: 3, stundenJeTag: 8, bedarf: "2 × Sicherungsposten, 1 × Sakra" } });
  });
  it("die Ablage gilt einmal und zehn Minuten", () => {
    const leg = (am) => sp.set(ABLAGE, JSON.stringify({ am, geste: M() }));
    leg(1000); expect(ablageNehmen(sessionStorage, 2000).ok).toBe(true); expect(ablageNehmen(sessionStorage, 2000)).toBe(null); leg(1000); expect(ablageNehmen(sessionStorage, 1000 + 11 * 60000)).toBe(null); sp.set(ABLAGE, "{"); expect(ablageNehmen(sessionStorage)).toBe(null); expect(sp.size).toBe(0);
  });
});
describe("Das Formular", () => {
  it("öffnet „Projekte“, vorausgefüllt ; geschrieben wird nichts", () => {
    const oeffnen = vi.fn(() => true); expect(projektAnnehmen(projektLesen(M()), auf(true, oeffnen))).toEqual({ stand: "offen", satz: OFFEN }); expect(oeffnen).toHaveBeenCalledWith("projekte");
    const v = projektVorlageNehmen(); expect(v).toMatchObject({ titel: "Probe Nord", von: "2026-12-30", bis: "2027-01-01", personen: 3, tage: 3, schichten: 9 });
    expect(vorlageText(v)).toContain("je Schicht: 2 × Sicherungsposten, 1 × Sakra"); expect(vorlageText(v)).toContain("Der Titel ist ein Vorschlag"); expect(projektVorlageNehmen()).toBe(null);
  });
  it("ohne Recht: ein Satz, nichts offen, nichts vergessen", () => {
    const oeffnen = vi.fn(); expect(projektAnnehmen(projektLesen(M()), auf(false, oeffnen))).toEqual({ stand: "abgelehnt", satz: KEIN_RECHT }); expect(oeffnen).not.toHaveBeenCalled(); expect(sp.size).toBe(0);
    expect(projektAnnehmen(projektLesen(M()), auf(true, () => false)).stand).toBe("abgelehnt"); expect(sp.size).toBe(0); expect(projektAnnehmen({ ok: false, grund: "x" }, oeffnen)).toEqual({ stand: "abgelehnt", satz: "x" });
  });
  it("die Vorlage von gestern bleibt, wie sie war", () => {
    projektVorlageAusProbe({ von: "2026-12-30", tage: 2, personen: 1, stundenJeTag: 8 }); const v = projektVorlageNehmen(); expect(v).toEqual({ von: "2026-12-30", bis: "2026-12-31", personen: 1, tage: 2, stundenJeTag: 8, schichten: 2, funktion: "" });
    expect(vorlageText(v)).toContain("Titel, Kunde und Projekt-Nr. trägst du selbst ein"); expect(vorlageText(v)).not.toContain("je Schicht");
  });
});
