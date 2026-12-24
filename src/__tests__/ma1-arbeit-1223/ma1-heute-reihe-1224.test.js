// MA-1 · 24.12.2026 — Heute garde l'ordre du 22.12. : « Als Nächstes » (repris de la liste) et « Morgen » viennent après « Noch offen ».
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
const heute = readFileSync("src/modules/ma-design/MaHeute.jsx", "utf8"), stand = readFileSync("src/modules/maHeute/components/DeinStand.jsx", "utf8");
const reihe = (q) => { const l = q.match(/const aufgaben = <>[\s\S]*?<\/>;/)[0], held = q.match(/held = antwortFehlt[^\n]*/)[0];
  const a = l.indexOf("<AufgabenKarte"), n = l.indexOf("ref={setNachOffen}"), m = l.indexOf("{morgenKarte}");
  return a >= 0 && n > a && m > n && !held.includes("{morgenKarte}") && /danach=\{nachOffen\}/.test(q); };
const nurListe = (q) => /spaeter = danach !== undefined && [^\n]*jetzt\.quelle !== "kette"[^\n]*eigener = spaeter \? naechsterSchritt\(kette, null, tueren\) : null, erst = spaeter \? \(eigener \? zeile\(eigener\) : null\) : schritt;/.test(q) && (q.match(/\{nachListe\}/g) || []).length === 3;

describe("Heute, l'ordre du 22.12.", () => {
  it("la liste, puis « Als Nächstes », puis « Morgen »", () => expect(reihe(heute)).toBe(true));
  it("ce que sa chaîne demande (Führerschein, Fahrt) reste en haut ; dans les trois formes de la carte la ligne ne se perd pas", () => expect(nurListe(stand)).toBe(true));
  it("mutants : « Morgen » de nouveau sous la Schicht, ou l'urgence envoyée en bas → rouge", () => {
    expect(reihe(heute.replace("{krankT.darunter}{stand}</>", "{krankT.darunter}{morgenKarte}{stand}</>"))).toBe(false);
    expect(nurListe(stand.replace('jetzt.quelle !== "kette"', "true"))).toBe(false);
  });
});
