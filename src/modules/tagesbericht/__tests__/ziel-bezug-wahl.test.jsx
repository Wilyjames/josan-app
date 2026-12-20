// ============================================================
//  TAGESBERICHT · E2 · « Hindernis » sous une tâche (ZielBezugWahl) — NIT 5 du verdict be-2b08 (M3-3b NIT 4).
//  Cocher « Hindernis » OUVRE le choix de l'Art (« — bitte wählen — ») et n'écrit RIEN ; l'écriture part au vrai
//  choix de l'Art ; décocher un Hindernis posé l'efface (une écriture, Art vide) ; décocher avant tout choix : rien.
//  Moteur miniHooks ; hooks E doublés ; données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const D = vi.hoisted(() => ({ daten: null, envois: [] }));
vi.mock("../hooks.js", () => ({
  useZiele: () => ({ ziele: D.daten, laedt: false, fehler: null, neuLaden: () => {} }),
  useZieleSchreiben: () => ({ bezug: async (a) => { D.envois.push(a); return { ok: true }; } }),
}));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const R = await vi.importActual("react");
  return { default: (p) => R.createElement("josan-wahl", p) };
});

const DATUM = "2026-11-20";
const THEMA = "00000000-0000-4000-8000-0000000e0001";

describe("ZielBezugWahl · « Hindernis » (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: ZielBezugWahl } = await import("../components/ZielBezugWahl.jsx");
  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  const e = R.createElement(ZielBezugWahl, { datum: DATUM, themaId: THEMA, funktionId: "dispo", profilId: null });
  const kasten = (b) => finden(b, "type", "checkbox")[0];
  const artWahl = (b) => finden(b, "id", (id) => String(id).endsWith("-art"))[0];
  const optionen = (w) => finden(w, "value").filter((n) => n.type === "option").map((n) => n.props.value);
  beforeEach(() => { zuruecksetzen(); D.envois = []; D.daten = { ziele: [], bezuege: [] }; });

  it("cocher : le choix de l'Art s'ouvre sur « — bitte wählen — », AUCUNE écriture ; l'Art choisie part seule", async () => {
    let b = await rendern(e, R);
    expect(artWahl(b)).toBeUndefined();
    kasten(b).props.onChange({ target: { checked: true } });
    await ruhe();
    b = await rendern(e, R);
    expect(D.envois, "cocher n'écrit rien (plus de « Sonstiges » d'office)").toEqual([]);
    const w = artWahl(b);
    expect(w.props.value).toBe("");
    expect(optionen(w)[0]).toBe("");
    expect(optionen(w)).toContain("sonstiges");
    w.props.onChange({ target: { value: "extern" } });
    await ruhe();
    expect(D.envois).toEqual([{ datum: DATUM, bezuege: [{ thema_id: THEMA, ziel_id: null, hindernis_art: "extern" }] }]);
  });

  it("décocher avant tout choix : rien n'est écrit ; décocher un Hindernis posé : une écriture, Art vide", async () => {
    let b = await rendern(e, R);
    kasten(b).props.onChange({ target: { checked: true } });
    await ruhe();
    b = await rendern(e, R);
    kasten(b).props.onChange({ target: { checked: false } });
    await ruhe();
    b = await rendern(e, R);
    expect(D.envois).toEqual([]);
    expect(artWahl(b)).toBeUndefined();
    // un Hindernis déjà posé (relu du serveur)
    D.daten = { ziele: [], bezuege: [{ datum: DATUM, thema_id: THEMA, ziel_id: null, hindernis_art: "technik" }] };
    zuruecksetzen();
    b = await rendern(e, R);
    expect(kasten(b).props.checked).toBe(true);
    expect(optionen(artWahl(b))).not.toContain("");
    kasten(b).props.onChange({ target: { checked: false } });
    await ruhe();
    expect(D.envois).toEqual([{ datum: DATUM, bezuege: [{ thema_id: THEMA, ziel_id: null, hindernis_art: null }] }]);
  });
});
