// Câblage : lecture minimale du Wochenplan + juges injectés. Semaine fictive (sites A et B, personnes P1, P2).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { personalEingabeAusApp, RUHE_MINUTEN } from "../lesen/quellen.js";
import { personalPruefen } from "../motor.js";
import { koennenTeilen } from "../fragen.js";

function woche() {
  const kasten = (titel, leute, soll) => {
    const days = Array.from({ length: 7 }, () => ({}));
    days[0] = { uhrzeit: "22:00-06:00" };
    const titles = Array(7).fill(""); titles[0] = titel;
    return { titles, days, soll, pers: leute.map(([gemeldet, funktion, maId]) => ({ perDay: [{ gemeldet, funktion, maId }, {}, {}, {}, {}, {}, {}] })) };
  };
  return { tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [
    kasten("A", [["P1", "100 SI", "m1"]], [{ funktion: "100 SI", anzahl: 1 }]),
    kasten("B", [["P1", "100 SI", "m1"]], [{ funktion: "100 SI", anzahl: 1 }]),
  ] };
}
// Juges FICTIFS, aux signatures et aux valeurs de ceux de la maison (planungsAssistent, einsatzsteuerung, verwaltung).
const richter = {
  qualifikationFuer: (q, name, code, d, maId) => (maId === "m1" ? "ja" : "fehlt"),
  abwesenheitAm: () => null, schulungAm: () => null, maPlanbar: () => ({ planbar: true }),
};
const voll = { sd: { mitarbeiter: [{ id: "m1", name: "P1" }, { id: "m2", name: "P2" }] }, qualis: [], antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [],
  verf: { m1: { "2026-12-14": "ja" }, m2: { "2026-12-14": "ja" } }, von: "2026-12-14", bis: "2026-12-14", richter };

describe("R-B · câblage", () => {
  it("les 11 Std. sont celles de lib/arbzg.js (relu comme TEXTE : le module tire la paie)", () => {
    expect(readFileSync(new URL("../../../../lib/arbzg.js", import.meta.url), "utf8")).toMatch(new RegExp(`\\bruhe: ${RUHE_MINUTEN},`));
  });
  it("un agent planifié deux fois la même nuit sur A et B : détecté, une seule affectation compte", () => {
    const e = personalEingabeAusApp({ weeks: [woche()], ...voll });
    expect(e.bedarfe.map((b) => b.engagementId).sort()).toEqual(["KW51-2026|0|0", "KW51-2026|1|0"]);
    expect(e.bedarfe[0].segment.bis - e.bedarfe[0].segment.von).toBe(480);
    expect(Object.values(e.quellen).every((q) => q === "gelesen")).toBe(true);
    const r = personalPruefen(e);
    expect(r.konflikte.map((k) => k.code)).toEqual(["DOPPELT_EINGEPLANT"]);
    expect(r.zuteilungen.filter((z) => z.ressourceId === "m1")).toHaveLength(1);
    expect(r.summe.postenFehlend).toBe(1);
    const kand = r.verdikte.flatMap((v) => v.detail.teams[0].posten[0].kandidaten).find((k) => k.ressourceId === "m2");
    expect(kand.text).toBe("hat keinen Nachweis für 100");
    expect(r.verdikte.map((v) => v.zustand).sort()).toEqual(["bereit", "nicht_moeglich"]);
    expect(koennenTeilen(e, { ressourceId: "m1", engagementIds: ["KW51-2026|0|0", "KW51-2026|1|0"] }).antwort).toBe("nein");
  });
  it("sans juges injectés : sources « nicht gelesen », rien n'est « bereit »", () => {
    const e = personalEingabeAusApp({ weeks: [woche()], ...voll, richter: {} });
    const r = personalPruefen(e);
    expect(r.verdikte.every((v) => v.zustand !== "bereit")).toBe(true);
    expect(r.verdikte[0].gruende.find((g) => g.code === "DATEN_FEHLEN").text).toMatch(/^Daten fehlen: .*Qualifikationen nicht gelesen/);
  });
});
