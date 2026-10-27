// R3.3 · Anschläge — « Bitte erneut lesen » war eine Sackgasse : nach einer
// Änderung des Aushangs zeigte das Brett den Knopf « gelesen & verstanden »
// wieder, aber `alsGelesen` kehrte bei JEDER vorhandenen Signatur zurück —
// die alte, ungültige blieb stehen, der Aushang blieb für immer ungelesen.
import { it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { anschlaegeRepository, LESUNGEN_KEY } from "../repository.js";
import { hatGueltigGelesen, lesungGueltig } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Silke Arndt", rolle: "material" });
});

it("dieselbe Person bestätigt den geänderten Aushang erneut — und es zählt", async () => {
  const r = await anschlaegeRepository.erstellen({ titel: "Lager", text: "06:00–08:00",
    zielgruppe: "alle", gueltigBis: "2099-10-31", von: "Silke Arndt", vonRolle: "material" });
  const id = r.anschlag.id;
  await anschlaegeRepository.alsGelesen({ id, leserId: "p-ayse", wann: "2026-08-24T11:05:00.000Z" });
  const r2 = await anschlaegeRepository.aendern({ id, text: "06:00–09:00",
    von: "Silke Arndt", vonRolle: "material", grund: "Uhrzeit korrigiert" });
  expect(lesungGueltig(r2.anschlag, (await sGet(LESUNGEN_KEY, {}))[id]["p-ayse"])).toBe(false);

  await anschlaegeRepository.alsGelesen({ id, leserId: "p-ayse", wann: new Date(Date.now() + 60000).toISOString() });
  const les = await sGet(LESUNGEN_KEY, {});
  expect(lesungGueltig(r2.anschlag, les[id]["p-ayse"])).toBe(true);
  expect(hatGueltigGelesen(r2.anschlag, les, "p-ayse")).toBe(true);
});

it("eine gültige Signatur bleibt unverändert (idempotent)", async () => {
  const r = await anschlaegeRepository.erstellen({ titel: "Lager", text: "x",
    zielgruppe: "alle", gueltigBis: "2099-10-31", von: "Silke Arndt", vonRolle: "material" });
  const id = r.anschlag.id;
  await anschlaegeRepository.alsGelesen({ id, leserId: "p-ayse", wann: "2026-08-24T11:05:00.000Z" });
  await anschlaegeRepository.alsGelesen({ id, leserId: "p-ayse", wann: "2026-09-24T11:05:00.000Z" });
  expect((await sGet(LESUNGEN_KEY, {}))[id]["p-ayse"]).toBe("2026-08-24T11:05:00.000Z");
});
