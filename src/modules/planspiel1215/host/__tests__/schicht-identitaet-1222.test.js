// C2-LUECKEN-A · 22.12.2026 — BANC de l'identité d'une Schicht dans la ville (concept 5.4) : le vrai hôte, les vraies règles, une
// semaine inventée. Clé concept:v2_identitaet_1222 AUS : la fiche d'hier, à l'octet.
import { afterEach, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { basis, modell } from "../../lesen/innen/modell1222/__tests__/_szene.js";
import { ficheVon, objektVon } from "../../lesen/innen/modell1222/einsatzWoche.js";
import { einsatzleitungModell } from "../../lesen/innen/modell1222/einsatzleitung.js";
import { vertragFehler } from "../../lesen/innen/modell1222/_vertrag.js";
import { projekteZeichen } from "../innenSchichtIdentitaet1222.js";
import { innenQuellen } from "../innen.js";

const PROJEKTE = [{ id: "p1", titel: "Projekt Nord", baustellen: ["Bahnhof Musterstadt"], auftragssumme: 987, lose: [{ id: "l1", projektNr: "P-11", positionen: [{ preis: 5 }] }] },
  { id: "p2", titel: "Projekt Ost", baustellen: ["Bahnhof Musterstadt"], lose: [] }, { id: "p3", titel: "Alt", geloescht: true, baustellen: ["Bahnhof Musterstadt"] }];
const welt = (f = () => {}) => { const b = { ...basis(), projekteZeichen: projekteZeichen(PROJEKTE) }; b.weeks[0].blocks[0].days[0].sid = "s1-vorlage"; f(b.weeks[0]); return b; };
const antwort = (M, id, i = 0) => ficheVon(M, id).fragen[i].antwort;
const an = () => _readFromFuerBank({ "concept:v2_identitaet_1222": "an" });
afterEach(() => _readFromFuerBank({}));

describe("deux projets possibles", () => {
  it("la fiche le dit, sans bloquer la Schicht ; les noms seulement avec l'écran Projekte", async () => {
    an();
    const M = await modell({ basisWert: welt() }), b = objektVon(M, "schicht:0-3").befunde.find((x) => x.art === "projekt");
    expect(b).toMatchObject({ schwere: "offen", titel: "Projekt unklar, 2 kommen in Frage", zustaendig: "Einsatzleitung" });
    expect(b.ursache).toBe("Mehrere Projekte passen zu dieser Schicht. Bis das geklärt ist, zählen ihre Stunden für keines davon.");
    const R = await modell({ basisWert: welt(), rechte: ["plan", "projekte"] });
    expect(objektVon(R, "schicht:0-3").befunde.find((x) => x.art === "projekt").ursache).toMatch(/^Projekt Nord und Projekt Ost passen/);
    const E = einsatzleitungModell(M), o = E.objekte.find((x) => x.id === "schicht:0-3");
    expect(o).toMatchObject({ stufe: "durchfuehrung", zustand: "offen" }); expect(o.kurz).toMatch(/Projekt unklar$/); expect(vertragFehler(E)).toEqual([]);
  });
  it("la Projekt-Nr. d'un seul Los tranche", async () => {
    an();
    const M = await modell({ basisWert: welt((w) => { w.blocks[0].days[3].pnr = "P-11"; }) });
    expect(objektVon(M, "schicht:0-3").befunde.some((x) => x.art === "projekt")).toBe(false);
    expect(objektVon(M, "schicht:0-4").befunde.some((x) => x.art === "projekt")).toBe(true);
  });
});
describe("une copie dit son origine", () => {
  it("trouvée, ou pas dans les semaines lues", async () => {
    an();
    const M = await modell({ basisWert: welt((w) => { w.blocks[0].days[2].marken = { ursprung: "s1-vorlage" }; w.blocks[2].days[4].marken = { ursprung: "s1-weg" }; }) });
    expect(antwort(M, "schicht:0-2")).toContain("Kopie der Schicht vom 14.12.2026, Bahnhof Musterstadt");
    expect(antwort(M, "schicht:2-4")).toContain("Kopie, die Vorlage steht nicht in den geladenen Wochen");
    expect(antwort(M, "schicht:0-1").join(" ")).not.toContain("Kopie");
  });
});
describe("AUS, et ce qui sort", () => {
  it("clé AUS : le même modèle, avec ou sans projets et marques", async () => {
    const f = (w) => { w.blocks[0].days[2].marken = { ursprung: "s1-vorlage" }; }, ohne = welt(f); delete ohne.projekteZeichen;
    expect(JSON.stringify(einsatzleitungModell(await modell({ basisWert: welt(f) })))).toBe(JSON.stringify(einsatzleitungModell(await modell({ basisWert: ohne }))));
    expect(JSON.stringify(await modell({ basisWert: welt(f) }))).not.toMatch(/Kopie|Projekt unklar/);
  });
  it("aucun montant ni position ; projets archivés ou supprimés écartés ; clé du bâtiment AUS : champ absent", () => {
    expect(JSON.stringify(projekteZeichen(PROJEKTE))).not.toMatch(/987|preis|position|Alt/); expect(projekteZeichen(null)).toBe(null);
    const q = { leitstand: { weeks: [], projekte: PROJEKTE } };
    expect("projekteZeichen" in innenQuellen(q, { an: () => false })).toBe(false); expect(innenQuellen(q, { an: () => true }).projekteZeichen).toHaveLength(2);
  });
});
