// N4 (13.12) · app-A MOYEN + app-B BAS — champs natifs datetime-local / time / month (le navigateur y peint son
// gabarit dans la langue de l'appareil) remplacés par les champs de la maison (DatumFeld, ZeitFeld, MonatFeld,
// et DatumZeitFeld pour l'ancien datetime-local). Lohn et AbwesenheitenView : intouchables, hors de ce banc.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const FICHIERS = {
  "src/modules/abwesenheit/components/GespraechTerminDialog.jsx": ["DatumZeitFeld", "ZeitFeld"],
  "src/modules/abwesenheit/components/GespraechTermin2Dialog.jsx": ["DatumZeitFeld", "ZeitFeld"],
  "src/modules/antraege/components/SonstigeAntraegeBereich.jsx": ["DatumZeitFeld"],
  "src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx": ["DatumZeitFeld"],
  "src/modules/zeitbefund/components/Zeiterfassung.jsx": ["ZeitFeld"],
  "src/modules/fuhrpark/josanSheet.jsx": ["DatumZeitFeld"],
  "src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx": ["DatumZeitFeld"],
  "src/modules/fuhrpark/components/SchadenMelden.jsx": ["DatumZeitFeld"],
  "src/modules/fuhrpark/components/BussgeldTeil.jsx": ["ZeitFeld"],
  "src/modules/unterkunft/components/UnterkunftHaeuser.jsx": ["MonatFeld"],
  "src/modules/unterkunft/components/UnterkunftBuchhaltung.jsx": ["MonatFeld"],
  "src/modules/projekte/lnVersand/LnVersandSchirm.jsx": ["ZeitFeld"],
  "src/modules/projektierung/components/BetraAbschnitt.jsx": ["ZeitFeld"],
};
// Un <input …> natif de ces types (les composants de la maison gardent l'input DANS leur enveloppe, ailleurs).
const NATIF = /<input\b[^>]*\btype="(datetime-local|time|month)"/;

describe("champs natifs date/heure → champs de la maison", () => {
  for (const [f, komp] of Object.entries(FICHIERS)) {
    it(`${f} : aucun input natif datetime-local/time/month ; ${komp.join(" + ")} importé`, () => {
      const s = readFileSync(f, "utf8");
      expect(s).not.toMatch(NATIF);
      if (f.endsWith("Zeiterfassung.jsx")) expect(s).toContain('const IstFeld = ZeitFeld;');   // toutes les vues, plus seulement la Sakra
      for (const k of komp) expect(s).toMatch(new RegExp(`import ${k} from "[./]+components/${k}\\.jsx"`));
    });
  }
});

describe("DatumZeitFeld — même contrat que le datetime-local", () => {
  it("rend DatumFeld + ZeitFeld (plus de datetime-local), id sur la date, valeur coupée en deux", async () => {
    const { default: DZ } = await import("../../components/DatumZeitFeld.jsx");
    const h = renderToStaticMarkup(createElement(DZ, { id: "x", value: "2026-11-12T07:40", max: "2026-11-30T23:59", onChange: () => {} }));
    expect(h).not.toContain("datetime-local");
    expect(h).toMatch(/[<]input type="date" id="x" max="2026-11-30"[^>]*value="2026-11-12"/);
    expect(h).toMatch(/<input type="time"[^>]*value="07:40"/);
    expect(h).toContain("Do., 12.11.2026");
    expect(h).toContain("07:40 Uhr");
  });
});
