// ============================================================
//  N2 ÉCRANS (13.12.2026) — DatumZeitFeld : le contrat d'un datetime-local, avec les champs de la maison.
//  ① valeur « YYYY-MM-DDTHH:MM » découpée dans DatumFeld + ZeitFeld (calques allemands), aucun datetime-local ;
//  ② vide : « Datum wählen » et « Uhrzeit wählen » ; ③ max : la date reçoit la borne, l'heure seulement le jour de la borne ;
//  ④ les appelants convertis gardent leur valeur (Gespräch, Sonstige, Arbeitsunfall, Fuhrpark ×3).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DatumZeitFeld from "../../components/DatumZeitFeld.jsx";

const r = (p) => renderToStaticMarkup(h(DatumZeitFeld, { onChange: () => {}, ...p }));

describe("DatumZeitFeld", () => {
  it("① une valeur complète : date et heure dans les champs de la maison, aucun gabarit natif nu", () => {
    const x = r({ value: "2026-12-15T23:30", id: "f1", "data-anker": "a" });
    expect(x).not.toContain("datetime-local");
    expect(x).toMatch(/class="datum-feld inp[" ]/); expect(x).toMatch(/class="zeit-feld inp[" ]/);   // fusion 13.12 : DatumZeitFeld de N4 (feldKlasse « inp », grille)
    expect(x).toContain('value="2026-12-15"'); expect(x).toContain('value="23:30"');
    expect(x).toContain("23:30 Uhr"); expect(x).toMatch(/Di\., 15\.12\.2026/);
    expect(x).toContain('id="f1"'); expect(x).toContain('data-anker="a"');   // fusion 13.12 : l'ancre est posée sur l'enveloppe (N4), plus de « -zeit »
  });
  it("② vide : les deux invitations allemandes", () => {
    const x = r({ value: "" });
    expect(x).toContain("Datum wählen"); expect(x).toContain("Uhrzeit wählen");
    expect(x).not.toMatch(/undefined|NaN|null/);
  });
  it("③ max : la date porte la borne ; l'heure aussi le jour même, pas un autre jour", () => {
    expect(r({ value: "2026-12-13T08:00", max: "2026-12-13T10:05" })).toMatch(/max="2026-12-13"[\s\S]*max="10:05"/);
    const autre = r({ value: "2026-12-10T08:00", max: "2026-12-13T10:05" });
    expect(autre).toContain('max="2026-12-13"'); expect(autre).not.toContain('max="10:05"');
  });
  it("④ les appelants convertis : plus de datetime-local, la même valeur passée", () => {
    for (const [f, v] of [["modules/abwesenheit/components/GespraechTerminDialog.jsx", "value={lokal}"], ["modules/abwesenheit/components/GespraechTermin2Dialog.jsx", "value={lokal}"],
      ["modules/antraege/components/SonstigeAntraegeBereich.jsx", "value={am}"], ["modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx", "value={f.am}"],
      ["modules/fuhrpark/josanSheet.jsx", "value={zeitLokal}"], ["modules/fuhrpark/components/FahrzeugProtokollSheet.jsx", "value={zeitLokal}"], ["modules/fuhrpark/components/SchadenMelden.jsx", "value={zeit}"]]) {
      const s = fs.readFileSync(new URL("../../" + f, import.meta.url), "utf8");
      expect(s, f).not.toContain('type="datetime-local"');
      expect(s, f).toMatch(new RegExp("<DatumZeitFeld[^>]*" + v.replace(/[{}.]/g, "\\$&")));
    }
  });
});
