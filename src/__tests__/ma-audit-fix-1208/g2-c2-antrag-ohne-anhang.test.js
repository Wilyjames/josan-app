// ============================================================
//  ma-audit-fix-1208 · G2 — une pièce jointe FACULTATIVE refusée bloquait toute la demande (MaC2Antrag).
//  prepFile lève (fichier trop grand, photo illisible) : le formulaire disait l'erreur et rien d'autre — pour
//  envoyer, il fallait deviner qu'on devait retirer le fichier (le formulaire C2 n'offre pas de « entfernen »).
//  Attendu : « Ohne Anhang senden » renvoie la même demande sans la pièce.
//  + CONFORT 1 (clé ma:audit_fix_1208) : le refus de la porte se lit dans #wferr.
//  ROUGE sur c7856fce90, VERT après correctif. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import * as React from "react";
import { createElement } from "react";

const schalter = new Set();
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.has(d) }));
const prepSpy = vi.fn();
vi.mock("../../lib/files.js", async (orig) => ({ ...(await orig()), prepFile: (...a) => prepSpy(...a) }));
const { default: MaC2Antrag } = await import("../../modules/ma-einreichen/MaC2Antrag.jsx");

const R = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
function flach(Comp, props, st) {
  const slots = st.slots || (st.slots = []); let i = 0; const vorher = R.H;
  R.H = { useState: (init) => { const k = i++; if (!(k in slots)) slots[k] = typeof init === "function" ? init() : init; return [slots[k], (v) => { slots[k] = typeof v === "function" ? v(slots[k]) : v; }]; },
    useRef: (init) => { const k = i++; if (!(k in slots)) slots[k] = { current: init }; return slots[k]; },
    useEffect() {}, useMemo: (f) => f(), useCallback: (f) => f, useContext: (c) => c._currentValue };
  try { return Comp(props); } finally { R.H = vorher; }
}
const sicht = (el) => el.props.children;   // <div ma-c2-hote><Sicht …/></div>
function formular(werte, datei) {
  return { querySelector: (sel) => sel === "#wf-file" ? { files: datei ? [datei] : [] } : (sel.slice(1) in werte ? { value: werte[sel.slice(1)] } : null) };
}
beforeEach(() => { schalter.clear(); prepSpy.mockReset(); });

describe("G2 — « Ohne Anhang senden »", () => {
  it("Sonstige : la pièce est refusée → le bouton apparaît, et la demande part SANS elle", async () => {
    prepSpy.mockRejectedValue(new Error("Datei zu groß (max. ~2,5 MB)"));
    const onSubmit = vi.fn(async () => ({ ok: true })); const st = {}; const props = { typ: "sonstige", onClose: () => {}, onSubmit };
    await sicht(flach(MaC2Antrag, props, st)).props.onSenden(formular({ "wf-anl": "Arbeitshose Größe 52" }, { name: "riesig.jpg", type: "image/jpeg" }));
    expect(onSubmit).not.toHaveBeenCalled();
    let s = sicht(flach(MaC2Antrag, props, st));
    expect(s.props.fehler).toMatch(/Datei zu groß/);
    const knopf = s.props.nachFehler;
    expect(knopf && knopf.props["data-anker"]).toBe("antrag.ohne-anhang");
    await knopf.props.onClick();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const [typ, p] = onSubmit.mock.calls[0];
    expect(typ).toBe("sonstige"); expect(p.fileAtt).toBeUndefined(); expect(p.grund).toBe("Arbeitshose Größe 52");
    s = sicht(flach(MaC2Antrag, props, st));
    expect(s.props.nachFehler).toBeFalsy();
  });
  it("Vorschuss : même chemin", async () => {
    prepSpy.mockRejectedValue(new Error("Foto konnte nicht gelesen werden"));
    const onSubmit = vi.fn(async () => ({ ok: true })); const st = {}; const props = { typ: "vorschuss", onClose: () => {}, onSubmit };
    await sicht(flach(MaC2Antrag, props, st)).props.onSenden(formular({ "wf-betrag": "300", "wf-grund": "Miete" }, { name: "x.heic" }));
    await sicht(flach(MaC2Antrag, props, st)).props.nachFehler.props.onClick();
    expect(onSubmit.mock.calls[0][1]).toMatchObject({ betrag: 300 });
    expect(onSubmit.mock.calls[0][1].fileAtt).toBeUndefined();
  });
});

describe("CONFORT 1 (clé) — le refus de la porte se lit dans la feuille", () => {
  it("clé EIN : { ok:false, fehler } → #wferr porte le motif ; clé AUS : rien de neuf", async () => {
    const onSubmit = vi.fn(async () => ({ ok: false, fehler: "Nicht gespeichert" }));
    let st = {}; const props = { typ: "gespraech", onClose: () => {}, onSubmit };
    await sicht(flach(MaC2Antrag, props, st)).props.onSenden(formular({ "wf-thema": "Einsatzgebiet" }));
    expect(sicht(flach(MaC2Antrag, props, st)).props.fehler).toBe("");
    schalter.add("ma:audit_fix_1208"); st = {};
    await sicht(flach(MaC2Antrag, props, st)).props.onSenden(formular({ "wf-thema": "Einsatzgebiet" }));
    expect(sicht(flach(MaC2Antrag, props, st)).props.fehler).toBe("Nicht gespeichert");
    expect(sicht(flach(MaC2Antrag, props, st)).props.busy).toBe(false);
  });
});
