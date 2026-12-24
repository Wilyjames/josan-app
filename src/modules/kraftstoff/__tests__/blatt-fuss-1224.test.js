// A4 24.12 : « Hochladen und protokollieren » était à 1009 pour un écran de 844, sans que ça se voie.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BLATT_FUSS } from "../components/blattFuss.js";
it("die Knöpfe der Blätter bleiben unten stehen", () => {
  expect(BLATT_FUSS).toMatchObject({ position: "sticky", bottom: 0 });
  for (const f of ["BelegStellvertretend", "BelegAblehnen", "BelegTeilannahme"]) expect(readFileSync(new URL(`../components/${f}.jsx`, import.meta.url), "utf8").match(/className="btn-row" style=\{BLATT_FUSS\}/g), f).toHaveLength(1);
});
