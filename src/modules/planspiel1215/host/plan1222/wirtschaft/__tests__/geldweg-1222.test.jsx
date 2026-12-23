// ============================================================
//  PLANSPIEL · WIRTSCHAFT P2 (compte 4, 22.12.2026 ; AU-4.2k) — le chemin de l'argent, valeurs À LA MAIN, données inventées
//  (_wirtschaftSzene1222.js : Nord Vertrag 124 000 €, Budget 90 000 €, Kosten 61 250,40 € ; Süd sans Budget ; Ost partagée).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { vertragFehler, raeumeVon } from "../../../../lesen/innen/modell1222/_vertrag.js";
import { bildProbe, zeile } from "../../../__tests__/_wirtschaftSzene1222.js";
import { gebundenLesen } from "../gebunden.js";
import { geldwegModell, gebundenFuer, stufenVon, RAEUME } from "../geldweg.js";
import { geldwegLesen } from "../geldwegLesen.js";
import Geldweg from "../Geldweg.jsx";
import * as Pied from "../../../pied1221/wirtschaftGeldweg.js";

const HEUTE = "2026-12-22", flach = (s) => String(s).replace(/[\u00a0\u202f]/g, " ");
const NORD = "Probebaustelle Nord";
const haus = (o = {}) => ({ id: "u1", name: "Probehaus", baustelle: NORD, plaetze: 4, belegungen: [], ...o });
const vertrag = (o = {}) => ({ id: "v1", unterkunftId: "u1", von: "2026-10-01", bis: "2027-02-28", betrag: 1000, nebenkosten: 100, zyklus: "monatlich", status: "Aktiv", ...o });
const lesen = (o = {}) => gebundenLesen({ heute: HEUTE, unterkunft: { unterkuenfte: [haus()] }, zuordnungen: { zuordnungen: [] }, vertraege: { vertraege: [vertrag()] }, zahlungen: { zahlungen: [] }, material: { miete: [] }, ...o });
const miete = (o = {}) => ({ id: "m1", bezeichnung: "Probelampe", baustelle: NORD, beginn: "2026-12-20", rueckgabeGeplant: "2026-12-31", preisArt: "tag", preis: 10, menge: 2, ...o });
const nord = (b) => b.projekte.find((k) => k.projektId === "p-nord"), st = (k, G, q) => Object.fromEntries(stufenVon(k, G, q).map((s) => [s.id, s]));

describe("① gebunden : après ce qui est déjà compté, jusqu'à la fin du contrat", () => {
  it("loyer 1100 €/mois jusqu'au 28.02 : janvier et février = 2200 € ; décembre est déjà dans les coûts", () => {
    expect(lesen().posten).toEqual([{ art: "unterkunft", was: "Miete Probehaus", baustelle: NORD, betrag: 2200, bis: "2027-02-28" }]);
  });
  it("contrat sans fin → nommé, pas compté ; contrat fini, storniert, ou fin dans le mois → rien", () => {
    expect(lesen({ vertraege: { vertraege: [vertrag({ bis: null })] } })).toMatchObject({ posten: [], offen: [{ was: "Probehaus", fehlt: "Ende des Mietvertrags" }] });
    for (const o of [{ bis: "2026-11-30" }, { status: "Storniert" }, { bis: "2026-12-31" }]) expect(lesen({ vertraege: { vertraege: [vertrag(o)] } })).toMatchObject({ posten: [], offen: [] });
  });
  it("matériel : 2 × 10 € × 9 jours restants (23.–31.12.) = 180 € ; rendu ou storniert → rien ; sans jour de retour → nommé", () => {
    expect(lesen({ vertraege: { vertraege: [] }, material: { miete: [miete()] } }).posten).toEqual([{ art: "material", was: "Miete Probelampe", baustelle: NORD, betrag: 180, bis: "2026-12-31" }]);
    expect(lesen({ vertraege: { vertraege: [] }, material: { miete: [miete({ rueckgabeIst: "2026-12-21" }), miete({ id: "m2", archiv: { art: "storniert" } })] } })).toMatchObject({ posten: [], offen: [] });
    expect(lesen({ material: { miete: [miete({ rueckgabeGeplant: null })] } }).offen).toEqual([{ art: "material", was: "Probelampe", baustelle: NORD, fehlt: "Rückgabetag" }]);
  });
  it("source non lue → nommée, jamais 0", () => { expect(lesen({ zahlungen: null }).nichtGelesen).toEqual(["Unterkunft"]); expect(lesen({ material: null }).nichtGelesen).toEqual(["Material"]); });
});

describe("② les six étapes d'un projet", () => {
  it("Nord : Budget 90 000, Kosten 61 250,40, gebunden 2 200 → 28 749,60 frei aujourd'hui, 26 549,60 avec ce qui est engagé", () => {
    const b = bildProbe(), s = st(nord(b), lesen(), b.quellen);
    expect(s.geplant.betrag).toBe(90000); expect(s.gebunden).toMatchObject({ betrag: 2200, zustand: "ok" }); expect(s.erbracht.betrag).toBe(61250.4);
    expect(s.abweichung).toMatchObject({ betrag: -26549.6, zustand: "ok" }); expect(flach(s.abweichung.getan)).toBe("Bis heute: 28.749,60 € frei, mit Gebundenem: 26.549,60 € frei"); expect(s.bilanz.betrag).toBe(nord(b).ergebnis);
  });
  it("dans le budget aujourd'hui, au-dessus avec ce qui est engagé : c'est dit, et la porte est fermée", () => {
    const b = bildProbe(), s = st(nord(b), lesen({ vertraege: { vertraege: [vertrag({ betrag: 19900 })] } }), b.quellen);   // 2 × 20 000
    expect(s.abweichung.zustand).toBe("blockiert"); expect(flach(s.abweichung.grund)).toBe("Mit allem, was gebunden ist: 11.250,40 € über Budget");
  });
  it("sans Budget, sans coûts complets, sans lecture : chaque pièce NOMME ce qui manque ; jamais « 0,00 € »", () => {
    const b = bildProbe(), k = b.projekte.find((x) => x.projektId === "p-sued"), s = st(k, null, b.quellen);
    expect(s.geplant).toMatchObject({ betrag: null, kurz: "Budget fehlt", fehlt: ["Budget"] }); expect(s.gebunden).toMatchObject({ betrag: null, zustand: "ohne", kurz: "nicht gelesen" }); expect(s.abweichung).toMatchObject({ betrag: null, kurz: "nicht berechenbar" });
    const c = bildProbe({ jahre: [{ jahr: "2026", zeilen: [zeile(NORD, 95000, 1000, { arbeitFehlt: true })] }] }), t = st(nord(c), lesen(), c.quellen);
    expect(t.erbracht).toMatchObject({ betrag: null, zustand: "offen" }); expect(flach(t.erbracht.kurz)).toBe("ab 95.000,00 €"); expect(flach(t.abweichung.kurz)).toBe("ab 5.000,00 € zu viel"); expect(t.abweichung.zustand).toBe("blockiert");
    for (const x of [...Object.values(s), ...Object.values(t)]) expect(flach(x.kurz)).not.toMatch(/(^|\D)0,00 €/);
    const n = bildProbe({ jahre: null }), u = st(nord(n), lesen(), n.quellen); expect(u.erbracht.zustand).toBe("ohne"); expect(u.erbracht.betrag).toBe(null);
  });
  it("le mot Defizit vient du verdict de l'app seulement", () => {
    const b = bildProbe(); for (const k of [...b.projekte, ...b.ohneProjekt]) { const s = st(k, lesen(), b.quellen).bilanz; expect(/Defizit/.test(s.grund)).toBe(!!k.urteil && /Defizit/.test(k.urteil.wort)); expect(s.zustand === "blockiert").toBe(!!k.urteil && k.urteil.urteil === "defizit_bestaetigt"); }
  });
});

describe("③ le bâtiment", () => {
  const b = bildProbe(), M = geldwegModell({ bild: b, G: lesen() }), n = b.projekte.length + b.ohneProjekt.length;
  it("tient le contrat, six pièces dans l'ordre, chaque projet une fois par pièce, sa fiche montre ses six étapes", () => {
    expect(vertragFehler(M)).toEqual([]); expect(raeumeVon(M).map((r) => r.id)).toEqual(RAEUME.map((r) => r.id)); expect(M.objekte).toHaveLength(6 * n);
    for (const o of M.objekte) { expect(o.weg).toHaveLength(6); expect(o.links).toHaveLength(5); for (const l of o.links) expect(M.objekte.some((x) => x.id === l)).toBe(true); }
  });
  it("une pièce n'additionne que le connu et dit combien manquent ; chaque euro engagé apparaît une fois, même sans projet", () => {
    const R = Object.fromEntries(raeumeVon(M).map((r) => [r.id, r])); expect(flach(R.geplant.zeile)).toBe(`90.000,00 €, ${n - 1} ohne Betrag`);
    const G = lesen({ unterkunft: { unterkuenfte: [haus({ baustelle: "Niemandsland" })] } }), N = geldwegModell({ bild: b, G }), rest = N.objekte.find((o) => o.id === "gebunden:rest"); expect(rest.betrag).toBe(2200); expect(rest.zustand).toBe("offen");
    const alle = [...b.projekte, ...b.ohneProjekt].reduce((s, k) => s + gebundenFuer(k, lesen()).betrag, 0); expect(alle).toBe(2200);
  });
  it("dit sa période : toutes les années lues, pas le mois montré à côté", () => { expect(M.detail).toContain("Kosten und Erlös aus 2026 zusammen, nicht nur aus diesem Monat"); expect(geldwegModell({ bild: bildProbe({ jahre: null }), G: null }).detail).not.toContain("zusammen"); });
  it("Projekte non lus → dit, aucun « 0 »", () => { const N = geldwegModell({ bild: bildProbe({ projekte: null, jahre: null }), G: null }); expect(N.antwort).toBe("Die Projekte sind nicht gelesen"); expect(N.achse.stufen.every((s) => s.zeile === "nicht gelesen")).toBe(true); });
});

describe("④ l'écran, la clé, le droit", () => {
  const h = (p) => flach(renderToStaticMarkup(createElement(Geldweg, { ort: "finanzen", heute: HEUTE, profil: "chefin", ...p }))), d = { bild: bildProbe(), gebunden: lesen() };
  it("dessine les six pièces ; aucun <select>, aucun id technique, px seulement 1px dans mon fichier", () => {
    const t = h({ start: d }); for (const r of RAEUME) expect(t).toContain(`Raum ${RAEUME.indexOf(r) + 1}: ${r.name}`); expect(t).toContain("dem Vertrag"); expect(t).not.toContain("vom Handy"); expect(t).not.toContain("<select");
    expect(t.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, " ")).not.toMatch(/p-nord|undefined|NaN|projekt:/);
    const q = fs.readFileSync(path.resolve(__dirname, "../Geldweg.jsx"), "utf8"); expect((q.match(/(\d*\.?\d+)px/g) || []).filter((y) => y !== "1px")).toEqual([]);
  });
  it("sans le droit aux montants : la phrase de la règle, aucun euro, aucune lecture", () => { let n = 0; const t = h({ profil: "teamleiter", start: d, lesen: () => { n += 1; } }); expect(t).toContain('data-wirt-stand="verborgen"'); expect(t).not.toMatch(/\d €/); expect(n).toBe(0); });
  it("clé AUS : la porte est fermée ; les deux bâtiments seulement", () => {
    expect(Pied.an()).toBe(false); expect(Pied.an((k) => k === "planspiel:wirtschaft_1222")).toBe(false); expect(Pied.an((k) => k === "planspiel:geldweg_1223")).toBe(false); expect(Pied.an((k) => ["planspiel:wirtschaft_1222", "planspiel:geldweg_1223"].includes(k))).toBe(true);
    expect(Pied.passt("prof.statistiker")).toEqual({ ort: "statistiker" }); expect(Pied.passt("bau.1")).toBe(null); expect(Pied.passt("prof.fuhrpark")).toBe(null);
  });
  it("les lectures : portes témoins, un contrat tombé est nommé, rien de la paie n'est demandé", async () => {
    const k = [], T = { wirtschaft: async () => ({ bild: d.bild, regeln: null }), kv: async (x, leer) => { k.push(x); if (x.endsWith("_vertraege")) throw new Error("x"); return leer; }, material: async () => ({ miete: [] }) }, r = await geldwegLesen({ heute: HEUTE }, { tueren: T });
    expect(r.gebunden.nichtGelesen).toEqual(["Unterkunft"]); expect(k.join()).not.toMatch(/lohn|gehalt/i);
  });
});
