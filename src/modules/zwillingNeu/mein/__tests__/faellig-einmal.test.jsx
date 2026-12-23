// Nouvel écran ouvert, un ordre échu part UNE fois : ni zéro (le Takt le fait sans l'ancienne carte), ni deux.
// Vrais laufTakt1221.js et ausfuehren.js ; serveur inventé, aux mêmes passages d'état que 20261217120400.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { laufTaktKarte, TAKT_SCHALTER, TAKT_MS, _bancTaktLeeren } from "../../../../lib/vernetzung/laufTakt1221.js";
import { faelligeAusfuehren } from "../../../../lib/vernetzung/ausfuehren.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../../../../lib/vernetzung/gesten.js";
import { vernetzungLeserKarteSetzen } from "../../../../lib/vernetzung/leser.js";
import MeinZwillingNeu from "../MeinZwillingNeu.jsx";
import { BUERO, GETAN } from "./beispiel.js";
const KARTE = { [TAKT_SCHALTER]: "an" }, T0 = Date.parse("2026-12-23T08:00:00Z"), SICHTBAR = { document: { hidden: false } };
let geschrieben, porten, laden;
beforeEach(() => {
  geschrieben = 0; _bancTaktLeeren(); vernetzungLeserKarteSetzen(() => true);
  gesteRegistrieren({ id: "z1.probe", text: "Probe", entwurf: () => ({}), ausfuehren: async () => { geschrieben += 1; }, rueckgaengig: async () => {} });
  const a = { id: "a1", geste: "z1.probe", status: "faellig", entwurf: {} };
  porten = { lesen: async () => (a.status === "faellig" ? [{ ...a }] : []), erledigt: async ({ p_ok }) => { if (a.status !== "faellig") return { fehler: true, code: "22023" }; a.status = p_ok ? "ausgefuehrt" : "fehler"; return { ...a }; } };
  laden = async () => [{ wirkungLaden: async () => [], vernetzungLauf: async () => ({}) }, { faelligeAusfuehren: (c) => faelligeAusfuehren(c, porten) }];
});
afterEach(() => { _bancTaktLeeren(); _bancGestenLeeren(); vernetzungLeserKarteSetzen(null); });
const takt = (jetzt, umgebung = SICHTBAR) => laufTaktKarte(KARTE, { laden, umgebung, jetzt });

describe("fälliger Auftrag bei offenem neuem Schirm", () => {
  it("der Schirm selbst führt nichts aus", () => { renderToStaticMarkup(<MeinZwillingNeu liste={BUERO} getan={GETAN} onZiel={() => {}} />); expect(geschrieben).toBe(0); });
  it("der Takt führt ihn einmal aus, auch beim nächsten Durchgang nicht noch einmal", async () => {
    await takt(T0); expect(geschrieben).toBe(1);
    await takt(T0 + TAKT_MS); expect(geschrieben).toBe(1);
  });
  it("verborgener Reiter: nichts läuft, der nächste sichtbare Durchgang holt es nach", async () => {
    expect(takt(T0, { document: { hidden: true } })).toBeNull(); expect(geschrieben).toBe(0);
    await takt(T0 + 1); expect(geschrieben).toBe(1);
  });
  it.fails("OFFEN (ausfuehren.js, COORD2): zwei Sitzungen gleichzeitig führen ihn nur einmal aus", async () => {
    await Promise.all([faelligeAusfuehren({}, porten), faelligeAusfuehren({}, porten)]); expect(geschrieben).toBe(1);
  });
});
