import { it, expect, vi } from "vitest";
import fs from "node:fs";
import { abwesenheitenNachlesen, NACH_ECHO_MS } from "../austrittNachlesen1223.js";

it("après un départ : les absences sont relues, après la fenêtre anti-écho, une fois", () => {
  const lesen = vi.fn(); let f, ms;
  abwesenheitenNachlesen(lesen, (a, b) => { f = a; ms = b; });
  expect(lesen).not.toHaveBeenCalled();
  expect(ms).toBe(NACH_ECHO_MS);
  expect(NACH_ECHO_MS, "plus longue que kuerzlichGeschrieben (storage.js)").toBeGreaterThan(1600);
  f();
  expect(lesen.mock.calls).toEqual([[["state:antraege"]]]);
});
it("l'écran l'appelle APRÈS la cascade, jamais avant", () => {
  const s = fs.readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8");
  expect(s).toMatch(/mitarbeiterEntfernt\(m\.id,verlaufAkteur\(\),\(m&&m\.name\)\|\|null,"Austritt"\)\s*\.then\(\(\)=>sGet\("state:qualis",null\)\)\s*\.then\(\(frisch\)=>\{[^\n]*abwesenheitenNachlesen\(\);\}\)/);
});
