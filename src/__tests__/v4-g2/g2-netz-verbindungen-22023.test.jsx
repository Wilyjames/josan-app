// VAGUE 4 · G2 ④ (30.11.2026) — « VERBINDUNGEN (STUFE) » : LE CAS 22023 « Verbindung unbekannt » RELIT, COMME PT409.
// Constat (base m3/train56 @359a3b112b) : tagesbericht_draht_entscheiden (20261128900200 l.121) lève 22023 « Verbindung
// unbekannt — bitte neu laden » quand le geste porte une version et que la ligne n'existe plus ; l'écran disait « bitte
// neu laden » sans relire : la version périmée restait, et chaque geste suivant retombait sur le même refus.
// Correctif : relire (neuLaden), le dire ; les autres 22023 (argument hors forme) ne changent pas. DONNÉES INVENTÉES.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzVerbindungen from "../../modules/tagesbericht/components/NetzVerbindungen.jsx";
import { verbindungFehler, VERBINDUNG_TEXT } from "../../modules/tagesbericht/netzVerbindungen.js";

const zeile = (id, entscheidung, stufe, version) => ({ draht_id: id, entscheidung, stufe, version, geaendert_am: "2026-11-30T08:00:00Z" });
const karte = (r, id) => r.finde((k) => k.tag === "li" && k.props["data-verbindung"] === id)[0] || null;
const knopf = (r, id, g) => ((karte(r, id) || {}).kinder || []).find((k) => k.tag === "button" && k.props["data-verbindung-geste"] === g) || null;
const live = (r) => r.finde((k) => k.props["aria-live"] === "polite").map((k) => r.text(k)).join("");
const offen = async (el) => { zeichnen(el); await ruhe(); return zeichnen(el); };

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); });

describe("G2 ④ — verbindungFehler", () => {
  it("22023 « Verbindung unbekannt » : relire, le dire", () => {
    const f = verbindungFehler({ fehler: "Verbindung unbekannt — bitte neu laden", code: "22023" });
    expect(f.neuLaden).toBe(true);   // ROUGE sur la base : false
    expect(f.text).toBe(VERBINDUNG_TEXT.unbekannt);
    expect(f.gesperrt).toBe(false);
  });
  it("les autres 22023 (argument hors forme) : inchangés", () => {
    for (const fehler of ["Stufe ungültig: höchstens 1 (Vorschlagen) — höhere Stufen sind nicht freigegeben", "Verbindung ungültig: Kennung", "x"])
      expect(verbindungFehler({ fehler, code: "22023" })).toEqual({ text: "Angabe ungültig — bitte neu laden.", neuLaden: false, gesperrt: false });
  });
});

describe("G2 ④ — l'écran relit après 22023 « Verbindung unbekannt »", () => {
  it("la ligne a disparu au serveur : relue, le geste suivant part sans version et passe", async () => {
    let stand = [zeile("S08", "nein", 0, 4)];
    const repo = { lesen: vi.fn(async () => stand),
      entscheiden: vi.fn(async (a) => (a.p_version === 4
        ? { fehler: "Verbindung unbekannt — bitte neu laden", code: "22023" }
        : { draht_id: "S08", entscheidung: a.p_entscheidung, stufe: a.p_stufe, version: 1 })) };
    const el = createElement(NetzVerbindungen, { repo, startOffen: true, startGruppen: ["S"] });
    let r = await offen(el);
    stand = [];                                    // la ligne n'existe plus au serveur
    await knopf(r, "S08", "zuruecknehmen").props.onClick();
    r = zeichnen(el);
    expect(repo.lesen).toHaveBeenCalledTimes(2);   // ROUGE sur la base : 1 (aucune relecture)
    expect(live(r)).toContain(VERBINDUNG_TEXT.unbekannt);
    expect(karte(r, "S08").props["data-verbindung-stand"]).toBe("offen");
    knopf(r, "S08", "ja").props.onClick(); r = zeichnen(el);
    await knopf(r, "S08", "bestaetigen").props.onClick();
    expect(repo.entscheiden).toHaveBeenLastCalledWith({ p_draht_id: "S08", p_entscheidung: "ja", p_stufe: 1, p_version: null });
  });
});
