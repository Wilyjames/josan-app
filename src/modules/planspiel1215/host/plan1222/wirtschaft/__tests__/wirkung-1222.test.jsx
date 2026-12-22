// PLANSPIEL · WIRTSCHAFT P3 (compte 4, 22.12.2026 ; AU-9.3 en euros) — constat, cause, effet prouvé : séparés, à la main, données inventées.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BEFUND_KEY } from "../../../../../statistik/befunde.js";
import { ENTSCHEIDUNG_KEY } from "../../../../../statistik/entscheidungen.js";
import { wirkungTabelle } from "../wirkung.js";
import { Wirkung } from "../Wirkung.jsx";
import { geldwegLesen } from "../geldwegLesen.js";
import { bildProbe } from "../../../__tests__/_wirtschaftSzene1222.js";

const flach = (s) => String(s).replace(/[\u00a0\u202f]/g, " ");
const bef = (o) => ({ id: Math.random().toString(36), baustelle: "Nord", titel: "Zu viele Fahrten", status: "offen", ursacheArt: "hypothese", belege: [], betrag: null, ...o });
const ent = (o) => ({ id: Math.random().toString(36), baustelle: "Nord", problem: "Zu viele Fahrten", massnahme: "Hotel", status: "Umgesetzt", potenzialKosten: 0, potenzialErloes: 0, erreicht: null, ...o });
const T = (befunde, entscheidungen = []) => wirkungTabelle({ befunde, entscheidungen });

describe("constat ≠ cause ≠ effet", () => {
  it("trois constats (300 + 200, un sans montant), un seul belegt ; deux décisions, une mesurée : 800 prévus, 600 mesurés", () => {
    const { zeilen: [z], ...r } = T([bef({ betrag: 300, ursacheArt: "bestaetigt", belege: [{ id: "R-1" }, { id: "R-2" }] }), bef({ betrag: 200 }), bef({ titel: " zu viele  FAHRTEN " })], [ent({ potenzialKosten: 800, erreicht: 600 }), ent({ potenzialKosten: 100 })]);
    expect(z).toMatchObject({ baustelle: "Nord", motiv: "Zu viele Fahrten", festgestellt: { faelle: 3, betrag: 500, mit: 2, ohne: 1 }, ursache: { belegt: 1, vermutet: 2, belege: 2 }, wirkung: { faelle: 2, geplant: 900, gemessen: 600, mit: 1, ohne: 1, abstand: -200, bestaetigt: 1 } }); expect(r).toEqual({ lohn: 0, nichtGelesen: [] });
  });
  it("le « avant / après » d'une cause seulement supposée n'est PAS un effet ; avec un document, c'est une Veränderung à part", () => {
    const w = { vorher: -100, nachher: 900, veraenderung: 1000 };
    expect(T([bef({ status: "abgeschlossen", wirkung: w })]).zeilen[0]).toMatchObject({ veraenderung: { betrag: null, mit: 0, ohneBeleg: 1 }, wirkung: { gemessen: null } });
    expect(T([bef({ status: "abgeschlossen", ursacheArt: "bestaetigt", belege: [{ id: "x" }], wirkung: w })]).zeilen[0]).toMatchObject({ veraenderung: { betrag: 1000, mit: 1, ohneBeleg: 0 }, wirkung: { gemessen: null } });
  });
  it("rien de mesuré → null, jamais 0 ; un effet mesuré de 0 € reste 0 €", () => {
    expect(T([], [ent({ potenzialKosten: 50 })]).zeilen[0].wirkung).toMatchObject({ gemessen: null, abstand: null }); expect(T([], [ent({ potenzialKosten: 50, erreicht: 0 })]).zeilen[0].wirkung).toMatchObject({ gemessen: 0, abstand: -50, bestaetigt: 0 });
    expect(T([bef({})]).zeilen[0].festgestellt.betrag).toBe(null);
  });
  it("retiré ou refusé : pas compté ; la paie : ni montrée ni chiffrée, seulement comptée ; chantier et motif séparent les lignes", () => {
    const r = T([bef({ status: "zurueckgenommen", betrag: 9 }), bef({ titel: "Lohnkosten zu hoch", betrag: 7777 }), bef({ baustelle: "Süd" }), bef({ titel: "Rechnung fehlt" })], [ent({ status: "Abgelehnt", erreicht: 5 })]);
    expect(r.zeilen.map((z) => [z.baustelle, z.motiv])).toEqual([["Nord", "Rechnung fehlt"], ["Süd", "Zu viele Fahrten"]]); expect(r.lohn).toBe(1); expect(JSON.stringify(r)).not.toMatch(/7777|Lohnkosten/);
  });
  it("non lu → nommé", () => { expect(wirkungTabelle({}).nichtGelesen).toEqual(["Befunde", "Entscheidungen"]); });
});

describe("l'écran et la lecture", () => {
  const h = (t) => flach(renderToStaticMarkup(createElement(Wirkung, { tabelle: t })));
  it("trois colonnes, le nombre de cas partout, rien de supposé en euros", () => {
    const t = h(T([bef({ betrag: 300 }), bef({ status: "abgeschlossen", wirkung: { veraenderung: 1234 } })], [ent({ potenzialKosten: 800, erreicht: 600 })]));
    for (const x of ["Festgestellt", "Ursache", "Nachgewiesene Wirkung", "300,00 €", "2 Fälle, 1 ohne Betrag", "Nicht belegt", "+600,00 € je Monat", "1 von 1 Fall gemessen", "Abstand zum Plan -200,00 €", "keine Wirkung gerechnet"]) expect(t.replace(/−/g, "-")).toContain(x);
    expect(t).not.toContain("1.234"); expect(t).not.toMatch(/undefined|NaN/); const q = fs.readFileSync(path.resolve(__dirname, "../Wirkung.jsx"), "utf8"); expect((q.match(/(\d*\.?\d+)px/g) || []).filter((y) => y !== "1px")).toEqual([]);
  });
  it("un cas sur deux avec document → « Teilweise belegt »", () => { const x = { ursacheArt: "bestaetigt", belege: [{ id: "x" }] }; expect(h(T([bef(x), bef({})]))).toContain("Teilweise belegt"); expect(h(T([bef(x)]))).toContain("<b>Belegt</b>"); });
  it("vide et non lu ne se confondent pas", () => { expect(h(T([]))).toContain("Noch kein Befund und keine Entscheidung erfasst."); const n = h(wirkungTabelle({})); expect(n).toContain("Nicht gelesen: Befunde, Entscheidungen."); expect(n).not.toContain("Noch kein Befund"); });
  it("geldwegLesen lit la vraie clé des Befunde ; tombée → « nicht gelesen »", async () => {
    const k = [], tueren = { wirtschaft: async () => ({ bild: bildProbe(), regeln: null }), material: async () => ({}), kv: async (x, leer) => { k.push(x); return x === BEFUND_KEY ? null : x === ENTSCHEIDUNG_KEY ? { entscheidungen: [ent({ erreicht: 5 })] } : leer; } }, r = await geldwegLesen({ heute: "2026-12-22" }, { tueren });
    expect(k).toContain(BEFUND_KEY); expect(r.wirkung.nichtGelesen).toEqual(["Befunde"]); expect(r.wirkung.zeilen[0].wirkung.gemessen).toBe(5);
    const leer = await geldwegLesen({ heute: "2026-12-22" }, { tueren: { ...tueren, kv: async (x, l) => (x === ENTSCHEIDUNG_KEY ? null : l) } }); expect(leer.wirkung.nichtGelesen).toEqual(["Entscheidungen"]);
  });
});
