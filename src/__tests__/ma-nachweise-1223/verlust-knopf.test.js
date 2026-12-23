// MA-2 · 23.12.2026 — « Verlust melden » (material.ma_verlust_melden = ein in Prod) fehlte im Material-Schirm, den der Mitarbeiter wirklich sieht.
import { it, expect } from "vitest"; import fs from "node:fs";
it("der Schirm « Mein Material » trägt den Knopf, mit Nur-Ansicht", () => {
  expect(fs.readFileSync("src/modules/maB3/MaterialMa.jsx", "utf8")).toMatch(/<VerlustMaMelden maName=\{maName\} maId=\{maId\} weeks=\{weeks\} toast=\{toast\} nurLesen=\{nurLesen\} \/>/); });
