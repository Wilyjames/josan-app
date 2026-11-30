// ============================================================
//  NETZ · « Verbindungen (Stufe) » (M9, 30.11) — l'écran, avec un dépôt simulé (le mini-rendu des bancs mod-1111 : le
//  dépôt n'a ni jsdom ni testing-library ; un clic est l'appel de `props.onClick`).
//   ① replié : aucune lecture ; ouvert : une lecture, les groupes et leurs comptes ;
//   ② « Ja » demande une confirmation (aucun appel avant) ; « Abbrechen » ; confirmé : (ja, 1, version null), occupé pendant
//      l'appel (tous les boutons désactivés), succès dit dans la région aria-live, la carte passe « Vorschlagen erlaubt » ;
//   ③ « Zurücknehmen » : (offen, 0, version lue) ; « Nein » : (nein, 0) ;
//   ④ PT409 : relu, la version neuve sert au geste suivant, le conflit est dit ;
//   ⑤ 42501 au geste ou à la lecture : « Nur die Geschäftsführung entscheidet über Verbindungen. », plus aucun bouton ;
//   ⑥ S06 / F19 : aucun « Ja », la raison.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzVerbindungen from "../components/NetzVerbindungen.jsx";

const zeile = (id, entscheidung, stufe, version) => ({ draht_id: id, entscheidung, stufe, version, geaendert_am: "2026-11-30T08:00:00Z" });
const karte = (r, id) => r.finde((k) => k.tag === "li" && k.props["data-verbindung"] === id)[0] || null;
const knopf = (r, id, g) => ((karte(r, id) || {}).kinder || []).find((k) => k.tag === "button" && k.props["data-verbindung-geste"] === g) || null;
const gesten = (r, id) => ((karte(r, id) || {}).kinder || []).filter((k) => k.tag === "button").map((k) => k.props["data-verbindung-geste"]);
const live = (r) => r.finde((k) => k.props["aria-live"] === "polite").map((k) => r.text(k)).join("");
const alleKnoepfe = (r) => r.finde((k) => k.tag === "button" && k.props["data-verbindung-geste"]);
const repoMit = (lesen = async () => [], entscheiden = async (a) => ({ draht_id: a.p_draht_id, entscheidung: a.p_entscheidung, stufe: a.p_stufe,
  version: (a.p_version || 0) + 1, geaendert_am: "2026-11-30T09:00:00Z" })) => ({ lesen: vi.fn(lesen), entscheiden: vi.fn(entscheiden) });
const offen = async (el) => { zeichnen(el); await ruhe(); return zeichnen(el); };

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); });

describe("NETZ · Verbindungen (Stufe) — l'écran", () => {
  it("① replié : aucune lecture ; ouvert : une lecture, les groupes, leurs comptes", async () => {
    const repo = repoMit(async () => [zeile("S08", "ja", 1, 2)]);
    const el = createElement(NetzVerbindungen, { repo });
    let r = zeichnen(el);
    await ruhe();
    expect(repo.lesen).not.toHaveBeenCalled();
    const kopf = r.finde((k) => k.tag === "button" && r.text(k) === "Verbindungen (Stufe)")[0];
    expect(kopf.props["aria-expanded"]).toBe(false);
    kopf.props.onClick();
    r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(repo.lesen).toHaveBeenCalledTimes(1);
    const gruppen = r.finde((k) => k.props["data-verbindung-gruppe"]).map((k) => k.props["data-verbindung-gruppe"]);
    expect(gruppen).toEqual(["S", "U", "F", "R", "B"]);
    expect(r.allesText()).toMatch(/Ein Fakt startet einen Ablauf \(\d+ · erlaubt 1 · offen \d+ · aus 0\)/);
    expect(karte(r, "S08")).toBeNull();   // groupes repliés
  });

  it("② « Ja » : confirmation d'abord, puis (ja, 1, null) ; occupé pendant l'appel ; succès dit", async () => {
    let loslassen; const warten = new Promise((res) => { loslassen = res; });
    const repo = repoMit(async () => [], async (a) => { await warten; return { draht_id: a.p_draht_id, entscheidung: "ja", stufe: 1, version: 1 }; });
    const el = createElement(NetzVerbindungen, { repo, startOffen: true, startGruppen: ["S"] });
    let r = await offen(el);
    expect(gesten(r, "S08")).toEqual(["ja", "nein"]);
    knopf(r, "S08", "ja").props.onClick();
    r = zeichnen(el);
    expect(repo.entscheiden).not.toHaveBeenCalled();
    expect(knopf(r, "S08", "ja").props["aria-expanded"]).toBe(true);
    expect(gesten(r, "S08")).toEqual(["ja", "nein", "bestaetigen", "abbrechen"]);
    knopf(r, "S08", "abbrechen").props.onClick();
    r = zeichnen(el);
    expect(gesten(r, "S08")).toEqual(["ja", "nein"]);
    expect(repo.entscheiden).not.toHaveBeenCalled();
    knopf(r, "S08", "ja").props.onClick();
    r = zeichnen(el);
    const fertig = knopf(r, "S08", "bestaetigen").props.onClick();
    r = zeichnen(el);
    expect(repo.entscheiden).toHaveBeenCalledWith({ p_draht_id: "S08", p_entscheidung: "ja", p_stufe: 1, p_version: null });
    expect(alleKnoepfe(r).every((k) => k.props.disabled === true)).toBe(true);   // un geste à la fois
    expect(r.text(knopf(r, "S08", "ja"))).toBe("Wird gespeichert …");
    loslassen(); await fertig;
    r = zeichnen(el);
    expect(live(r)).toContain("S08: Vorschlagen erlaubt.");
    expect(karte(r, "S08").props["data-verbindung-stand"]).toBe("an");
    expect(gesten(r, "S08")).toEqual(["nein", "zuruecknehmen"]);
    expect(alleKnoepfe(r).some((k) => k.props.disabled)).toBe(false);
    expect(repo.lesen).toHaveBeenCalledTimes(1);
  });

  it("③ « Zurücknehmen » : (offen, 0, version lue) ; « Nein » : (nein, 0)", async () => {
    const repo = repoMit(async () => [zeile("S05", "ja", 1, 3)]);
    const el = createElement(NetzVerbindungen, { repo, startOffen: true, startGruppen: ["S"] });
    let r = await offen(el);
    await knopf(r, "S05", "zuruecknehmen").props.onClick();
    expect(repo.entscheiden).toHaveBeenLastCalledWith({ p_draht_id: "S05", p_entscheidung: "offen", p_stufe: 0, p_version: 3 });
    r = zeichnen(el);
    expect(live(r)).toContain("S05: Entscheidung zurückgenommen — wieder offen.");
    expect(karte(r, "S05").props["data-verbindung-stand"]).toBe("offen");
    await knopf(r, "S05", "nein").props.onClick();
    expect(repo.entscheiden).toHaveBeenLastCalledWith({ p_draht_id: "S05", p_entscheidung: "nein", p_stufe: 0, p_version: 4 });
    r = zeichnen(el);
    expect(karte(r, "S05").props["data-verbindung-stand"]).toBe("aus");
    expect(live(r)).toContain("S05: ausgeschaltet.");
  });

  it("④ PT409 : relu, le conflit dit, la version neuve sert au geste suivant", async () => {
    let stand = [zeile("S09", "nein", 0, 1)];
    const repo = repoMit(async () => stand, async (a) => (a.p_version === 1
      ? { fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "40001" }
      : { draht_id: "S09", entscheidung: a.p_entscheidung, stufe: a.p_stufe, version: 3 }));
    const el = createElement(NetzVerbindungen, { repo, startOffen: true, startGruppen: ["S"] });
    let r = await offen(el);
    stand = [zeile("S09", "ja", 1, 2)];          // un autre appareil a décidé entre-temps
    knopf(r, "S09", "ja").props.onClick(); r = zeichnen(el);
    await knopf(r, "S09", "bestaetigen").props.onClick();
    r = zeichnen(el);
    expect(repo.lesen).toHaveBeenCalledTimes(2);
    expect(live(r)).toContain("Ein anderes Gerät war schneller — die Verbindungen wurden neu geladen.");
    expect(karte(r, "S09").props["data-verbindung-stand"]).toBe("an");
    expect(gesten(r, "S09")).toEqual(["nein", "zuruecknehmen"]);
    await knopf(r, "S09", "nein").props.onClick();
    expect(repo.entscheiden).toHaveBeenLastCalledWith({ p_draht_id: "S09", p_entscheidung: "nein", p_stufe: 0, p_version: 2 });
  });

  it("⑤ 42501 au geste : le texte de la GF, plus aucun bouton ; 42501 à la lecture : de même", async () => {
    const repo = repoMit(async () => [], async () => ({ fehler: "Keine Berechtigung", code: "42501" }));
    const el = createElement(NetzVerbindungen, { repo, startOffen: true, startGruppen: ["S"] });
    let r = await offen(el);
    await knopf(r, "S08", "nein").props.onClick();
    r = zeichnen(el);
    expect(live(r)).toBe("Nur die Geschäftsführung entscheidet über Verbindungen.");
    expect(alleKnoepfe(r)).toEqual([]);
    expect(r.finde((k) => k.tag === "li")).toEqual([]);

    abbauen();
    const zu = repoMit(async () => ({ fehler: "Keine Berechtigung", code: "42501" }));
    const el2 = createElement(NetzVerbindungen, { repo: zu, startOffen: true, startGruppen: ["S"] });
    r = await offen(el2);
    expect(live(r)).toBe("Nur die Geschäftsführung entscheidet über Verbindungen.");
    expect(alleKnoepfe(r)).toEqual([]);
    expect(zu.entscheiden).not.toHaveBeenCalled();
  });

  it("⑥ S06 et F19 : aucun « Ja », la raison « Lohn: bleibt aus »", async () => {
    const el = createElement(NetzVerbindungen, { repo: repoMit(), startOffen: true, startGruppen: ["S", "F"] });
    const r = await offen(el);
    for (const id of ["S06", "F19"]) {
      expect(gesten(r, id), id).not.toContain("ja");
      expect(r.text(karte(r, id)), id).toContain("Lohn: bleibt aus");
    }
    for (const id of ["S05", "S08", "S09", "F01", "F02"]) expect(gesten(r, id), id).toContain("ja");
  });
});
