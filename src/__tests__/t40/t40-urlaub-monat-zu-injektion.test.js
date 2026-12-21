// ============================================================
//  M9 · 04.12.2026 — T40 : LE VERROU DU CONGÉ PASSE PAR INJECTION.
//  urlaubMonatZu.js (traversé par la règle pure et par l'edge ks-schaetz-waechter)
//  n'importe plus rien de l'app : ni import statique, ni import() littéral.
//  L'app pose le lecteur et l'invalidation au démarrage (main.jsx →
//  urlaubMonatZuApp.js). Sans rien de posé : registre inconnu → false, sans
//  exception (le comportement d'aujourd'hui sous AUS).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { urlaubMonatZu, urlaubMonatZuFestSetzen, urlaubMonatZuAnbinden, _urlaubMonateZuVergessen } from "../../modules/verwaltung/urlaubMonatZu.js";

const ohneKommentar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/.*$/gm, "$1");
const warte = () => new Promise((r) => setTimeout(r, 0));

afterEach(() => { urlaubMonatZuFestSetzen(null); urlaubMonatZuAnbinden({}); _urlaubMonateZuVergessen(); });

describe("t40 · urlaubMonatZu par injection", () => {
  it("la feuille n'importe que la carte pure des interrupteurs : aucun import(), aucun module de l'app", () => {
    const s = ohneKommentar(fs.readFileSync("src/modules/verwaltung/urlaubMonatZu.js", "utf8"));
    expect(s).not.toMatch(/\bimport\s*\(/);
    expect([...s.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1])).toEqual(["../../lib/schalterKarte.js"]);
  });

  it("AN sans rien de posé (edge, banc pur) : false, aucune exception, rien ne s'invalide", async () => {
    urlaubMonatZuFestSetzen(true);
    expect(urlaubMonatZu("2026-11")).toBe(false);
    await warte(); await warte();
    expect(urlaubMonatZu("2026-11")).toBe(false);
  });

  it("AN avec le lecteur et l'invalidation posés : lecture de fond, registre posé, invalidation une fois, mois clos → true", async () => {
    urlaubMonatZuFestSetzen(true);
    let lu = 0, neu = 0;
    urlaubMonatZuAnbinden({ lesen: async () => { lu++; return { "2026-11": { status: "geschlossen" }, "2026-12": { status: "offen" } }; }, nachMerken: () => { neu++; } });
    expect(urlaubMonatZu("2026-11")).toBe(false);   // inconnu au premier appel : l'affichage d'aujourd'hui
    await warte(); await warte(); await warte();
    expect([lu, neu]).toEqual([1, 1]);
    expect(urlaubMonatZu("2026-11")).toBe(true);
    expect(urlaubMonatZu("2026-12")).toBe(false);
  });

  it("une invalidation qui jette ne casse rien (hors React)", async () => {
    urlaubMonatZuFestSetzen(true);
    urlaubMonatZuAnbinden({ lesen: async () => ({ "2026-11": { status: "geschlossen" } }), nachMerken: () => { throw new Error("kein React"); } });
    urlaubMonatZu("2026-11");
    await warte(); await warte(); await warte();
    expect(urlaubMonatZu("2026-11")).toBe(true);
  });

  it("l'app pose le lecteur d'hier au démarrage : main.jsx appelle urlaubMonatZuAppAnbinden, qui lit sperrLesen(ABSCHLUSS_KEY) et invalide « verwaltung »", () => {
    const main = fs.readFileSync("src/main.jsx", "utf8");
    expect(main).toMatch(/import \{ urlaubMonatZuAppAnbinden \} from "\.\/modules\/verwaltung\/urlaubMonatZuApp\.js"; urlaubMonatZuAppAnbinden\(\);/);
    expect(main.indexOf("urlaubMonatZuAppAnbinden();")).toBeLessThan(main.indexOf("eineWurzel(document.getElementById"));
    const app = fs.readFileSync("src/modules/verwaltung/urlaubMonatZuApp.js", "utf8");
    expect(app).toMatch(/sperrLesen\(ABSCHLUSS_KEY, \{\}\)/);
    expect(app).toMatch(/return sicher \? \(wert \|\| \{\}\) : null;/);
    expect(app).toMatch(/invalidateQueries\(\{ queryKey: \["verwaltung"\] \}\)/);
    expect(app).toMatch(/urlaubMonatZuAnbinden\(\{ lesen: urlaubVerrouLesen, nachMerken: urlaubVerwaltungNeuLesen \}\)/);
  });
});
