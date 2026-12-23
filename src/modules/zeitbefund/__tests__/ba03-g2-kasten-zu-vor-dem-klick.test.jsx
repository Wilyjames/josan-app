// M1.ba-03b · étape 3, geste 2 (banc local, 12.11) — mois d'octobre CLOS, profil lohn : « Alle anwesend »,
// « Planzeiten übernehmen », « Kasten durchgeführt » restaient cliquables ; la porte refusait APRÈS le clic
// (« dieses Profil darf eine abgeschlossene Schicht nicht ändern · Grund ist Pflicht ») — rien n'était écrit,
// mais le refus réclamait un motif que ce profil ne peut pas donner. Le refus se dit AVANT le clic.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as SK from "../spaeteKorrektur.js";

describe("geste 2 · mois clos : les gestes de Kasten disent leur refus avant le clic", () => {
  it("spaetGesperrt : lohn + mois clos → le refus nommé ; Einsatzleitung → rien ; mois ouvert → rien", () => {
    expect(typeof SK.spaetGesperrt).toBe("function");
    expect(SK.spaetGesperrt({ monatZu: true, rolle: "lohn" })).toMatch(/abgeschlossene Schicht nicht ändern/);
    expect(SK.spaetGesperrt({ monatZu: true, rolle: "lohn" })).not.toMatch(/Grund ist Pflicht/);
    expect(SK.spaetGesperrt({ monatZu: true, rolle: "einsatzleiter" })).toBe("");
    expect(SK.spaetGesperrt({ monatZu: false, rolle: "lohn" })).toBe("");
    expect(SK.spaetGesperrt({ monatZu: null, rolle: "lohn" })).toBe("");
  });
  it("Zeiterfassung : les trois boutons de Kasten sont grisés par ce refus", () => {
    const src = readFileSync(new URL("../components/Zeiterfassung.jsx", import.meta.url), "utf8");
    for (const anker of ["ze-alle-anwesend", "ze-nach-plan", "ze-kasten-durchgefuehrt"]) {
      const i = src.indexOf(`data-anker="${anker}"`);
      expect(i).toBeGreaterThan(0);
      expect(src.slice(i, i + 260)).toMatch(/disabled=\{!darf \|\| !k\.kasten \|\| laeuft \|\| !!kastenZu\(k\)[ |}]/);   // A2 1223 : « || kommtNoch(k) » suit
    }
  });
  it("les lignes aussi : Präsenz, Ist, Freigeben, Durchführung et Korrektur lisent le même refus", () => {
    const src = readFileSync(new URL("../components/Zeiterfassung.jsx", import.meta.url), "utf8");
    expect(src).toContain("istSperre={istSperreVon(z)} spaetSperre={kastenZu(z)}");
    expect(src).toContain('ohneSchicht ? tt("Diese Zeile hat keine Schicht — hier gibt es keine Zelle zu füllen.") : (spaetSperre ? tt(spaetSperre) : "");');
    expect(src).toContain("(istSperre || (spaetSperre ? tt(spaetSperre) : \"\"))");
    expect(src).toContain("disabled={!darf || laeuft || !!spaetSperre} title={!darf ? refus : spaetSperre ? tt(spaetSperre) : \"\"}");
  });
});
