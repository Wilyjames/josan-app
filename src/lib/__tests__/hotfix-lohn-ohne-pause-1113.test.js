// HOTFIX 13.11 (propriétaire) — « Dans le Lohn, les postes de 12 h « ohne Pause » sont comptés SANS déduction de pause. »
// Le marqueur est la cellule horaire du Kasten (« 06:00-18:00 P0 » / « … ohne Pause »), l'interrupteur
// lohn:ohne_pause_schicht (AUS par défaut). Ce banc prouve : AN + marqueur → 12 h payées ; tout le reste ne bouge pas.
// Rouge sur la prod 5e92b454df (ohnePauseSchichtSetzen n'existe pas), vert sur m4/hotfix-lohn-pause-1113.
import { describe, it, expect, afterEach } from "vitest";
import { emptyBlock, weekEinsaetze } from "../woche.js";
import { weekEinsaetzeGemerkt } from "../weekEinsaetzeCache.js";
import { netMinutes, istEinsatz } from "../lohn.js";
import { ohnePauseSchichtSetzen, ohnePauseMarke, uhrzeitOhnePauseMarke, ohnePauseSchicht, OHNE_PAUSE_SCHICHT_SCHALTER } from "../ohnePauseSchicht.js";
import { PAUSE_AUS_SCHICHTMODELL } from "../lnOptimierung.js";
import { ECHTZEIT_KARTE } from "../echtzeitKarte.js";

afterEach(() => ohnePauseSchichtSetzen(null));

const MO = 0, DI = 1;
const KW47 = (tag, nacht) => {   // semaine 16.11-22.11.26, deux Kästen « KORIDOR » (jour et nuit)
  const b = emptyBlock();
  b.titles[MO] = "KORIDOR"; b.titles[DI] = "KORIDOR";
  b.days[MO] = { ...b.days[MO], uhrzeit: tag, kunde: "Kunde" };
  b.days[DI] = { ...b.days[DI], uhrzeit: nacht, kunde: "Kunde" };
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[MO] = { funktion: "150 SA", gemeldet: "Person A", abgerechnet: "", auto: "" };
  perDay[DI] = { funktion: "150 SA", gemeldet: "Person A", abgerechnet: "", auto: "" };
  b.pers = [{ perDay }];
  return { tag: "16.11-22.11.26", monday: new Date(2026, 10, 16).toISOString(), blocks: [b] };
};
const nets = (w) => weekEinsaetze(w).map((e) => e.net);

describe("hotfix 13.11 · poste ohne Pause", () => {
  it("le chemin ③ reste éteint (aucun autre poste ne bouge) et l'interrupteur est enregistré", () => {
    expect(PAUSE_AUS_SCHICHTMODELL).toBe(false);
    expect(OHNE_PAUSE_SCHICHT_SCHALTER).toBe("lohn:ohne_pause_schicht");
    expect(Object.keys(ECHTZEIT_KARTE)).toContain("lohn:ohne_pause_schicht");
  });

  it("le marqueur : P0, Pause 0, ohne Pause — rien d'autre", () => {
    for (const z of ["06:00-18:00 P0", "18:00-06:00 p0", "06:00-18:00 Pause 0", "06:00-18:00 ohne Pause", "18:00-06:00 (ohne Pause)", "06:00-18:00 OHNE PAUSE"])
      expect(ohnePauseMarke(z), z).toBe(true);
    for (const z of ["06:00-18:00", "21:00-07:45 P45", "06:00-18:00 P30", "", null, undefined, 0, "ohne Pausenraum 06:00-18:00 x"])
      expect(ohnePauseMarke(z), String(z)).toBe(false);
    ohnePauseSchichtSetzen(false); expect(ohnePauseSchicht("06:00-18:00 P0")).toBe(false);
    ohnePauseSchichtSetzen(true); expect(ohnePauseSchicht("06:00-18:00 P0")).toBe(true);
  });

  it("AUS (défaut) : un poste 12 h marqué garde la pause de l'app — comme la prod", () => {
    ohnePauseSchichtSetzen(false);
    expect(nets(KW47("06:00-18:00 P0", "18:00-06:00 ohne Pause"))).toEqual([660, 660]);
    ohnePauseSchichtSetzen(null);   // carte absente (banc, sans window) = AUS
    expect(nets(KW47("06:00-18:00 P0", "18:00-06:00 ohne Pause"))).toEqual([660, 660]);
  });

  it("AN : les 2 Kästen 12 h ohne Pause de KW47 → 12 h payées chacun, aucune déduction", () => {
    ohnePauseSchichtSetzen(true);
    expect(nets(KW47("06:00-18:00 P0", "18:00-06:00 P0"))).toEqual([720, 720]);
    expect(nets(KW47("06:00-18:00 ohne Pause", "18:00-06:00 ohne Pause"))).toEqual([720, 720]);
    const [e] = weekEinsaetze(KW47("06:00-18:00 ohne Pause", "18:00-06:00 ohne Pause"));
    expect([e.von, e.bis]).toEqual(["06:00", "18:00"]);   // von–bis ne bougent pas
  });

  it("AN : un poste NON marqué ne change pas (12 h, 8 h, P45)", () => {
    ohnePauseSchichtSetzen(true);
    expect(nets(KW47("06:00-18:00", "18:00-06:00"))).toEqual([660, 660]);
    const an = nets(KW47("07:00-15:00", "21:00-07:45 P45"));
    ohnePauseSchichtSetzen(false);
    expect(an).toEqual(nets(KW47("07:00-15:00", "21:00-07:45 P45")));
    ohnePauseSchichtSetzen(true);
    expect(netMinutes("06:00", "18:00", "2026-11-16")).toBe(660);
    expect(netMinutes("06:00", "18:00", "2026-11-16", "06:00-18:00 P0")).toBe(720);
  });

  it("AN : un Ist saisi sur le poste marqué ne remet pas la pause ; sur un poste non marqué, inchangé", () => {
    ohnePauseSchichtSetzen(true);
    const [m] = weekEinsaetze(KW47("06:00-18:00 P0", "18:00-06:00 P0"));
    const r = istEinsatz(m, { st: "ok", von: "06:00", bis: "18:00" }, "2026-11-16");
    expect(r.ist).toBe(true); expect(r.e.net).toBe(720);
    const [n] = weekEinsaetze(KW47("06:00-18:00", "18:00-06:00"));
    expect(istEinsatz(n, { st: "ok", von: "06:00", bis: "18:00" }, "2026-11-16").e.net).toBe(660);
    ohnePauseSchichtSetzen(false);
    expect(istEinsatz(m, { st: "ok", von: "06:00", bis: "18:00" }, "2026-11-16").e.net).toBe(660);
  });

  it("le cache de weekEinsaetze suit l'interrupteur (pas de net périmé après la bascule)", () => {
    const w = KW47("06:00-18:00 P0", "18:00-06:00 P0");
    ohnePauseSchichtSetzen(false); expect(weekEinsaetzeGemerkt(w).map((e) => e.net)).toEqual([660, 660]);
    ohnePauseSchichtSetzen(true); expect(weekEinsaetzeGemerkt(w).map((e) => e.net)).toEqual([720, 720]);
    ohnePauseSchichtSetzen(false); expect(weekEinsaetzeGemerkt(w).map((e) => e.net)).toEqual([660, 660]);
  });

  it("l'écran (App.jsx, contrôles de format du Kasten) lit l'heure sans le marqueur ; les autres cellules telles quelles", () => {
    const FORMAT = /^\s*\d{1,2}[:.]\d{2}\s*-\s*\d{1,2}[:.]\d{2}\s*$/;   // la regex de App.jsx (formatOk)
    for (const [z, k] of [["06:00-18:00 P0", "06:00-18:00"], ["18:00-06:00 (ohne Pause)", "18:00-06:00"], ["06:00-18:00 ohne Pause", "06:00-18:00"], ["06:00-18:00 Pause 0", "06:00-18:00"]]) {
      expect(uhrzeitOhnePauseMarke(z)).toBe(k); expect(FORMAT.test(uhrzeitOhnePauseMarke(z)), z).toBe(true);
    }
    for (const z of ["21:00-07:45 P45", "06:00-18:00", "25:99-15:00", "", "abc"]) expect(uhrzeitOhnePauseMarke(z)).toBe(z);
    ohnePauseSchichtSetzen(true); expect(netMinutes("07:00", "15:00", "2026-11-16", "07:00-15:00 P0")).toBe(480);   // pas de borne de durée : le marqueur décide
    expect(uhrzeitOhnePauseMarke(null)).toBe("");
    expect(FORMAT.test(uhrzeitOhnePauseMarke("21:00-07:45 P45"))).toBe(false);   // P45 : l'écran avertit comme avant
  });
});
