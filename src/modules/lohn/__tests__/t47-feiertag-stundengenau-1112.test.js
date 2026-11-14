// ============================================================
//  12.11.2026 · T47 — FZ heure par heure, coupé à minuit (M1.ba-11). Interrupteur app_config
//  read_from["lohn:feiertag_stundengenau"] ("an") ; AUS = la règle ⑤ d'aujourd'hui, à l'identique.
//  RÈGLE DU PROPRIÉTAIRE, correction du 12.11 12:21Z (elle remplace « pause non retirée » de 10:44Z) :
//   1) la pause se retire selon les RÉGLAGES de l'app (lib/lohn.js:697-704 : sur la part après minuit) ;
//   2) chantier : moins de 8 h de travail = payé 8 h — plancher EXISTANT (lohn/logic.js:1777 mindestJeTag), réutilisé ;
//   3) le Lohnmanager décide des exceptions — EXISTANT (lohnSonderfall l.1766 ; LOHN_MANAGER_IST_VOR_BODEN l.2031).
//  Le banc passe par le vrai chemin app_config (schalterAn remplacé par une carte que le banc règle).
//  Point 1 : rouge sans le patch src/lib/lnOptimierung.js:187, vert avec. Points 2 et 3 : témoins de l'existant.
//  Monde inventé : aucun nom réel, Grundlohn 15 €.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
const KARTE = vi.hoisted(() => ({ werte: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.werte[k] === "an" })); vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.werte[k] === "an" }));   // T40 B : la règle lit le lecteur pur
import { normSd, zuschlaegeFuer, netMinutes } from "../../../lib/lohn.js";
import { mindestJeTag, lohnSonderfallKey } from "../logic.js";

const sd = () => normSd({ mitarbeiter: [], loehne: {} });
const fz = (iso, von, bis) => {
  const d = new Date(iso + "T00:00:00");
  const z = zuschlaegeFuer(sd(), { von, bis, net: netMinutes(von, bis, d) }, d, 15);
  return Math.round(z.list.filter((x) => /Feiertag/.test(String(x.name))).reduce((s, x) => s + x.h, 0) * 100) / 100;
};
const an = () => { KARTE.werte["lohn:feiertag_stundengenau"] = "an"; };
afterEach(() => { KARTE.werte = {}; });

describe("T47 · point 1 — AN : heures du jour férié, coupées à minuit, pause selon l'app", () => {
  it("24.12 20:00 → 25.12 04:00 (pause 30 min, posée après minuit) : 3,5 h FZ", () => { an(); expect(fz("2026-12-24", "20:00", "04:00")).toBe(3.5); });
  it("Schicht de jour fériée 25.12 08:00 → 16:30 (pause 30 min) : 8 h FZ", () => { an(); expect(fz("2026-12-25", "08:00", "16:30")).toBe(8); });
  it("25.12 20:00 → 26.12 04:00 (deux jours fériés) : 7,5 h FZ", () => { an(); expect(fz("2026-12-25", "20:00", "04:00")).toBe(7.5); });
  it("31.12 22:00 → 01.01 06:00 (01.01 férié) : 5,5 h FZ", () => { an(); expect(fz("2026-12-31", "22:00", "06:00")).toBe(5.5); });
  it("26.12 20:00 → 27.12 04:00 (fin non fériée) : 4 h FZ (avant minuit, pas de pause)", () => { an(); expect(fz("2026-12-26", "20:00", "04:00")).toBe(4); });
  it("jour normal (16.12 20:00 → 17.12 04:00) : 0 h", () => { an(); expect(fz("2026-12-16", "20:00", "04:00")).toBe(0); });
});

describe("T47 · AUS (défaut) = la règle ⑤ d'aujourd'hui", () => {
  it("24.12 → 25.12 : 0 h ; jour férié 08:00–16:30 : 8 h ; 26.12 → 27.12 : la Schicht entière nette (7,5 h)", () => {
    expect(fz("2026-12-24", "20:00", "04:00")).toBe(0);
    expect(fz("2026-12-25", "08:00", "16:30")).toBe(8);
    expect(fz("2026-12-26", "20:00", "04:00")).toBe(7.5);
  });
  it("autre valeur que « an » : AUS", () => { KARTE.werte["lohn:feiertag_stundengenau"] = "ein"; expect(fz("2026-12-24", "20:00", "04:00")).toBe(0); });
  it("avant le Stichtag ⑤ (02.10 20:00 → 03.10 04:00) : 3,5 h dans les deux positions", () => {
    expect(fz("2026-10-02", "20:00", "04:00")).toBe(3.5);
    an(); expect(fz("2026-10-02", "20:00", "04:00")).toBe(3.5);
  });
});

// Le plancher se juge par JOUR de début de la ligne de paie (date de l'Einsatz) ; la ligne vient de lohnVoll (net).
const zeile = (iso, netMin, extra = {}) => ({ date: iso, funktion: "100 SI", L: { netMin, rate: 15 }, ...extra });
describe("T47 · point 2 — plancher 8 h du chantier (EXISTANT, mindestJeTag), inchangé par AN", () => {
  it("Schicht de nuit fériée, 7,5 h nettes → +0,5 h d'Aufstockung (8 h payées), dans les deux positions", () => {
    for (const pos of [false, true]) {
      if (pos) an();
      const r = mindestJeTag([zeile("2026-12-24", 450)], { name: "Testperson Fiktiv", sd: sd() });
      expect(r.minuten).toBe(30);
    }
  });
  it("Schicht de jour fériée de 8 h : pas d'Aufstockung", () => {
    expect(mindestJeTag([zeile("2026-12-25", 480)], { name: "Testperson Fiktiv", sd: sd() }).minuten).toBe(0);
  });
  it("Büro (999) : pas de plancher", () => {
    expect(mindestJeTag([zeile("2026-12-24", 450, { funktion: "999 Büro" })], { name: "Testperson Fiktiv", sd: sd() }).minuten).toBe(0);
  });
});

describe("T47 · point 3 — exceptions du Lohnmanager (EXISTANT), inchangées par AN", () => {
  it("Sonderfall posé pour ce jour : pas de plancher (le Lohnmanager a décidé)", () => {
    an();
    const sonderfaelle = { [lohnSonderfallKey("Testperson Fiktiv", "2026-12-24")]: { grund: "Ausnahme" } };
    const r = mindestJeTag([zeile("2026-12-24", 450)], { name: "Testperson Fiktiv", sd: sd(), sonderfaelle });
    expect(r.minuten).toBe(0); expect(r.sonder).toBe(1);
  });
  it("Ist décidé par le Lohnmanager (lmEntschieden) : sa valeur est finale, même sous 8 h", () => {
    an();
    expect(mindestJeTag([zeile("2026-12-24", 450, { lmEntschieden: true })], { name: "Testperson Fiktiv", sd: sd() }).minuten).toBe(0);
  });
});
