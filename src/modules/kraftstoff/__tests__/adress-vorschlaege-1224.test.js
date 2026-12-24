// 24.12.2026 (Z5) — fix:tank_adressen_bekannt_1224 : à la frappe, d'abord les adresses que l'app connaît ; le dehors seulement si rien ne correspond.  ADRESSES INVENTÉES.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { bekannteAdressen, hausHeute, passende } from "../adressVorschlaege1224.js";

const A = bekannteAdressen({ schichten: [{ baustelle: "Probe Nord", zielAdresse: "Gleisstraße 4, 12345 Musterstadt" }, { baustelle: "Ohne", zielAdresse: "Ohne" }], haeuser: [{ name: "Haus Eins", adresse: "Am Tor 9, 12345 Musterstadt" }],
  anfragen: [{ startAdresse: "gleisstr. 4, 12345 musterstadt", zielAdresse: "Müllerweg 2, 54321 Beispielort", umwege: [{ adresse: "Lagerhof 1, 54321 Beispielort" }] }, null], baustellenAdr: { "Probe Süd": "Südring 7, 12345 Musterstadt", Leer: "" }, start: "Musterstadt", gefunden: ["Ringweg 3, 12345 Musterstadt"] });
const v = (t) => passende(A, t).map((x) => x.v);
describe("fix:tank_adressen_bekannt_1224", () => {
  it("chaque adresse une fois ; une adresse que la fiche refuse n'est pas proposée", () => {
    expect(A.map((x) => x.v)).toEqual(["Gleisstraße 4, 12345 Musterstadt", "Am Tor 9, 12345 Musterstadt", "Müllerweg 2, 54321 Beispielort", "Lagerhof 1, 54321 Beispielort", "Südring 7, 12345 Musterstadt", "Ringweg 3, 12345 Musterstadt"]);
    expect(bekannteAdressen()).toEqual([]);
  });
  it("trouve par la rue, la ville ou le nom de la Baustelle, avec ou sans Umlaut ; cinq au plus ; rien sous 4 lettres", () => {
    expect(v("Gleisstr. 4")).toEqual(["Gleisstraße 4, 12345 Musterstadt"]); expect(v("gleisstrasse")).toHaveLength(1); expect(v("Probe Süd")).toEqual(["Südring 7, 12345 Musterstadt"]); expect(v("Suedring")).toHaveLength(1);
    expect(v("Beispielort Müller")).toEqual(["Müllerweg 2, 54321 Beispielort"]); expect(v("Nirgendwo")).toEqual([]); expect(v("Gle")).toEqual([]); expect(v("....")).toEqual([]);
    expect(passende(Array.from({ length: 9 }, (_, i) => ({ v: `Reihe ${i}, 12345 Ort`, l: "" })), "Reihe")).toHaveLength(5);
  });
  it("le logement : le sien, aujourd'hui, par l'id ; rien de lu : rien", () => {
    const l = [{ id: "a", belegungen: [{ maId: "ich", von: "2026-12-01", bis: "2026-12-20" }] }, { id: "b", belegungen: [{ maId: "ich", von: "2026-12-21" }] }, { id: "c", belegungen: [{ maId: "du", von: "2026-12-01" }] }];
    expect(hausHeute("ich", "2026-12-24", l).map((u) => u.id)).toEqual(["b"]); expect(hausHeute("", "2026-12-24", l)).toEqual([]); expect(hausHeute("ich", "2026-12-24")).toEqual([]);
  });
  it("l'écran : une adresse connue arrête la demande avant la pause ; AUS : 500 ms et photon, comme hier", () => {
    const s = fs.readFileSync("src/modules/kraftstoff/components/KraftstoffAnfrage.jsx", "utf8"), i = s.indexOf("const adresseTippen"), f = s.slice(i, i + 2600);
    expect(f).toContain("da = zuerst ? passende(bekannte(), txt) : []"); expect(f.indexOf("|| da.length) return;")).toBeLessThan(f.indexOf("photon.komoot.io")); expect(f).toContain("zuerst ? PAUSE_MS : 500");
  });
});
