// FAUTE-A2-partiels-04 (audit 13.11 ; décision du propriétaire 05:06Z : PR-ma-f-06 n°116 l'emporte).
// Interrupteur AUS `ma:plan_nur_echter_storno`. EIN : seule la Schicht « Storniert » se tait ; AUS : rien ne change.
// Monde inventé.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { wochenBlickTage } from "../../modules/ma/maPlanLogik.js";
import { MaWocheKalender } from "../../modules/ma/maWocheKalender.jsx";
import { NUR_ECHTER_STORNO, nurEchterStornoAn, stornoUndLabel } from "../../modules/ma/stornoSchalter.js";

const tag = (wirk, extra = {}) => ({ tage: ["Mo"], datumVon: () => new Date(2026, 10, 9), heute: new Date(2026, 10, 9),
  eins: [{ id: "a", tag: 0, block: 0, baustelle: "B", uhrzeit: "07:00-15:00", wirk }], ...extra });
const FAELLE = [
  { zaehlt: false, pending: true, label: "Ausfall · Entscheidung offen" },
  { zaehlt: false, pending: false, label: "Ausfall · unbezahlt" },
  { zaehlt: false, pending: false, label: "Nicht durchgeführt" },
];
const STORNIERT = { zaehlt: false, lohn: false, zuschl: false, fuel: false, pending: false, label: "Storniert" };

describe("FAUTE-A2-partiels-04 · interrupteur AUS ma:plan_nur_echter_storno", () => {
  it("la clé, et AUS sans carte lue", () => {
    expect(NUR_ECHTER_STORNO).toBe("ma:plan_nur_echter_storno");
    expect(nurEchterStornoAn()).toBe(false);
  });

  it("AUS (Standard) : rien ne change — tout wirk.zaehlt faux reste « storno », sans libellé", () => {
    for (const w of [...FAELLE, STORNIERT]) {
      const t = wochenBlickTage(tag(w));
      expect(t[0].schichten[0].punkt, w.label).toBe("storno");
      expect(t[0].schichten[0]).not.toHaveProperty("label");
      expect(wochenBlickTage(tag(w, { nurEchterStorno: false }))).toEqual(t);
    }
  });

  it("EIN : « Ausfall · Entscheidung offen », « Ausfall · unbezahlt », « Nicht durchgeführt » restent SA Schicht, avec leur vrai statut", () => {
    for (const w of FAELLE) {
      const [d] = wochenBlickTage(tag(w, { nurEchterStorno: true, statusVon: () => ({ st: "bestaetigt" }) }));
      expect(d.schichten[0].punkt, w.label).not.toBe("storno");
      expect(d.schichten[0].punkt).toBe("ok");
      expect(d.schichten[0].label).toBe(w.label);
      const html = renderToStaticMarkup(createElement(MaWocheKalender, { tage: [d], kopf: "K" }));
      expect(html, "le jour n'est pas « frei »").toContain(`(${w.label})`);
      expect(html).not.toMatch(/disabled=""/);
    }
  });

  it("EIN : la vraie Schicht stornierte se tait toujours (n°116)", () => {
    const [d] = wochenBlickTage(tag(STORNIERT, { nurEchterStorno: true }));
    expect(d.schichten[0].punkt).toBe("storno");
    expect(d.schichten[0]).not.toHaveProperty("label");
    const html = renderToStaticMarkup(createElement(MaWocheKalender, { tage: [d], kopf: "K" }));
    expect(html).toMatch(/disabled=""/);
  });

  it("EIN : une Schicht non confirmée (unbestaetigt) ne change pas, une Schicht qui compte non plus", () => {
    expect(stornoUndLabel({ wirk: { zaehlt: false, label: "x" }, unbestaetigt: true }, true)).toEqual({ storno: false, label: null });
    expect(stornoUndLabel({ wirk: { zaehlt: true, label: "Bestätigt" } }, true)).toEqual({ storno: false, label: null });
    expect(stornoUndLabel({}, true)).toEqual({ storno: false, label: null });
  });

  it("le banc rouge de l'audit (rein.rouge, cas 04) passe vert en EIN", () => {
    const t = wochenBlickTage({ tage: ["Mo"], datumVon: () => new Date(2026, 10, 9), heute: new Date(2026, 10, 9), nurEchterStorno: true,
      eins: [{ id: "a", tag: 0, block: 0, baustelle: "B", wirk: { zaehlt: false, pending: true, label: "Ausfall · Entscheidung offen" } }] });
    expect(t[0].schichten[0].punkt).not.toBe("storno");
  });
});
