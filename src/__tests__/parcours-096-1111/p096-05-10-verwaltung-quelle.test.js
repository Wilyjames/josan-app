// Parcours 096 (QM · Verwaltung) — P096-05, -06, -07, -08, -09, -10 : fautes vues par la sonde navigateur
// du parcours, sans banc vitest. Banc de lecture de source, écrit par M2.ouv-p076-100 (11.11.2026) :
// rouge sur l'arbre du train 30 (2a8b95bc09), vert sur la prod (coord/train-ecrans-5 @ce9a01c266).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lies = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");
const V = lies("modules/verwaltung/components/VerwaltungBereich.jsx");
const zeile = (src, re) => src.split("\n").find((z) => re.test(z)) || "";

describe("Parcours 096 · Verwaltung — sondes ⑤ ⑥ ⑧ ⑨ ⑩ ⑪", () => {
  it("P096-05 : « 1 Tag » / « 1 Tag überfällig », jamais « 1 Tage »", () => {
    const chip = V.slice(V.indexOf("function StatusChip"), V.indexOf("function StatusChip") + 700);
    expect(chip).toMatch(/tage === 1 \? "Tag" : "Tage"/);
    expect(chip).toMatch(/Math\.abs\(tage\) === 1 \? "Tag überfällig" : "Tage überfällig"/);
  });
  it("P096-06 : la Notiz d'un document coupe ses mots longs (overflowWrap anywhere)", () => {
    const z = zeile(V, /📝 \{d\.notiz\}/);
    expect(z).not.toBe("");
    expect(z).toMatch(/overflowWrap: "anywhere"/);
  });
  it("P096-07 : dates allemandes dans Pflichten und Deckung et Eingereichte Nachweise", () => {
    const P = lies("modules/pflichten/components/PflichtenDeckung.jsx");
    const frist = zeile(P, /tt\("Frist"\) \+ ": "/);
    expect(frist).not.toBe("");
    expect(frist).not.toMatch(/": " \+ p\.frist\.am\b/);
    const B = lies("modules/verwaltung/BefaehigungFelder.jsx");
    const ab = zeile(B, /📅 \{q\.ablauf/);
    expect(ab).toMatch(/berlinDatum\(q\.ablauf\)/);
  });
  it("P096-08 : la liste du radar « vor einer geplanten Schicht » se lit en entier jusqu'à quatre dossiers ; plus longue, elle défile dans la boîte commune (Chef, 24.12.2026)", () => {
    const i = V.indexOf("vorschau.dossiers.map");
    expect(i).toBeGreaterThan(0);
    expect(V.slice(V.lastIndexOf("<div", i), i)).toMatch(/vorschau\.dossiers\.length > 4 \? "kf-liste" : "kf-liste ganz"/);
    expect(lies("styles.js")).toMatch(/\.kf-liste\.ganz\{max-height:none/);
  });
  it("P096-09 : hors ligne, « Dokument gespeichert » n'est jamais dit — l'écran dit que l'envoi attend", () => {
    const z = zeile(V, /tt\("Dokument gespeichert"\)/);
    expect(z).toMatch(/navigator\.onLine === false/);
    expect(z).toMatch(/wartetInSchlange\(/);
    expect(z.indexOf("WARTET_TEXT")).toBeGreaterThan(-1);
    expect(z.indexOf("WARTET_TEXT")).toBeLessThan(z.indexOf('"Dokument gespeichert"'));
  });
  it("P096-10 : les boutons de contrôle d'un document ont de l'air entre eux (gap)", () => {
    const i = V.indexOf('data-anker="verwaltung.dokument-geprueft"');
    expect(i).toBeGreaterThan(0);
    const span = V.slice(V.lastIndexOf('<span className="no-print"', i), i);
    expect(span).toMatch(/gap: \d+/);
  });
});
