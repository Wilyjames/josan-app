// A1 (23.12.2026) — une personne krank ne compte plus « bestätigt » (décision de COORD4), et « Ersatz suchen » mène à sa Schicht.
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { standProPerson, wochenBilanz } from "../logic.js";
import { abwesenheitsPruefer } from "../../abwesenheit/deckung.js";
import ErsatzSuchenLinks from "../../abwesenheit/components/ErsatzSuchenLinks.jsx";
import { offeneErsatzSchichten } from "../../abwesenheit/ersatzSchichten.js";
import { weekEinsaetze, allEinsaetze } from "../../../lib/woche.js";

const zelle = (n) => ({ gemeldet: n, abgerechnet: "", funktion: "100 SI", auto: "" });
const woche = () => ({ tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [{ titles: Array(7).fill("Musterstadt"), mat: [],
  days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: d < 5 ? "07:00 - 15:00" : "", kunde: d < 5 ? "Musterkunde" : "", anr: "", status: "" })),
  pers: ["Dario Beispiel", "Anna Muster"].map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => zelle(d < 5 ? n : "")) })) }] });
const krank = (x = {}) => ({ id: "a1", typ: "krank", status: "genehmigt", name: "Dario Beispiel", von: "2026-12-22", bis: "2026-12-26", ...x });
const alle = (st) => new Map(weekEinsaetze(woche()).map((e) => [e.id, { st }]));
const pruef = (a) => abwesenheitsPruefer({ antraege: [a], monday: "2026-12-21" });

describe("krank et confirmé", () => {
  it("5/5 bestätigt, puis krank dès mardi : 1/1, quatre « abwesend » ; l'autre ne bouge pas", () => {
    const [d, a] = standProPerson(woche(), alle("bestaetigt"), pruef(krank()));
    expect(d).toMatchObject({ n: 1, m: 1 }); expect(d.stati.filter((s) => s === "abwesend")).toHaveLength(4);
    expect(a).toMatchObject({ n: 5, m: 5 });
  });
  it("malade toute la semaine : ni « bestätigt » ni « offen » dans le compte des personnes", () => {
    const p = pruef(krank({ von: "2026-12-21" }));
    expect(standProPerson(woche(), alle("bestaetigt"), p)[0]).toMatchObject({ n: 0, m: 0 });
    expect(wochenBilanz(woche(), alle("bestaetigt"), p)).toMatchObject({ gruen: 1, gesamt: 1 });
    expect(wochenBilanz(woche(), alle("bestaetigt"))).toMatchObject({ gruen: 2, gesamt: 2 });
  });
  it("demande pas encore accordée : rien ne change ; un refus reste un refus", () => {
    expect(standProPerson(woche(), alle("bestaetigt"), pruef(krank({ status: "eingereicht" })))[0]).toMatchObject({ n: 5, m: 5 });
    expect(standProPerson(woche(), alle("abgelehnt"), pruef(krank()))[0].stati).toEqual(Array(5).fill("abgelehnt"));
  });
});

describe("« Ersatz suchen » mène à la Schicht", () => {
  const w = woche(), einsaetze = allEinsaetze({ weeks: [w] });
  it("les Schichten d'aujourd'hui à la fin de l'absence, le bon Kasten ; le passé et l'autre personne n'y sont pas", () => {
    const l = offeneErsatzSchichten({ antrag: krank(), einsaetze, wochen: [w], heute: "2026-12-23" });
    expect(l.map((s) => s.datum)).toEqual(["2026-12-23", "2026-12-24", "2026-12-25"]);
    expect(l[0]).toMatchObject({ bi: 0, weekTag: w.tag, baustelle: "Musterstadt" });
  });
  it("un remplaçant inscrit : la ligne part ; absence finie : rien", () => {
    const v = woche(); v.blocks[0].pers[0].perDay[2].abgerechnet = "Bea Beispiel";
    expect(offeneErsatzSchichten({ antrag: krank(), einsaetze: allEinsaetze({ weeks: [v] }), wochen: [v], heute: "2026-12-23" }).map((s) => s.tag)).toEqual([3, 4]);
    expect(offeneErsatzSchichten({ antrag: krank(), einsaetze, wochen: [w], heute: "2026-12-27" })).toEqual([]);
  });
  it("sans la porte du plan : aucun bouton", () => {
    const p = { antrag: krank(), einsaetze, wochen: [w], heute: "2026-12-23" };
    expect(renderToStaticMarkup(createElement(ErsatzSuchenLinks, p))).toBe("");
    expect(renderToStaticMarkup(createElement(ErsatzSuchenLinks, { ...p, oeffneZiel: vi.fn() })).split("<button").length - 1).toBe(3);
  });
});
