// R3.3 · Datencenter
//  ① Ein abgelaufener, durch einen neuen ersetzter und ARCHIVIERTER
//    Führerschein blieb für immer unter « ⏳ abgelaufen ».
//  ② « ✕ Stand entfernen » erschien auf einem von der Quelle abgeleiteten
//    Stand : nichts wurde entfernt, die Ansicht meldete trotzdem Erfolg.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import DokumentPruefung from "../components/DokumentPruefung.jsx";
import { hatManuellenStand } from "../logic.js";

const alt = { id: "fs-alt", name: "Führerschein alt", kategorie: "ma_dokument", gueltigBis: "2020-01-31", bearbStatus: "archiviert", dateiId: "f1" };

it("① ein archiviertes abgelaufenes Dokument zählt nicht als abgelaufen", () => {
  const html = renderToStaticMarkup(<DokumentPruefung dokumente={[alt]} />);
  expect(html).not.toMatch(/abgelaufen/);
  const aktiv = renderToStaticMarkup(<DokumentPruefung dokumente={[{ ...alt, bearbStatus: "neu" }]} />);
  expect(aktiv).toMatch(/abgelaufen/);
});

it("② Stand entfernen nur bei einem von Hand gesetzten Stand", () => {
  expect(hatManuellenStand({ id: "ln:1", bearbStatus: "bearbeitet" }, {})).toBe(false);
  expect(hatManuellenStand({ id: "ln:1", bearbStatus: "bearbeitet" }, { "ln:1": { status: "bearbeitet" } })).toBe(true);
  expect(hatManuellenStand({ id: "x", dateiId: "f9" }, { "foto:f9": { status: "bearbeitet" } })).toBe(true);
  const src = readFileSync(new URL("../components/DatencenterView.jsx", import.meta.url), "utf8");
  expect(src).toMatch(/\{hatManuellenStand\(d, dz\.statusOverlay\) && <>[\s\S]{0,200}stand-weg-/);
});
