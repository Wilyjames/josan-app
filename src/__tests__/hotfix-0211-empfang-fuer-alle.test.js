// ============================================================
//  HOTFIX 02.11.2026 · JEDER ÖFFNET SEINE APP AUF DEM EMPFANG.
//
//  Auftrag des Inhabers, 02.11.2026 : « les mitarbeiter de la disposition et
//  du baustelle doivent ouvrir l'app sur l'accueil ». Zwei Häuser, ein Satz —
//  und bis heute hing jede Hälfte an ihrer eigenen Bank, keine am Auftrag:
//
//   · DISPOSITION (die Profile der Matrix) → die LAGE. `startAnsicht` bringt
//     sie dorthin (roles.js, SMART v2 Los B) ; der Bildschirm des Inhabers vom
//     02.11. 09:49 zeigt sie: « Guten Morgen, le propriétaire ».
//   · BAUSTELLE (der Mitarbeiter — auch der Sakra, dessen Sitzung drole
//     « mitarbeiter » trägt, roles.js Klausel 226) → der Reiter « heute »,
//     sein Empfang, auf dem LageMitarbeiter steht: « Schön, dass du da bist ».
//
//  Diese Bank hält BEIDE Hälften an EINEM Ort fest. Wer morgen einen der
//  beiden Startpunkte verschiebt, bricht hier, mit dem Auftrag im Klartext.
//  Sie misst nur Ziele, kein Recht und keinen Speicher.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { ALLE_PROFILE, startAnsicht, LAGE_ANSICHT } from "../lib/roles.js";
import { MA_START_REITER, MA_START_ADRESSE } from "../lib/maStartPlan.js";
import { MA_START_REITER as SCHALE_START, MA_REITER } from "../ma/maSchale.js";
import { MA_START_TAB, MA_ADRESS_TABS } from "../lib/navigation/adresse.js";
import { maStartVorladen, _maStartVergessen } from "../lib/maStartVorladen.js";

const APP = fs.readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

/** Das kleinste Fenster, das der Kaltstart braucht (keine DOM-Bibliothek). */
function scheinFenster(pfad) {
  const doc = { body: {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null };
  const win = {
    document: doc,
    location: { pathname: pfad, search: "", hash: "" },
    history: { state: null, replaceState(_s, _t, url) { win.location.pathname = url; } },
    addEventListener: () => {}, removeEventListener: () => {},
    MutationObserver: class { observe() {} disconnect() {} },
  };
  return win;
}

afterEach(async () => {
  (await import("../lib/maStartPlan.js"))._maStartPlanVergessen();
  _maStartVergessen();
  delete globalThis.window;
});

describe("HOTFIX 02.11. · der Empfang für alle", () => {
  it("① Disposition : jedes Profil der Matrix landet auf der Lage", () => {
    expect(ALLE_PROFILE.length).toBeGreaterThan(0);
    for (const p of ALLE_PROFILE) {
      expect(startAnsicht(p), `${p} landet nicht auf dem Empfang`).toBe(LAGE_ANSICHT);
    }
  });

  it("② Baustelle : der Startreiter — eine Quelle, drei Träger (03.11. Inhaber : wieder « plan »)", () => {
    expect(MA_START_REITER).toBe("plan");
    expect(SCHALE_START).toBe(MA_START_REITER);
    expect(MA_START_TAB).toBe(MA_START_REITER);
    expect(MA_START_ADRESSE).toBe("/ma/plan");
    expect(MA_ADRESS_TABS).toContain(MA_START_REITER);
    expect(MA_REITER.map((x) => x[0])).toContain(MA_START_REITER);   // der Plan steht in der Leiste (der Empfang « heute » bleibt vorn)
  });

  it("③ Kaltstart des Mitarbeiters : « / » wird zu /ma/heute, vor dem ersten Rendu", () => {
    globalThis.window = scheinFenster("/");
    maStartVorladen("mitarbeiter", async () => ({}));
    expect(window.location.pathname).toBe(MA_START_ADRESSE);
  });

  it("④ der Reiter « heute » IST der Empfang : LageMitarbeiter steht dort", () => {
    expect(APP).toContain('data-anker="lage-ma.tor"');
    // 08.11 MA-DESIGN (jeton A) : l'accueil passe par la porte MaHeuteTor (Heute sur la palette) ;
    // LageMitarbeiter reste l'élément de repli (localStorage ma.heute=alt), et la porte garde l'ancre lage-ma.tor.
    expect(APP).toContain('tab==="heute"&&!maDokId&&<MaHeuteTor');
    expect(APP).toContain('lageEl={<div data-anker="lage-ma.tor"><LageMitarbeiter');
    expect(APP).toContain("useState(MA_START_TAB)");
  });
});
