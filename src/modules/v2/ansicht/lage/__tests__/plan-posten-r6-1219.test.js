// ============================================================
//  BANC R2 R-6 (19.12.2026, audit FAUX-VERTS F2) — la Lage compte les postes du PLAN, pas `fehlend` (ce que le moteur
//  ne peut pas pourvoir). Un poste vide du plan que le moteur remplit lui-même (posten[].fest === false, fehlend vide)
//  ne dit plus « Posten offen: 0 · Teams vollständig: 1 von 1 » ni « Bedarfsdeckung 100 % ».
//  AUS (concept:v2_echte_daten_1217) : le calcul d'avant, mot pour mot. Données inventées, aucun nom.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { kette7, kennzahlen } from "../modell.js";
import { planPosten, planZusatz } from "../planPosten1219.js";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const ECHT = { "concept:v2_echte_daten_1217": "an" };

const H = 60;   // une Schicht de 8 Std.
const v = (id, posten, extra = {}) => ({
  id, zustand: "bereit", fehlend: [], quellen: { Wochenplan: "gelesen", Stammdaten: "gelesen" },
  segment: { von: 0, bis: 8 * H }, detail: posten === null ? undefined : { teams: [{ team: "T", posten }] }, ...extra,
});
const fest = { funktion: "A", fest: true }, leer = { funktion: "B", fest: false };
const VOLL = v("v1", [fest, fest]), LUECKE = v("v2", [fest, leer]), OHNE = v("v3", null);
const zus = (verdikte) => kette7(null, verdikte).find((g) => g.nr === 2).zusatz;
const bedarf = (verdikte) => kennzahlen(verdikte).find((k) => k.key === "bedarf").wert;

describe("R-6 · echte AN : le plan", () => {
  it("un poste vide du plan (fehlend vide) : 1 offen, 0 von 1 vollständig, Bedarfsdeckung 0 %", () => {
    karte(ECHT);
    expect(zus([LUECKE])).toBe("Posten offen: 1 · Teams vollständig: 0 von 1");
    expect(bedarf([LUECKE])).not.toMatch(/100/);
    expect(bedarf([LUECKE])).toMatch(/^0\s?%/);
  });
  it("plan complet : 0 offen, 1 von 1, 100 % (le vrai 0 reste)", () => {
    karte(ECHT);
    expect(zus([VOLL])).toBe("Posten offen: 0 · Teams vollständig: 1 von 1");
    expect(bedarf([VOLL])).toMatch(/^100\s?%/);
    expect(bedarf([VOLL, LUECKE])).toMatch(/^50\s?%/);
  });
  it("détail des équipes absent : « nicht gelesen » / « nicht gemessen », jamais un chiffre", () => {
    karte(ECHT);
    expect(planPosten(OHNE)).toBeNull();
    expect(zus([VOLL, OHNE])).toBe("Posten im Plan: nicht gelesen");
    expect(bedarf([VOLL, OHNE])).toBe("nicht gemessen");
    expect(planZusatz([v("x", [{ funktion: "A" }])])).toBe("Posten offen: 1 · Teams vollständig: 0 von 1");   // `fest` absent = non tenu
  });
});

describe("R-6 · AUS : le calcul d'avant", () => {
  it("clé echte AUS : `fehlend` comme avant (le faux vert d'avant, inchangé)", () => {
    karte({});
    expect(zus([LUECKE])).toBe("Posten offen: 0 · Teams vollständig: 1 von 1");
    expect(bedarf([LUECKE])).toMatch(/^100\s?%/);
    expect(zus([OHNE])).toBe("Posten offen: 0 · Teams vollständig: 1 von 1");
  });
});

// ---- R2 R-8 (19.12) : volet Experte, aucun id technique visible sous echte AN ----
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { experte } from "../modell.js";
import { rechnungStand } from "../planPosten1219.js";
import { LageVollAnsicht } from "../V2LageVoll.jsx";

const MIN = Math.floor(Date.UTC(2026, 11, 19, 7, 40) / 60000);   // 07:40 UTC = 08:40 Berlin
const KOPF = { rechnungsId: "rechnung-0eadecafeb2271a1", von: "2026-12-14", bis: "2026-12-20", datum: "2026-12-19" };
describe("R-8 · Experte : « angezeigt TT.MM.JJJJ, hh:mm » au lieu de l'id", () => {
  it("echte AN : l'heure du calcul (Berlin), l'id seulement en donnée", () => {
    karte(ECHT);
    expect(rechnungStand(MIN)).toBe("angezeigt 19.12.2026, 08:40");
    expect(rechnungStand(null)).toBe("angezeigt: nicht gelesen");
    const ex = experte({ kopf: KOPF, kopie: false, rechnungAm: MIN });
    expect(ex.version).toBe("angezeigt 19.12.2026, 08:40");
    expect(ex.rechnungId).toBe("rechnung-0eadecafeb2271a1");
    expect(experte({ kopie: true }).version).toBe("Kopie · Referenz 17.2 (erfunden)");
  });
  it("écran : AN → id dans data-v2-rechnung, jamais dans le texte ; AUS → comme avant, sans attribut", () => {
    const quelle = { verdikte: [], kopie: false, jetzt: MIN, stand: "19.12.2026", kopf: KOPF, quellen: { Wochenplan: "gelesen" } };
    karte(ECHT);
    const an = renderToStaticMarkup(h(LageVollAnsicht, { quelle, kette: null, heute: "2026-12-19" }));
    expect(an).toContain('data-v2-rechnung="rechnung-0eadecafeb2271a1"');
    expect(an.replace(/data-v2-rechnung="[^"]*"/g, "")).not.toMatch(/rechnung-[0-9a-f]/);
    expect(an).toMatch(/angezeigt \d\d\.\d\d\.\d{4}, \d\d:\d\d/);
    karte({});
    const aus = renderToStaticMarkup(h(LageVollAnsicht, { quelle, kette: null, heute: "2026-12-19" }));
    expect(aus).not.toContain("data-v2-rechnung");
    expect(aus).toContain("Rechnung rechnung-0eadecafeb2271a1");
    expect(experte({ kopf: KOPF, kopie: false })).toEqual(experte({ kopf: KOPF, kopie: false, rechnungAm: MIN }));
  });
});

// ---- R-6 de bout en bout : la forme d'écran (anzeigeEcht → planTeams) porte le plan, sans aucun nom ----
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { v2Lage } from "../../../anschluss/lage.js";
describe("R-6 · semaine réelle inventée (_echtWelt) : le plan arrive jusqu'à la Lage", () => {
  it("postes vides du plan comptés, Bedarfsdeckung mesurée ; planTeams = drapeaux seulement", () => {
    karte(ECHT);
    const vs = v2Lage(echtStand(), { heute: "2026-12-18" }).verdikte;
    expect(vs.every((x) => Array.isArray(x.planTeams))).toBe(true);
    expect(JSON.stringify(vs.map((x) => x.planTeams))).toMatch(/^[\[\]{}",:a-z]*$/);   // aucun nom, aucun id : posten/fest/true/false
    expect(zus(vs)).toBe("Posten offen: 3 · Teams vollständig: 2 von 5");
    expect(bedarf(vs)).not.toBe("nicht gemessen");
    expect(bedarf(vs)).not.toMatch(/^100/);
  });
});
