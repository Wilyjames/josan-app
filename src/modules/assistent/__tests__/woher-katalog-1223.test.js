// « Warum? » unter einer Antwort (MA-2, J7): die genannte Quelle, kein inneres Wort. Erfundene Antworten.
import { it, expect } from "vitest";
import { woherVon } from "../woher.js";

const f = { art: "antwort", saetze: [{ text: "3 Fahrten sind eingetragen.", quelle: "frage" }] };
const von = (antwort, parameter) => woherVon({ frage: "wissen:x", parameter, antwort }, f, { kontext: { drole: "fuhrpark" }, zeit: "2026-12-23T10:00:00Z" });
it("eine Frage des Katalogs nennt ihre Quelle, eine Antwort eines Bereichs seinen Namen, nie eine Datei", () => {
  const k = von({ quelle: "Fahrgemeinschaften, gelesen 23.12.2026, 10:00 Uhr", titel: "Fahrten", katalog: "fg-f1" }, { katalog: "fg-f1" }), b = von({ quelle: "projekteRepository", titel: "Projekte und Aufträge" }, { absicht: "liste", tag: "morgen" });
  expect(k.quellen.map((q) => q.name)).toEqual(["Fahrgemeinschaften"]); expect(k.stand).toBe("gemessen"); expect(k.grund).toBe(null); expect(k.filter).toEqual([{ feld: "profil", wert: "fuhrpark", text: "Fuhrpark" }]);
  expect(b.quellen.map((q) => q.name)).toEqual(["Projekte und Aufträge"]); expect(b.filter.map((x) => x.feld)).toEqual(["tag", "profil"]);
});
it("nicht gelesen bleibt nicht gelesen", () => { const h = von({ quelle: "Fuhrpark", titel: "Fahrzeuge", katalog: "fz-f1", gemessen: false }, {}); expect(h.quellen[0].gelesen).toBe(false); expect(h.grund).toBe("Die Quelle wurde nicht gelesen."); });
