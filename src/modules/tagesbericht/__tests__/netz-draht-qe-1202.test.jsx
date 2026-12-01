// ============================================================
//  NETZ · « Verbindungen (Stufe) » et la clé client `netz:draht_qe_1202` (M9, 02.12) — l'écran rendu (mini-rendu mod-1111).
//   ① AUS (clé absente ou « aus ») : le même rendu, aucune carte S98, S99, F22, F23, F24 ; les comptes des groupes S et F d'hier ;
//   ② AN : les 5 cartes, « Ja » et « Nein » (niveau 1 permis), comptes +2 (S) et +3 (F) ; QE3 nulle part.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzVerbindungen from "../components/NetzVerbindungen.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { DRAHT_VORSCHLAEGE, DRAHT_QE_SCHALTER } from "../../../lib/zwilling/drahtVorschlaege.js";

const QE_IDS = ["S98", "S99", "F22", "F23", "F24"];
const karte = (r, id) => r.finde((k) => k.tag === "li" && k.props["data-verbindung"] === id)[0] || null;
const gesten = (r, id) => ((karte(r, id) || {}).kinder || []).filter((k) => k.tag === "button").map((k) => k.props["data-verbindung-geste"]);
const repo = () => ({ lesen: vi.fn(async () => []), entscheiden: vi.fn(async () => ({})) });
const offen = async () => { const el = createElement(NetzVerbindungen, { repo: repo(), startOffen: true, startGruppen: ["S", "U", "F", "R", "B"] }); zeichnen(el); await ruhe(); return zeichnen(el); };
const zahl = (g) => DRAHT_VORSCHLAEGE.filter((d) => d.id[0] === g).length;

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); schalterLeserSetzen(null); });

describe("NETZ · Verbindungen — clé netz:draht_qe_1202", () => {
  it("① AUS : aucune carte QE ; même rendu clé absente et « aus » ; comptes d'hier", async () => {
    schalterLeserSetzen(() => ({}));
    const r1 = await offen(); const t1 = r1.allesText();
    for (const id of QE_IDS) expect(karte(r1, id), id).toBeNull();
    expect(t1).toContain(`Ein Fakt startet einen Ablauf (${zahl("S")} ·`);
    expect(t1).toContain(`Das Ende eines Ablaufs startet den nächsten (${zahl("F")} ·`);
    abbauen(); zuruecksetzen();
    schalterLeserSetzen(() => ({ [DRAHT_QE_SCHALTER]: "aus" }));
    const r2 = await offen();
    expect(r2.allesText()).toBe(t1);
  });
  it("② AN : les 5 cartes, « Ja » / « Nein » ; comptes +2 et +3 ; QE3 nulle part", async () => {
    schalterLeserSetzen(() => ({ [DRAHT_QE_SCHALTER]: "an" }));
    const r = await offen(); const t = r.allesText();
    for (const id of QE_IDS) expect(gesten(r, id), id).toEqual(["ja", "nein"]);
    expect(t).toContain(`Ein Fakt startet einen Ablauf (${zahl("S") + 2} ·`);
    expect(t).toContain(`Das Ende eines Ablaufs startet den nächsten (${zahl("F") + 3} ·`);
    expect(t).not.toMatch(/ausschreibung/i);
  });
});
