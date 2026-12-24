// ============================================================
//  T3, lot 3 · DER ZWILLING PROBT DIE WOCHE — sur la semaine inventée du banc SIMKERN (_woche.js).
//  LA PREUVE DU MÊME CALCUL : chaque jour de la semaine porte exactement les comptes de `probeRechnen` pour ce jour.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../fuhrpark/logic.js";
import { sitzplaetze } from "../../fahrgemeinschaft/logic.js";
import { voll, KARTE, MO, SO, materialWerkzeuge } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { plusTage } from "../../v2/kern/zeit.js";
import { probeRechnen } from "../probe.js";
import { wocheRechnen, wocheTage, wocheSatz, WOCHE_TAGE } from "../woche.js";
import { wocheSicht, tagKurzWort, probeSicht } from "../sicht.js";
import { nachtProbeSetzen, nachtWocheSetzen, nachtWocheAn, NACHT_WOCHE_SCHALTER } from "../schalter.js";
import { ErsatzplaeneBild } from "../ErsatzplaeneZeile.jsx";

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
afterEach(() => { nachtProbeSetzen(null); nachtWocheSetzen(null); });
const HEUTE = plusTage(MO, -2), EIN = { stand: voll(), heute: HEUTE };   // samedi : demain dimanche, la semaine = lundi … samedi

describe("lot 3 · les jours joués", () => {
  it("six jours, d'après-demain à demain + 6", () => {
    expect(WOCHE_TAGE).toBe(6); expect(wocheTage(HEUTE)).toEqual([0, 1, 2, 3, 4, 5].map((i) => plusTage(MO, i))); expect(wocheTage("x")).toEqual([]);
    expect(SO).toBe(plusTage(MO, 6));
  });
  it("le même calcul : chaque jour a les comptes de probeRechnen, et la somme est la somme", () => {
    const w = wocheRechnen(EIN); expect(w.gelesen).toBe(true); expect(w.tage.length).toBe(6);
    const summe = { bereit: 0, hand: 0, teil: 0, ohne: 0, ruhig: 0 };
    for (const t of w.tage) {
      const p = probeRechnen(EIN, { tag: t.tag });
      expect(t.zahl).toEqual(p.zahl); expect(t.von).toBe(p.geprueft.person + p.geprueft.fahrzeug + p.geprueft.haus);
      expect(t.schwer.map((x) => x.key)).toEqual(p.plaene.filter((x) => x.zustand === "ohne" || x.zustand === "teil").map((x) => x.key));
      for (const k of Object.keys(summe)) summe[k] += p.zahl[k];
    }
    expect(w.zahl).toEqual(summe); expect(w.von).toBeGreaterThan(0); expect(w.satz).toBe(wocheSatz(w.zahl, w.von));
  });
  it("sans le jour d'aujourd'hui : pas lu, pas de phrase", () => { const w = wocheRechnen({ stand: voll() }); expect(w.gelesen).toBe(false); expect(w.satz).toBe(""); expect(wocheSicht(w)).toBe(null); });
});

describe("lot 3 · la phrase", () => {
  const z = (o) => ({ bereit: 0, hand: 0, teil: 0, ohne: 0, ruhig: 0, ...o });
  it("singulier, pluriel, ce qui manque, personne", () => {
    expect(wocheSatz(z({ bereit: 1 }), 3)).toBe("In den 6 Tagen danach: 1 Ersatzplan bereit.");
    expect(wocheSatz(z({ bereit: 12, hand: 2, ohne: 1, teil: 1 }), 30)).toBe("In den 6 Tagen danach: 12 Ersatzpläne bereit, 2 Ausfälle von Hand zu regeln. Für 2 Ausfälle gibt es noch keine volle Lösung.");
    expect(wocheSatz(z({ ruhig: 4 }), 4)).toBe("In den 6 Tagen danach öffnet kein einzelner Ausfall eine Schicht.");
    expect(wocheSatz(z({ ohne: 1 }), 2)).toBe("In den 6 Tagen danach öffnet kein einzelner Ausfall eine Schicht. Für 1 Ausfall gibt es noch keine volle Lösung.");
    expect(wocheSatz(z(), 0)).toBe("In den 6 Tagen danach ist niemand eingeplant.");
  });
});

describe("lot 3 · l'écran et la clé", () => {
  it("un jour par ligne ; nommées seulement les pannes sans solution entière", () => {
    expect(tagKurzWort("2026-12-28")).toBe("Mo., 28.12.");
    const w = wocheRechnen(EIN), s = wocheSicht(w, { name: (id) => `N-${id}` });
    expect(s.tage.map((t) => t.tag)).toEqual(wocheTage(HEUTE)); expect(s.tage.some((t) => t.text === "niemand eingeplant")).toBe(true);
    for (const [i, t] of s.tage.entries()) expect(t.schwer.length).toBe(w.tage[i].zahl.ohne + w.tage[i].zahl.teil);
    const kuenstlich = wocheSicht({ gelesen: true, satz: "x", tage: [{ tag: "2026-12-28", gelesen: true, von: 2, zahl: { bereit: 1, hand: 0, teil: 0, ohne: 1, ruhig: 0 }, schwer: [{ key: "person:p9", art: "person", id: "p9", zustand: "ohne", minutenVerlust: 480, option: null, ohneOption: null }] }] }, { name: () => "Alba Testmann" });
    expect(kuenstlich.tage[0]).toMatchObject({ wort: "Mo., 28.12.", ton: "offen", text: "1 bereit · 1 ohne Lösung" });
    expect(kuenstlich.tage[0].schwer[0]).toMatchObject({ wer: "Alba Testmann", wort: "Keine Lösung", weg: "Niemand kann einspringen." });
  });
  it("la ligne : la phrase de la semaine sous celle de demain, les jours dans « Ansehen »", () => {
    const sicht = probeSicht(probeRechnen({ stand: voll(), heute: MO })), woche = wocheSicht(wocheRechnen(EIN));
    const zu = renderToStaticMarkup(<ErsatzplaeneBild sicht={sicht} woche={woche} onAuf={() => {}} />);
    expect(zu).toContain('data-anker="lage.ersatzplaene-woche"'); expect(zu).not.toContain("lage.ersatzplaene-wochentage");
    const auf = renderToStaticMarkup(<ErsatzplaeneBild sicht={sicht} woche={woche} auf onAuf={() => {}} />);
    expect(auf).toContain("Die Tage danach"); expect(auf).toContain("Mo., ");
    expect(renderToStaticMarkup(<ErsatzplaeneBild sicht={sicht} auf onAuf={() => {}} />)).not.toContain("Die Tage danach");
  });
  it("clé de la semaine : éteinte ; ne compte jamais sans la clé du jour", () => {
    expect(NACHT_WOCHE_SCHALTER).toBe("zwilling:nacht_woche_1224"); expect(nachtWocheAn()).toBe(false);
    nachtWocheSetzen(true); expect(nachtWocheAn()).toBe(false);
    nachtProbeSetzen(true); expect(nachtWocheAn()).toBe(true);
  });
});
