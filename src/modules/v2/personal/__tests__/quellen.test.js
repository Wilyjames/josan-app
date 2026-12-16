// Câblage réel : `weekEinsaetze` (lecteur canonique du Wochenplan), `sollNormalisieren`, `qualifikationFuer`,
// `abwesenheitAm`, `ARBZG_MINUTEN`. Semaine entièrement fictive (sites A et B, personnes P1–P3).
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../../lib/woche.js";
import { personalEingabeAusApp } from "../lesen/quellen.js";
import { personalPruefen } from "../motor.js";
import { koennenTeilen } from "../fragen.js";

function woche() {
  const kasten = (titel, leute, soll) => {
    const b = emptyBlock();
    b.titles[0] = titel;
    b.days[0] = { ...b.days[0], uhrzeit: "22:00-06:00" };
    b.pers = leute.map(([name, funktion, maId]) => { const perDay = Array(7).fill(null).map(() => ({})); perDay[0] = { gemeldet: name, funktion, maId }; return { perDay }; });
    if (soll) b.soll = soll;
    return b;
  };
  return { tag: "KW51-2026", monday: new Date(2026, 11, 14, 12).toISOString(), blocks: [
    kasten("A", [["P1", "100 SI", "m1"]], [{ funktion: "100 SI", anzahl: 1 }]),
    kasten("B", [["P1", "100 SI", "m1"]], [{ funktion: "100 SI", anzahl: 1 }]),
  ] };
}

describe("R-B · câblage sur les juges de la maison", () => {
  it("un agent planifié deux fois la même nuit sur A et B : détecté, une seule affectation compte", () => {
    const e = personalEingabeAusApp({ weeks: [woche()], sd: { mitarbeiter: [{ id: "m1", name: "P1" }, { id: "m2", name: "P2" }] }, qualis: [{ maId: "m1", name: "SIPO Prüfungsschein", ablauf: "2027-12-31" }], antraege: [], schulungen: [], verf: {}, von: "2026-12-14", bis: "2026-12-14" });
    expect(e.bedarfe.map((b) => b.engagementId).sort()).toEqual(["KW51-2026|0|0", "KW51-2026|1|0"]);
    expect(e.bedarfe[0].segment.bis - e.bedarfe[0].segment.von).toBe(480);
    expect(e.regeln.ruheMinuten).toBe(660);
    expect(e.quellen.Wochenplan).toBe("gelesen");
    const r = personalPruefen(e);
    expect(r.konflikte.map((k) => k.code)).toEqual(["DOPPELT_EINGEPLANT"]);
    expect(r.zuteilungen.filter((z) => z.ressourceId === "m1")).toHaveLength(1);
    expect(r.summe.postenFehlend).toBe(1);   // P2 sans titre SIPO : « fehlt » (qualifikationFuer)
    const kand = r.verdikte.flatMap((v) => v.detail.teams[0].posten[0].kandidaten).find((k) => k.ressourceId === "m2");
    expect(kand.text).toBe("hat keinen Nachweis für 100");
    const t = koennenTeilen(e, { ressourceId: "m1", engagementIds: ["KW51-2026|0|0", "KW51-2026|1|0"] });
    expect(t.antwort).not.toBe("ja");
  });
  it("sources non lues : rien n'est « bereit »", () => {
    const e = personalEingabeAusApp({ weeks: [woche()], sd: null, von: "2026-12-14", bis: "2026-12-14" });
    const r = personalPruefen(e);
    expect(r.verdikte.every((v) => v.zustand !== "bereit")).toBe(true);
    expect(r.verdikte[0].gruende.find((g) => g.code === "DATEN_FEHLEN").text).toMatch(/^Daten fehlen: /);
  });
});
