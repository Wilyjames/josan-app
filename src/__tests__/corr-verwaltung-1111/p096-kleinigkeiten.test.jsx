// ============================================================
//  CORRECTIFS VERWALTUNG (11.11.2026) — parcours 096, les mineurs de la carte
//  d'un document (rendu, données INVENTÉES) :
//   P096-05 · « 1 Tage überfällig », « 1 Tage » → « 1 Tag … » ;
//   P096-06 · une Notiz sans espace revient à la ligne ;
//   P096-10 · les boutons de contrôle ne se collent plus (« geprüft? unklar »).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { MaDokumente } from "../../modules/verwaltung/components/VerwaltungBereich.jsx";

const tag = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const TYP = { id: "t-s", name: "Probeschein", kategorie: "pruefung", pflicht: false, warnungTage: [30, 7] };
const MA = { id: "m1", name: "Bank Person Eins" };
const dok = (ablauf, extra = {}) => ({ id: "d1", mitarbeiterId: "m1", typId: "t-s", createdAt: new Date().toISOString(), ausgestelltAm: "2025-01-10", ablaufAm: ablauf, ...extra });
const karte = (d) => renderToStaticMarkup(createElement(MaDokumente,
  { vw: { dokumentTypen: [TYP], maDokumente: [d], maFunktionen: {} }, maId: "m1", mitarbeiter: [MA], toast: null, akteur: "V", rolle: "verwaltung" }));

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "V", rolle: "verwaltung", drole: "verwaltung" }); });
afterEach(() => setVerlaufAkteur(null));

describe("P096-05 · ein Tag ist « 1 Tag »", () => {
  it("gestern abgelaufen : « 1 Tag überfällig »", () => {
    const m = karte(dok(tag(-1)));
    expect(m).toContain("1 Tag überfällig");
    expect(m).not.toContain("1 Tage");
  });
  it("läuft morgen ab : « 1 Tag »", () => {
    const m = karte(dok(tag(1)));
    expect(m).toMatch(/· 1 Tag</);
    expect(m).not.toContain("1 Tage");
  });
  it("témoin : zwei Tage bleiben « 2 Tage … »", () => {
    expect(karte(dok(tag(-2)))).toContain("2 Tage überfällig");
    expect(karte(dok(tag(2)))).toMatch(/· 2 Tage</);
  });
});

describe("P096-06 · P096-10 · die Karte bleibt lesbar", () => {
  it("eine Notiz ohne Leerzeichen bricht um", () => {
    const m = karte(dok(tag(200), { notiz: "https://beispiel.invalid/" + "x".repeat(300) }));
    expect(m).toMatch(/<div class="kf-item-g" style="overflow-wrap:anywhere">📝 https:\/\/beispiel\.invalid\//);
  });
  it("die Kontroll-Knöpfe haben einen Abstand", () => {
    const m = karte(dok(tag(200)));
    expect(m).toContain("unklar");
    expect(m).toMatch(/<span class="no-print" style="display:inline-flex;flex-wrap:wrap;gap:10px">/);
  });
});
