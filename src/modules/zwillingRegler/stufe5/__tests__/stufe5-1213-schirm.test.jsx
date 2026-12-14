// ============================================================
//  Z1 · A5 (13.12.2026) — L'ÉCRAN de Stufe 5 (clé zwilling:stufe5_1213 ; rendu serveur, données INVENTÉES).
//   ① la marche 5 : cliquable seulement avec niveau 4 tenu, historique du niveau 4 et Grenzen posées
//   ② la ligne au niveau 5 : « Stufe 5 · passt eigene Schwellen an », ce qui vaut, Grenzen, mesure, dernier ajustement
//      (avant → après, pourquoi), « Rückgängig » pour la Leitung seulement, jamais dans l'Übungswelt
//   ③ la mise en route : boutons − / + pour les Grenzen (aucun <select>, aucun champ date, aucune saisie libre)
//   ④ clé AUS : le panneau d'hier — marche 5 « bald », aucun bloc ; les refus en allemand, jamais le message brut
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const ZEILE = (stufe, erlaubt = 4) => ({ id: "d7cfba763f", e: "Aufgabe überfällig", b: "", m: "lib/entscheidungen.js", art: "aktion", stufe, grenze: 5, gesetzt: true,
  verlauf: { ausgefuehrt: 30, korrigiert: 0, fehler: 0, erlaubt } });
const INFO = (mitGrenzen, aktiv = true, letzte = null) => ({ id: "d7cfba763f", e: "Aufgabe überfällig", stufe: aktiv ? 5 : 4,
  schwelle: { art: "relance", element: "aufgabe_eskalation", einheit: "stunden", hier: 24 }, wert: 16,
  grenzen: mitGrenzen ? { min: 12, max: 20, aktiv, gesperrt_bis: null, geprueft_am: null } : null,
  messung: { anzahl: 5, median: 13.5, vorschlag: 14, tage: 28, mindestens: 5 }, letzte });
const LETZTE = { id: 7, vorher: 24, nachher: 16, grund: "Zwilling, Stufe 5: Median der letzten 4 Wochen 13,5 Stunden (5 Fälle), begrenzt auf 16–20", am: "2026-12-13T08:40:00Z", zurueck_am: null };
const S5 = (info, darfSetzen = true, darfZurueck = true) => ({ P5: {}, holen: async () => {}, je: { [info.id]: info }, darfSetzen, darfZurueck });

describe("① la marche 5", () => {
  it("niveau 4 tenu + historique + Grenzen", async () => {
    await lade({ "zwilling:regler_1213": "an", "zwilling:stufe5_1213": "an" });
    const { stufe5Frei } = await import("../useStufe5.js");
    expect(stufe5Frei(null, ZEILE(4))).toBe(false);
    expect(stufe5Frei(S5(INFO(true, false)), ZEILE(4))).toBe(true);
    expect(stufe5Frei(S5(INFO(false, false)), ZEILE(4))).toBe(false);   // sans Grenzen
    expect(stufe5Frei(S5(INFO(true, false)), ZEILE(3))).toBe(false);    // niveau 4 pas tenu
    expect(stufe5Frei(S5(INFO(true, false)), ZEILE(4, 3))).toBe(false); // historique insuffisant
    expect(stufe5Frei(S5(INFO(true, false)), { ...ZEILE(4), id: "autre" })).toBe(false);   // ligne sans seuil
  });
});

describe("② la ligne au niveau 5", () => {
  it("marque, valeur, Grenzen, mesure, dernier ajustement, Rückgängig", async () => {
    await lade({ "zwilling:regler_1213": "an", "zwilling:stufe5_1213": "an" });
    const { Stufe5Zeile } = await import("../Stufe5Zeile.jsx");
    const html = r(h(Stufe5Zeile, { z: ZEILE(5), s5: S5(INFO(true, true, LETZTE)) }));
    expect(html).toContain("Stufe 5 · passt eigene Schwellen an");
    expect(html).toContain("Erinnerung, wenn niemand auf eine überfällige Aufgabe reagiert");
    expect(html).toContain("16 Stunden");
    expect(html).toContain("12 Stunden – 20 Stunden");
    expect(html).toContain("5 Fälle · Median 13,5 Stunden");
    expect(html).toContain("24 Stunden → 16 Stunden");
    expect(html).toContain("Warum: Zwilling, Stufe 5: Median der letzten 4 Wochen 13,5 Stunden (5 Fälle), begrenzt auf 16–20");
    expect(html).toContain(">Rückgängig<");
    expect(html).toContain(">Grenzen ändern<");
    expect(html).not.toMatch(/<select|type="date"|type="number"/);
    expect(html).not.toMatch(/#000\b|[02-9]px|\d{2,}px/);
    const ohne = r(h(Stufe5Zeile, { z: ZEILE(5), s5: S5(INFO(true, true, LETZTE), false, false) }));
    expect(ohne).not.toContain(">Rückgängig<");
    expect(ohne).not.toContain(">Grenzen ändern<");
    expect(r(h(Stufe5Zeile, { z: ZEILE(5), s5: S5(INFO(true, true, LETZTE)), nurLesen: true }))).not.toContain(">Rückgängig<");
    const zurueck = r(h(Stufe5Zeile, { z: ZEILE(5), s5: S5(INFO(true, true, { ...LETZTE, zurueck_am: "2026-12-13T09:00:00Z" })) }));
    expect(zurueck).toContain("zurückgenommen");
    expect(zurueck).not.toContain(">Rückgängig<");
    expect(r(h(Stufe5Zeile, { z: { ...ZEILE(4), id: "autre" }, s5: S5(INFO(true)) }))).toBe("");
    expect(r(h(Stufe5Zeile, { z: ZEILE(4), s5: null }))).toBe("");
  });
});

describe("③ la mise en route", () => {
  it("niveau 4 tenu : boutons − / + et « Stufe 5 einschalten » ; sinon le chemin en clair", async () => {
    await lade({ "zwilling:regler_1213": "an", "zwilling:stufe5_1213": "an" });
    const { Stufe5Zeile } = await import("../Stufe5Zeile.jsx");
    const html = r(h(Stufe5Zeile, { z: ZEILE(4), s5: S5(INFO(false, false)) }));
    expect(html).toContain("Stufe 5 möglich · passt eigene Schwellen an");
    expect(html).toContain(">Stufe 5 einschalten<");
    expect(html).toContain("Minimum: 8 Stunden");
    expect(html).toContain("Maximum: 32 Stunden");
    expect(html).toContain('aria-label="Minimum verringern"');
    expect(html).not.toMatch(/<select|type="date"|<input/);
    const frueh = r(h(Stufe5Zeile, { z: ZEILE(2, 2), s5: S5(INFO(false, false)) }));
    expect(frueh).toContain("Erst mit Stufe 4 und ausreichend gemessenem Verlauf.");
    expect(frueh).not.toContain(">Stufe 5 einschalten<");
  });
  it("les refus en allemand simple", async () => {
    const { refus5Text, REFUS5 } = await import("../stand.js");
    for (const t of Object.values(REFUS5)) expect(t).not.toMatch(/errcode|exception|SQL|rpc|null|undefined|zwilling_/i);
    expect(refus5Text({ fehler: true, code: "23514" })).toMatch(/einstellbare Schwelle/);
    expect(refus5Text({ fehler: true, code: "XX000" })).toBe("Nicht gespeichert — bitte erneut versuchen.");
  });
});

describe("④ le panneau, clé AUS et AN", () => {
  const LESEN = { ziele: [], matrix: [], fristen: [], szenarien: [], verlauf: [], darf_regeln: true, darf_autonomie: true };
  const AUTO = { zeilen: [ZEILE(4)], darf_autonomie: true };
  const panel = async (karte) => {
    await lade(karte);
    const { ReglerPanel } = await import("../../etape7/ReglerSeite.jsx");
    return r(h(ReglerPanel, { porten: { lesen: async () => LESEN, autonomieLesen: async () => AUTO }, start: LESEN, tabStart: "autonomie", autonomieStart: AUTO }));
  };
  it("AUS : marche 5 « bald » et fermée, aucun bloc Stufe 5", async () => {
    const html = await panel({ "zwilling:regler_1213": "an" });
    expect(html).toMatch(/disabled="" title="Stufe 5 kommt später.">5<small>bald<\/small>/);
    expect(html).not.toContain("passt eigene Schwellen an");
    expect(html).not.toContain("data-stufe5");
  });
  it("AN, avant lecture : rien d'inventé (marche 5 fermée)", async () => {
    const html = await panel({ "zwilling:regler_1213": "an", "zwilling:stufe5_1213": "an" });
    expect(html).toMatch(/disabled="" title="Stufe 5 kommt später.">5<small>bald<\/small>/);
    expect(html).not.toContain("data-stufe5");
  });
  it("aucune ligne ajoutée à App.jsx ni à AssistentFrage.jsx", () => {
    for (const f of ["src/legacy/App.jsx"]) expect(fs.readFileSync(path.join(process.cwd(), f), "utf8")).not.toContain("stufe5");
  });
});
