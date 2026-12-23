// ============================================================
//  A4 · 23.12.2026 — LA CLOCHE NE CACHE PLUS UNE ALERTE.
//  Clés de la production (concept:signale_v2_1216 et n3:q2_reste_1213 allumées) : les cloches « einmal am Tag gesammelt »
//  du même signal et du même jour ne laissaient que la première arrivée, sans le dire. Deux TÜV kritisch : une seule vue.
//  Chemin entier : dépôt habillé (list, markGelesen) → panneau. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as F from "../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { glockeKanalAnbringen } from "../../signale1216/anbindung.js";
import { SIGNALE_V2_SCHALTER } from "../../signale1216/signalPlan.js";
import NotificationCenter, { Eintrag } from "../components/NotificationCenter.jsx";
import BuendelZeile from "../components/glockeBuendel1213.jsx";
import { BUENDEL_SCHALTER, tagesBuendeln, istBuendel, buendelLabel } from "../tagesBuendel1213.js";
import { neueAnkuenfte } from "../ankunft.js";
import { zaehleUngelesen } from "../logic.js";

const JETZT = new Date("2026-12-23T12:00:00Z");
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
  F._readFromFuerBank({ [BUENDEL_SCHALTER]: "an", [SIGNALE_V2_SCHALTER]: "an" }); schalterLeserSetzen(F.readFromKarte); });
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); vi.useRealTimers(); });

const n = (id, typ, prioritaet, titel, text, min = 5) => ({ id, typ, prioritaet, titel, text, an: "dispo:x", ziel: { view: "material" }, gelesen_am: null,
  created_at: new Date(JETZT.getTime() - min * 60000).toISOString() });
const TUEV = [n("t1", "fahrzeug_tuev", "kritisch", "TÜV ist ABGELAUFEN", "XX-UE 101"), n("t2", "fahrzeug_tuev", "kritisch", "TÜV läuft JETZT ab", "XX-UE 102")];
const LAGER = [
  n("m1", "material_bestand_niedrig", "info", "Bestand knapp", "Kegel", 1),
  n("m2", "material_bestand_niedrig", "wichtig", "Mindestbestand unterschritten", "Handlampe", 9),
  n("m3", "material_bestand_niedrig", "wichtig", "Mindestbestand unterschritten", "Rottenwarngerät", 5),
  n("m4", "material_bestand_niedrig", "kritisch", "Material nicht verfügbar", "Absperrbake"),
];
const depot = (zeilen) => { let l = zeilen; const r = { list: async () => l, markGelesen: async (w, id) => { l = l.map((x) => (x.id === id ? { ...x, gelesen_am: JETZT.toISOString() } : x)); } };
  return glockeKanalAnbringen(r, F.schalterAn); };
const panel = (list) => renderToStaticMarkup(<NotificationCenter list={list} onOeffnen={() => {}} onAktion={() => {}} onAlleGelesen={() => {}} />);

describe("kritisch reste visible", () => {
  it("deux TÜV kritisch du même jour : les deux sont à l'écran, et comptés", async () => {
    const l = await depot(TUEV).list("x");
    const html = panel(l);
    expect(html).toContain("XX-UE 101");
    expect(html).toContain("XX-UE 102");
    expect(zaehleUngelesen(l)).toBe(2);
  });
  it("Lager : l'article à zéro a sa ligne ; les autres font UNE ligne, la plus urgente et la plus récente en tête", async () => {
    const l = await depot(LAGER).list("x");
    const zeilen = tagesBuendeln(l);
    expect(zeilen).toHaveLength(2);
    expect(zeilen[0].id).toBe("m4");
    const b = zeilen[1];
    expect(istBuendel(b)).toBe(true);
    expect([b.titel, b.text, b.anzahl, b.gemischt]).toEqual(["Mindestbestand unterschritten", "Rottenwarngerät", 3, true]);
    expect(buendelLabel(b, JETZT)).toBe("Mindestbestand unterschritten · und 2 weitere · heute");
    expect(panel(l)).toContain("Absperrbake");
  });
});

describe("le groupe se dit, s'ouvre et ne ment pas", () => {
  it("replié « und 2 weitere », sans « 3× » sous un titre qui ne vaut pas pour tous ; ouvert : toutes", async () => {
    const [, b] = tagesBuendeln(await depot(LAGER).list("x"));
    const zu = renderToStaticMarkup(<BuendelZeile b={b} Zeile={Eintrag} now={JETZT} onOeffnen={() => {}} onAktion={() => {}} />);
    expect(zu).toContain("und 2 weitere");
    expect(zu).not.toContain("3×");
    const auf = renderToStaticMarkup(<BuendelZeile b={b} Zeile={Eintrag} now={JETZT} startAuf onOeffnen={() => {}} onAktion={() => {}} />);
    for (const w of ["Kegel", "Handlampe", "Rottenwarngerät"]) expect(auf).toContain(w);
  });
  it("lire une cloche ne marque pas les autres", async () => {
    const r = depot(LAGER);
    await r.markGelesen("x", "m3");
    expect((await r.list("x")).filter((x) => !x.gelesen_am).map((x) => x.id)).toEqual(["m1", "m2", "m4"]);
  });
});

describe("la carte « Neue Benachrichtigung »", () => {
  it("une nouvelle kritisch s'annonce ; une de plus dans un groupe déjà annoncé, non", async () => {
    const vorher = await depot([LAGER[1]]).list("x");
    const { gesehen } = neueAnkuenfte(null, vorher);
    const { neu } = neueAnkuenfte(gesehen, await depot([LAGER[1], LAGER[2], LAGER[3]]).list("x"));
    expect(neu.map((x) => x.id)).toEqual(["m4"]);
  });
});
