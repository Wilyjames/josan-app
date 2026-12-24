// JUMEAU-3 · 24.12 — clé zwilling:neue_baustelle_termin_1224 : le moteur `terminSuche` (nouveau chantier à date négociable), qui
// dormait depuis le 16.12, branché sur le plan réel sous « Ziel suchen ». DONNÉES INVENTÉES (welt4Wochen). Aucune paie.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { welt4Wochen } from "../../../ziel/__tests__/_welt4wochen.js";
import { terminSuche } from "../../../ziel/termin.js";
import { schichtSegment } from "../../../kern/index.js";
import { terminEcht, terminAn, haeufigsteSchicht, TERMIN_SCHALTER } from "../neueBaustelleTermin1224.js";
import { NeueBaustelleTermin } from "../NeueBaustelleTermin1224.jsx";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const W = welt4Wochen({ wochen: 2 });
const STAND = { weeks: W.wochen, sd: W.stammdaten, verf: null };

describe("clé", () => {
  it("absente, « aus », lecteur qui lève : éteinte ; la carte ne rend rien", () => {
    expect(terminAn()).toBe(false);
    karte({ [TERMIN_SCHALTER]: "aus" }); expect(terminAn()).toBe(false);
    expect(r(h(NeueBaustelleTermin, { stand: STAND, heute: W.von }))).toBe("");
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); expect(terminAn()).toBe(false);
    karte({ [TERMIN_SCHALTER]: "an" }); expect(terminAn()).toBe(true);
  });
});

describe("le moteur sur le plan", () => {
  it("la Schicht posée est la plus fréquente du plan, heures et équipe", () => {
    const e = (von, bis, posten) => ({ segment: schichtSegment("2026-12-28", von, bis), posten });
    const p = [{ funktion: "100", anzahl: 2 }];
    expect(haeufigsteSchicht([e("22:00", "06:00", p), e("22:00", "06:00", p), e("06:00", "14:00", [{ funktion: "150", anzahl: 1 }])])).toEqual({ von: "22:00", bis: "06:00", posten: p, schichten: 2 });
    expect(haeufigsteSchicht([])).toBeNull();
  });
  it("plan non chargé : « nicht gelesen », rien de calculé", () => {
    expect(terminEcht(null, { heute: W.von })).toMatchObject({ gelesen: false, schreibt: false });
    expect(terminEcht({ weeks: [] }, { heute: W.von }).gelesen).toBe(false);
  });
  it("14 jours essayés ; une équipe entière le même jour, sinon les postes tenables un par un", () => {
    const t = terminEcht(STAND, { heute: W.von });
    expect(t.schreibt).toBe(false);
    expect(t.tageGeprueft).toBe(14);
    expect(t.team).toEqual([{ funktion: "100", anzahl: 1 }, { funktion: "150", anzahl: 1 }, { funktion: "300", anzahl: 1 }]);
    expect(t.schicht.text).toBe("06:00–14:00 Uhr (8 Std.)");
    const z = Object.fromEntries(t.zeilen.map((x) => [x.tag, x]));
    expect(z["2026-11-23"].ab).toBe(true);
    //  25.11. : 2 personnes « 100 », 4 « 150 », aucune « 300 » admises par le juge → 2 postes sur 3, pas d'équipe (hier : « 3 von 3 »)
    expect(z["2026-11-25"]).toMatchObject({ team: false, ab: false, besetzbar: "2 von 3" });
    expect(t.moeglichAb[0]).toBe("2026-11-23");
    expect(t.satz).toBe(`Frühester Beginn: 23.11.2026. Ein ganzes Team (1 × 100, 1 × 150, 1 × 300) ist an ${t.moeglichAb.length} von 14 Tagen möglich, wenn bestätigt.`);
    expect(JSON.stringify(t)).not.toMatch(/Testperson|ma-\d|€/);
  });
  it("plusieurs Schichten de suite : chaque jour doit porter une équipe entière", () => {
    const eins = terminEcht(STAND, { heute: W.von }), drei = terminEcht(STAND, { heute: W.von, naechte: 3 });
    const ok = new Set(eins.moeglichAb);
    expect(drei.moeglichAb).toEqual(eins.zeilen.map((x) => x.tag).filter((d, i, l) => ok.has(d) && ok.has(l[i + 1]) && ok.has(l[i + 2])));
    expect(drei.moeglichAb).not.toContain("2026-11-23");
    expect(drei.satz).toContain("3 Schichten hintereinander");
  });
  it("une équipe trop grande : aucun jour, dit tel quel ; aucune personne demandée : dit tel quel", () => {
    const t = terminEcht(STAND, { heute: W.von, posten: [{ funktion: "100", anzahl: 60 }] });
    expect(t.moeglichAb).toEqual([]);
    expect(t.satz).toBe("An keinem der 14 Tage ist ein ganzes Team (60 × 100) frei.");
    expect(terminEcht(STAND, { heute: W.von, posten: [] }).satz).toBe("Kein Posten gewählt: wähle mindestens eine Person.");
  });
  it("une semaine non chargée n'est jamais essayée (sans plan, tout le monde paraîtrait libre)", () => {
    const t = terminEcht({ ...STAND, weeks: W.wochen.slice(0, 1) }, { heute: W.von });
    expect(t.tageGeprueft).toBe(7);
    expect(t.nichtGelesen).toEqual(["2026-11-30"]);
    expect(t.zeilen.every((x) => x.tag < "2026-11-30")).toBe(true);
  });
  it("le moteur compte les postes tenables par couplage, pas les personnes", () => {
    const seg = schichtSegment("2026-12-14", "06:00", "14:00");
    const p = (id, f) => ({ typ: "person", id, verfuegbar: [seg], eigenschaften: { funktionen: [f] } });
    const e = { engagementId: "n", baustelle: "n", segment: seg, posten: [{ funktion: "100", anzahl: 1 }, { funktion: "150", anzahl: 1 }, { funktion: "300", anzahl: 1 }] };
    const t = terminSuche({ starts: ["2026-12-14"], engagementFuer: () => e, ressourcen: [p("a", "100"), p("b", "100"), p("c", "100")] });
    expect(t.tage[0]).toMatchObject({ moeglich: false, besetzbar: "1 von 3" });
  });
});

describe("la carte", () => {
  it("clé allumée : phrase, trois premiers jours, boutons, tous les jours repliés ; ni nom, ni montant, ni liste déroulante", () => {
    karte({ [TERMIN_SCHALTER]: "an" });
    const html = r(h(NeueBaustelleTermin, { stand: STAND, heute: W.von }));
    expect(html).toContain("Ab wann geht ein ganzes Team?");
    expect(html).toContain("Frühester Beginn: 23.11.2026.");
    expect(html.split("<details")[0].match(/data-termin-tag=/g).length).toBe(3);
    expect(html.split("<details")[1].match(/data-termin-tag=/g).length).toBe(14);
    expect(html.match(/data-termin-funktion=/g).length).toBe(3);
    expect(html).toContain("nicht geprüft");
    expect(html).not.toMatch(/Testperson|€|<select|\d+px/);
  });
  it("plan non chargé : la carte ne rend rien", () => {
    karte({ [TERMIN_SCHALTER]: "an" });
    expect(r(h(NeueBaustelleTermin, { stand: null, heute: W.von }))).toBe("");
  });
});
