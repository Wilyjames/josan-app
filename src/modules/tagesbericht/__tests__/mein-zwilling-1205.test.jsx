// ============================================================
//  « MEIN DIGITALER ZWILLING » (clé zwilling:mein_zwilling_1205) — le client.
//   ① clé AUS (absente, « aus », autre valeur, carte illisible, module éteint) : tagesberichtMenue et tagesberichtNav rendent
//      LE MÊME tableau qu'hier ; la repeinte (tagesberichtSchalterStand) garde sa valeur d'hier ;
//   ② clé AN : la vue `mein_zwilling` pour tout profil Büro (Leitung comprise), une fois ; l'entrée « Mein digitaler
//      Zwilling » dans le groupe TAGESBERICHT, après « Mein Tagesbericht » ; un Mitarbeiter (pas un profil Büro) : rien ;
//   ③ l'écran : les 4 cartes, avec ce que le SERVEUR a rendu, rien d'autre (le client ne filtre pas) ;
//   ④ sans fonction : UN état vide propre, aucune carte ; lecture en échec : « nicht gelesen », jamais une liste vide ;
//   (les gestes, cliqués pour de vrai : banc Chromium src/__tests__/m10-mein-zwilling-1205/mein-zwilling-browser.test.js)
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { tagesberichtMenue, tagesberichtNav, tagesberichtSchalterStand, meinZwillingAn, MEIN_ZWILLING_ANSICHT,
  TAGESBERICHT_ANSICHT, TEAM_ANSICHT, STAND_ANSICHT } from "../schalter.js";
import MeinZwilling, { MZ_LEER, MZ_NICHT_GELESEN } from "../components/MeinZwilling.jsx";

afterEach(() => { schalterLeserSetzen(null); });
const Z = "zwilling:mein_zwilling_1205";
const M = { "tagesbericht:modul": "an" };
const karte = (k) => schalterLeserSetzen(k === null ? null : () => k);
const MENU = ["start", "plan"];
const NAV = [["START", [["start", "Start", "i"]]], ["KONTO", [["konto", "Mein Konto", "i"]]]];

export const DATEN = {
  heute: "2026-12-09",
  funktionen: [{ funktion_id: "fp", name: "Fuhrpark", als: "haupt" }, { funktion_id: "vw", name: "Verwaltung", als: "vertretung" }],
  schritte: [{ kette_id: "funktion_folge:fuhrpark_check:a1", aufgabe_id: "kette:funktion_folge:fuhrpark_check:a1:folge_1", ablauf_id: "fuhrpark_check",
    name: "Fuhrpark-Check", nr: 1, anzahl: 3, titel: "Fahrzeug prüfen", funktion_id: "fp", funktion: "Fuhrpark", frist: "2026-12-11",
    naechster: { nr: 2, funktion_id: "vw", name: "Verwaltung" } }],
  schritte_gelesen: true,
  auftraege: [{ id: "tba-aaaaaaaa-0001", titel: "Reifen bestellen", funktion: "Fuhrpark", als: "haupt", frist: "2026-12-11T10:00:00Z", empfang: null },
    { id: "tba-bbbbbbbb-0001", titel: "Akte nachreichen", funktion: "Verwaltung", als: "vertretung", frist: "2026-12-12T10:00:00Z", empfang: { art: "uebernommen", von_mir: true } }],
  signale: [{ typ: "fahrzeug_bedarf", funktion_id: "fp", funktion: "Fuhrpark" }],
  vertretung: { ich_vertrete: [{ funktion_id: "vw", funktion: "Verwaltung", datum: "2026-12-09", rang: 1, titular: "Vera Verwaltung" }],
    mich_vertreten: [{ funktion_id: "fp", funktion: "Fuhrpark", rang: 1, name: "Quentin Qualität", heute: false }] },
};
const LEER = { heute: "2026-12-09", funktionen: [], schritte: [], schritte_gelesen: true, auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } };

describe("① clé AUS : le menu, la navigation et la repeinte d'hier", () => {
  for (const [n, k] of [["sans carte", null], ["module seul", M], ["clé aus", { ...M, [Z]: "aus" }], ["clé « ein »", { ...M, [Z]: "ein" }],
    ["clé an sans module", { [Z]: "an" }]]) {
    it(n, () => {
      karte(k === null ? null : { ...(k || {}) });
      expect(meinZwillingAn()).toBe(false);
      const m = tagesberichtMenue(MENU, "fuhrpark", { istHauptprofil: true });
      karte(k === null ? null : { ...(k || {}), [Z]: undefined });
      const hier = tagesberichtMenue(MENU, "fuhrpark", { istHauptprofil: true });
      expect(m).toEqual(hier);
      karte(k);
      const allow = [...(Array.isArray(m) ? m : []), MEIN_ZWILLING_ANSICHT];
      expect(J(tagesberichtNav(NAV, allow, "doc"))).not.toContain("Mein digitaler Zwilling");
      const stand = tagesberichtSchalterStand();
      expect(stand === 0 || stand < 32).toBe(true);
    });
  }
  it("module seul : le tableau REÇU, le même objet (rien à ajouter)", () => {
    karte({ ...M, [Z]: "aus" });
    expect(tagesberichtMenue(MENU, "fuhrpark", { istHauptprofil: false })).toBe(MENU);
  });
});
const J = (x) => JSON.stringify(x);

describe("② clé AN : l'entrée pour tout profil Büro", () => {
  it("la vue une fois, pour chaque profil Büro (Leitung comprise) ; rien pour un Mitarbeiter", () => {
    karte({ ...M, [Z]: "an" });
    expect(meinZwillingAn()).toBe(true);
    for (const d of ["fuhrpark", "verwaltung", "material", "chefin", "master", "statistiker"]) {
      const m = tagesberichtMenue(MENU, d, { istHauptprofil: true, istLeitung: d === "chefin" || d === "master" });
      expect(m.filter((v) => v === MEIN_ZWILLING_ANSICHT), d).toHaveLength(1);
      expect(tagesberichtMenue(m, d, { istHauptprofil: true })).toBe(m);   // rejeu : rien de plus
    }
    expect(tagesberichtMenue(MENU, "mitarbeiter", { istHauptprofil: true })).toBe(MENU);
  });
  it("l'entrée « Mein digitaler Zwilling », après « Mein Tagesbericht », avant l'équipe ; le compteur de repeinte prend le bit 32", () => {
    karte({ ...M, [Z]: "an", "tagesbericht:erinnerung": "an" });
    const nav = tagesberichtNav(NAV, [TAGESBERICHT_ANSICHT, MEIN_ZWILLING_ANSICHT, TEAM_ANSICHT, STAND_ANSICHT], "doc");
    const g = nav.find((x) => x[0] === "TAGESBERICHT")[1];
    expect(g.map((e) => e[0])).toEqual([TAGESBERICHT_ANSICHT, MEIN_ZWILLING_ANSICHT, TEAM_ANSICHT, STAND_ANSICHT]);
    expect(g[1][1]).toBe("Mein digitaler Zwilling");
    const an = tagesberichtSchalterStand();
    karte({ ...M, "tagesbericht:erinnerung": "an" });
    expect(an - tagesberichtSchalterStand()).toBe(32);
  });
});

describe("③ ④ l'écran", () => {
  it("③ les 4 cartes, ce que le serveur a rendu et rien d'autre", () => {
    const html = renderToStaticMarkup(<MeinZwilling start={DATEN} heute="2026-12-09" />);
    for (const t of ["Mein digitaler Zwilling", "Meine Schritte", "Meine Aufträge", "Meine Signale", "Meine Vertretung",
      "Fahrzeug prüfen", "Fuhrpark-Check · Schritt 1 von 3", "Reifen bestellen", "Akte nachreichen", "Von dir übernommen",
      "Ich vertrete", "für Vera Verwaltung", "Mich vertreten", "Quentin Qualität", "Rang 1"]) expect(html, t).toContain(t);
    expect(html).toContain('data-funktion="vw"');
    expect((html.match(/data-geste="uebernehmen"/g) || []).length).toBe(1);
    expect((html.match(/data-geste="weitergeben"/g) || []).length).toBe(1);
    expect(html).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
  });
  it("④ sans fonction : l'état vide propre, aucune carte", () => {
    const html = renderToStaticMarkup(<MeinZwilling start={LEER} />);
    expect(html).toContain(MZ_LEER);
    expect(html).not.toContain("Meine Schritte");
    expect(html).toContain('data-leer="ja"');
  });
  it("④ lecture en échec : « nicht gelesen », jamais une liste vide", () => {
    const html = renderToStaticMarkup(<MeinZwilling start={{ fehler: "Keine Berechtigung", code: "42501" }} />);
    expect(html).toContain(MZ_NICHT_GELESEN);
    expect(html).not.toContain(MZ_LEER);
    expect(renderToStaticMarkup(<MeinZwilling start={{ ...DATEN, schritte: [], schritte_gelesen: false }} />)).toContain("Abläufe nicht gelesen.");
  });
});
