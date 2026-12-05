// Audit 05.12 (M11, décision M3, D3) — « pas de ModulKopf » sous la carte de prod.
// La carte de prod (afd5b1e51c, md5 ef46ff04285f) porte ensemble ui:zentrale_kopf, ui:zentrale_kopf_kompakt,
// ui:entete_alle_1123 et ui:entete_modell_1123 = "an" (seules ces quatre clés jouent ici ; recopiées telles quelles).
// ZentraleKopf dessinait pourtant un ModulKopf (« Ressort · Controlling ») dans Rentabilität, et de même dans Fuhrpark,
// Personal, Dokumentation et Lohn — les cinq appels relus DANS LE SOURCE ci-dessous (on lit la ligne d'appel, aucune donnée).
// ① sous la carte de prod : rien, pour chacun des cinq appels (rouge sur afd5b1e51c, vert avec la garde) ;
// ② contre-épreuve : entête modèle AUS, zentrale_kopf an → le kopf d'aujourd'hui, inchangé ; ③ tout AUS → rien, comme avant.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const PROD = { "ui:zentrale_kopf": "an", "ui:zentrale_kopf_kompakt": "an", "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an" };
const AUFRUFE = [
  ["Rentabilität / Controlling", "modules/statistik/components/StatistikBereich.jsx"],
  ["Fuhrpark", "modules/fuhrpark/suche/FuhrparkSuche.jsx"],
  ["Personal", "modules/verwaltung/components/VerwaltungBereich.jsx"],
  ["Dokumentation", "modules/dokumentation/components/DokumentationBereich.jsx"],
  ["Lohn & Gehalt", "modules/lohn/components/LohnBereich.jsx"],
].map(([wo, datei]) => {
  const m = fs.readFileSync(path.join(SRC, datei), "utf8").match(/<ZentraleKopf anker="([^"]+)" titel="([^"]+)" \/>/);
  return { wo, datei, anker: m && m[1], titel: m && m[2] };
});

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  return (await import("../ZentraleKopf.jsx")).default;
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("D3 · ZentraleKopf sous l'entête modèle", () => {
  it("les cinq appels sont bien là (sinon ce banc ne prouverait rien)", () => {
    for (const a of AUFRUFE) expect(a.anker, a.datei).toBeTruthy();
  });
  for (const a of AUFRUFE) it(`① carte de prod : aucun ModulKopf — ${a.wo}`, async () => {
    const Z = await lade(PROD);
    expect(r(h(Z, { anker: a.anker, titel: a.titel }))).toBe("");
  });
  it("② entête modèle AUS, zentrale_kopf an : le kopf d'aujourd'hui, inchangé", async () => {
    const Z = await lade({ "ui:zentrale_kopf": "an" });
    const html = r(h(Z, { anker: "controlling-zentrale", titel: "Controlling" }));
    expect(html).toContain("mod-kopf");
    expect(html).toContain("Controlling");
  });
  it("③ tout AUS : rien, comme avant", async () => {
    const Z = await lade({});
    expect(r(h(Z, { anker: "controlling-zentrale", titel: "Controlling" }))).toBe("");
  });
});
