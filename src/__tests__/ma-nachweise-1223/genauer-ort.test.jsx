// MA-2 · 23.12.2026 — zwei Knöpfe der Lage, die fast richtig öffneten : die Rolle unter « Alle Rechte », die Woche einer überfälligen Rechnung. Welt erfunden.
import { it, expect, beforeEach } from "vitest";
import { genauer, genauMerken } from "../../modules/zwillingNeu/kern/zielOrt.js";
import { traegerOhneRechtListe, traegerRechtZeilen } from "../../lib/n3TraegerOhneRecht1213.js";
import { wocheDerRechnung } from "../../modules/ln/rechnungKreis1213.js";
const WOCHEN = [{ tag: "30.11", monday: "2026-11-30", blocks: [{ rechnr: "UE-1" }] }, { tag: "07.12", monday: "2026-12-07", blocks: [{}, { rechnr: "ue-1" }] }, { tag: "14.12", monday: "2026-12-14", blocks: [{ rechnr: "" }] }];
beforeEach(() => { genauMerken("rechnung_ueberfaellig", []); genauMerken("traeger_ohne_recht", []); });
it("Rechte : dieselbe Nummer wie die Meldung, das Recht und die Rolle des Kontos ; Rolle unbekannt : nichts", () => {
  const z = { profil_id: "P-1", name: "Anna Beispiel", profil: "lnb", funktion_id: "tank_ln", funktion: "Tank und LN", art: "haupt", recht: "ansicht.fuel", recht_label: "Menü: Kraftstoff" }, antwort = { zeilen: [z, { ...z, profil_id: "P-2", profil: null }] };
  const zeilen = traegerRechtZeilen(antwort); expect(zeilen).toHaveLength(1); expect(zeilen[0]).toEqual({ id: traegerOhneRechtListe(antwort)[0].id, recht: "ansicht.fuel", rolle: "lnb" });
  genauMerken("traeger_ohne_recht", zeilen, (y) => ({ view: "stamm", such: [`recht.${y.recht}.${y.rolle}`] }));
  const e = { ids: [`traeger_ohne_recht:${zeilen[0].id}`.toLowerCase()], ziel: { view: "stamm", pfad: "/stamm" } };
  expect(genauer(e).such).toEqual(["recht.ansicht.fuel.lnb"]); expect(genauer({ ...e, ziel: { view: "lage" } }).such).toBeUndefined();
});
it("Rechnung : die letzte Woche, die ihre Nummer trägt ; sonst die Leistungszeit ; sonst wird nichts geraten", () => {
  expect(wocheDerRechnung("UE-1", WOCHEN, null).tag).toBe("07.12");
  expect(wocheDerRechnung("UE-2", WOCHEN, { rows: [{ nr: "UE-2", von: "2026-12-15", bis: "2026-12-16" }] }).tag).toBe("14.12");
  for (const w of [wocheDerRechnung("UE-3", WOCHEN, { rows: [{ nr: "UE-3" }] }), wocheDerRechnung("", WOCHEN, null), wocheDerRechnung("UE-1", null, null)]) expect(w).toBe(null);
  genauMerken("rechnung_ueberfaellig", [{ id: "UE-1" }], (x) => ({ view: "ln", such: [`rechnung:${x.id}`], weekTag: "07.12", pfad: "/ln/kw50-2026" }));
  const e = { ids: ["rechnung_ueberfaellig:UE-1"], ziel: { view: "ln", unteransicht: "rechnung", pfad: "/ln" } };
  expect(genauer(e)).toMatchObject({ such: ["rechnung:UE-1"], ziel: { view: "ln", unteransicht: "rechnung", weekTag: "07.12", pfad: "/ln/kw50-2026" } });
  expect(genauer({ ids: ["frist_vorwarnung:x"], vor: "rechnung_ueberfaellig:UE-1", ziel: e.ziel }).ziel.weekTag).toBe("07.12"); expect(e.ziel.weekTag).toBeUndefined();
});
