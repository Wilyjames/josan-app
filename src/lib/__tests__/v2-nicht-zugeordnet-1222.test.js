// C2-KONZEPT-RESTE P6c (concept 5.4) — la lecture : règles réelles de l'app (weekEinsaetze, einsatzProjektLos). Données inventées.
import { describe, it, expect } from "vitest";
import { weekEinsaetze, geplanteSchicht } from "../woche.js";
import { einsatzProjektLos } from "../../modules/projekte/einsatzProjekt.js";
import { dayDate, isoDay } from "../dates.js";
import { nichtZugeordnetZeilen } from "../v2NichtZugeordnet1222.js";

const T = { weekEinsaetze, geplanteSchicht, einsatzProjektLos, tagIso: (m, d) => isoDay(dayDate(m, d)) };
const kasten = (titel, D, leute = [["Anna Eins", "m1"], ["Ben Zwei", ""]]) => ({ titles: Array(7).fill(titel), days: [D, ...Array.from({ length: 6 }, () => ({}))],
  pers: leute.map(([gemeldet, maId]) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d ? {} : { funktion: "SAKRA", gemeldet, maId })) })) });
const D = (x) => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "", ...x });
const woche = (tag, monday, blocks) => ({ tag, monday, blocks });
const W = woche("21.12-27.12.26", "2026-12-21", [kasten("Nord", D({ pnr: "P-1" })), kasten("Süd", D({ pnr: "P-9" })), kasten("West", D({ pnr: "P-77" })), kasten("Ost", D({ pnr: "P-77", status: "Storniert" }))]);
const PROJEKTE = [{ id: "a", titel: "Projekt A", lose: [{ id: "l1", projektNr: "P-1" }, { id: "l2", projektNr: "P-9" }] }, { id: "b", titel: "Projekt B", lose: [{ id: "l3", projektNr: "P-9" }] }];

describe("nichtZugeordnetZeilen", () => {
  it("Los sûr, deux Lose, aucun projet ; Storniert ne compte pas ; heures sommées par personne", () => {
    const r = nichtZugeordnetZeilen({ weeks: [W], projekte: PROJEKTE, von: "2026-12-01" }, T);
    expect(r.schichten.map((s) => [s.baustelle, s.art, s.personen])).toEqual([["Nord", "los", 2], ["Süd", "mehrdeutig", 2], ["West", "kein_projekt", 2]]);
    expect(r.schichten[1].kandidaten).toEqual(["Projekt A · Los P-9", "Projekt B · Los P-9"]);
    expect(r.schichten[0].stunden).toBeGreaterThan(0);
    expect(r.personen.filter((p) => p.name === "Ben Zwei").every((p) => p.maId === "")).toBe(true);
  });
  it("projets non lus : art null, jamais « ohne Projekt » ; semaine avant la fenêtre : rien ; semaines absentes : null", () => {
    const r = nichtZugeordnetZeilen({ weeks: [W], projekte: null, von: "2026-12-01" }, T);
    expect(r.projekteGelesen).toBe(false); expect(r.schichten.every((s) => s.art === null)).toBe(true);
    expect(nichtZugeordnetZeilen({ weeks: [W], projekte: [], von: "2027-01-01" }, T).schichten).toEqual([]);
    expect(nichtZugeordnetZeilen({ weeks: null, projekte: [], von: "" }, T)).toBe(null);
  });
});
