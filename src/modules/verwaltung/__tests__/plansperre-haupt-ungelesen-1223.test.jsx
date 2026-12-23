// C4 · 23.12.2026 (ABNAHME-3) — Stammdaten nicht gelesen : « Heute gesperrt: 0 Personen » hat niemand gezählt.
import { afterEach, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PlansperreHaupt from "../components/PlansperreHaupt.jsx";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../../lib/leseFehler.js";
import { ohnePersonen } from "../../v2/anschluss/lageTor.js";

const bild = (mitarbeiter, maDokumente = []) => renderToStaticMarkup(<PlansperreHaupt mitarbeiter={mitarbeiter} maDokumente={maDokumente} rolle="master" />);
afterEach(() => _leseFehlerVergessen());
it("gelesen : die Zahl ; gefallen und leer : keine Zahl, der Schalter wartet ; ein früherer Stand zählt weiter", () => {
  expect(bild([])).toMatch(/gesperrt[^<]*0 Personen/);
  leseFehlerMelden("app:stammdaten", new Error("503"));
  expect(bild([])).not.toMatch(/0 Personen/); expect(bild([])).toContain("Gerade nicht gelesen"); expect(bild([])).toMatch(/disabled=""[^>]*plansperre-haupt-knopf/);
  expect(bild([{ id: "m1", name: "Alba Test" }], [{ id: "d1", maId: "m1" }])).toMatch(/Personen/);
  expect([ohnePersonen({ sd: { mitarbeiter: [] } }), ohnePersonen({ sd: { mitarbeiter: [{ id: "m1" }] } }), ohnePersonen(null)]).toEqual([true, false, false]);
});
