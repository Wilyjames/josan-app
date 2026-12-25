// stammdaten:aufbewahrung_1225 — chaque catégorie du Datencenter une fois, aucune durée inventée, aucun geste possible.
import { afterEach, expect, it } from "vitest";
import { renderToStaticMarkup as html } from "react-dom/server";
import fs from "node:fs";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { KATEGORIEN } from "../../datencenter/logic.js";
import { AUFBEWAHRUNG_ZEIGEN, aufbewahrungZeigenAn, aufbewahrungZeilen } from "../aufbewahrung1225.js";
import AufbewahrungLesen from "../AufbewahrungLesen.jsx";

afterEach(() => schalterLeserSetzen(null));

it("la clé : seul « an » allume", () => {
  for (const [w, soll] of [[undefined, false], ["aus", false], [true, false], ["an", true]]) { schalterLeserSetzen(() => (w === undefined ? {} : { [AUFBEWAHRUNG_ZEIGEN]: w })); expect(aufbewahrungZeigenAn()).toBe(soll); }
});
it("rien de fixé : toutes les catégories, « Keine Frist festgelegt », et la phrase", () => {
  const h = html(<AufbewahrungLesen sd={{}} />);
  expect(aufbewahrungZeilen(null).zeilen.map((z) => z.id).sort()).toEqual(KATEGORIEN.map((k) => k.id).sort());
  expect(h.split("Keine Frist festgelegt").length - 1).toBe(KATEGORIEN.length);
  expect(h).toContain("Dieses Haus entfernt keine Unterlage aufgrund einer Frist von selbst."); expect(h).not.toMatch(/Eine Frist beginnt/);
});
it("une durée fixée se lit ; une valeur folle ne devient jamais une durée", () => {
  const h = html(<AufbewahrungLesen sd={{ aufbewahrung: { jahre: { rechnung: 10, foto: 1, lohn: 0, ln: true }, beginn: "dokumentdatum" } }} />);
  expect(h).toContain("<b>10 Jahre</b>"); expect(h).toContain("<b>1 Jahr</b>"); expect(h).toContain("Eine Frist beginnt am Datum der Unterlage.");
  expect(h.split("Keine Frist festgelegt").length - 1).toBe(KATEGORIEN.length - 2);
});
it("lecture seule : ni bouton, ni champ, ni écriture", () => {
  expect(html(<AufbewahrungLesen sd={{}} />)).not.toMatch(/<(button|input|select|textarea)/);
  for (const f of ["AufbewahrungLesen.jsx", "aufbewahrung1225.js"]) expect(fs.readFileSync(`src/modules/stammdaten/${f}`, "utf8")).not.toMatch(/sSet|setStammdaten|supabase|\.delete\(/);
});
