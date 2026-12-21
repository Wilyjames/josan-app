// V2 · R9.3 (fenêtre V2, 18.12.2026) — écran « Ergebniskontrolle » sous concept:v2_ergebnis_1218 (AUS).
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ERGEBNIS, v2ErgebnisAn, ERGEBNIS_ANKER } from "../schalter.js";
import { V2ErgebnisTor } from "../ergebnisHost.jsx";
import { V2Ergebniskontrolle } from "../V2Ergebniskontrolle.jsx";
import { ergebnisInhalt } from "../beispiel.js";

afterEach(() => schalterLeserSetzen(null));
const html = (props = {}) => renderToStaticMarkup(h(V2Ergebniskontrolle, props));
const sichtbar = (t) => t.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<svg[\s\S]*?<\/svg>/g, "");

// Paie JAMAIS lue (ordre COORD 19.12, rouge de B) : le chemin est filtré AVANT toute lecture — liste PAIE_NAME de C
// (6a23345da8, docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs:18, recopiée ici à l'identique), le dossier modules/lohn n'est
// pas même parcouru. `lies` = la lecture (readFileSync en vrai ; un espion dans la contre-épreuve).
export const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/(?:[^/]+\/)*[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
// C3 K-ROUGES-ESSAI-B (19.12) : le prédicat du filtre de la marche, nommé pour être éprouvé seul (même code, aucune règle relâchée).
export const paieWeg = (r) => PAIE_NAME.test(r) || /lohn/i.test(r);
export function importeure(src, lies) {
  const treffer = [], paie = [];
  const rel = (p) => `src/${p.slice(src.length + 1)}`;
  const lauf = (d) => { for (const n of readdirSync(d, { withFileTypes: true })) {
    const p = resolve(d, n.name);
    if (n.isDirectory()) { if (n.name !== "node_modules" && !p.includes("/v2/ansicht/ergebnis") && !/^src\/modules\/lohn$/.test(rel(p))) lauf(p); else if (/^src\/modules\/lohn$/.test(rel(p))) paie.push(rel(p)); continue; }
    if (!/\.(jsx?|mjs)$/.test(n.name)) continue;
    if (paieWeg(rel(p))) { paie.push(rel(p)); continue; }   // jamais ouvert ; V2-RECETTE 19.12 (garde) : + tout chemin contenant « lohn », casse ignorée (LohnAusgleichHinweis.jsx, app-audit-lohn-*)
    if ([...lies(p).matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+)["']/g)].some((m) => (m[1].startsWith(".") ? resolve(d, m[1]) : m[1]).includes("/v2/ansicht/ergebnis"))) treffer.push(p);   // un import (statique ou dynamique, relatif résolu) qui mène dans ergebnis/ ; lire la feuille (design.klassen lit ergebnis/stil.js) n'est pas importer
  } };
  lauf(src);
  return { treffer, paie };
}

describe("① clé AUS = rien", () => {
  it("seul « an » allume ; AUS : l'hôte rend null", () => {
    expect(V2_ERGEBNIS).toBe("concept:v2_ergebnis_1218");
    for (const [w, an] of [[undefined, false], ["aus", false], ["ja", false], ["an", true]]) {
      schalterLeserSetzen(() => (w === undefined ? {} : { [V2_ERGEBNIS]: w }));
      expect(v2ErgebnisAn()).toBe(an);
      if (!an) expect(renderToStaticMarkup(h(V2ErgebnisTor))).toBe("");
    }
  });
  it("A8 · contre-épreuve : la recherche n'ouvre AUCUN fichier de paie (lecture espionnée), et la paie existe bien dans l'arbre", () => {
    const src = resolve(__dirname, "../../../../..");
    const gelesen = [];
    const { treffer } = importeure(src, (p) => { gelesen.push(`src/${p.slice(src.length + 1)}`); return readFileSync(p, "utf8"); });
    expect(gelesen.filter((r) => PAIE_NAME.test(r) || /^src\/modules\/lohn\//.test(r))).toEqual([]);
    expect(gelesen.length).toBeGreaterThan(1000);   // la recherche a bien lu l'arbre
    // C3 K-ROUGES-ESSAI-B (19.12) : la suite CACHE la paie aux parcours (setup-paie-wache.mjs, décision COORD 07:38Z) — la marche
    // ne la voit donc plus. La paie est bien dans l'arbre : prouvé par le NOM (existsSync = stat, aucune lecture) ; et le filtre de
    // la marche (paieWeg, le même code) écarte des noms de paie fabriqués, sans aucun accès au disque.
    expect(existsSync(resolve(src, "lib/woche.js")) && existsSync(resolve(src, "modules/lohn"))).toBe(true);
    expect(["src/lib/woche.js", "src/modules/lohn/x.js", "src/components/LohnAusgleichHinweis.jsx", "src/x/app-audit-lohn-1.js", "src/modules/v2/ansicht/x.jsx"]
      .filter((r) => !paieWeg(r))).toEqual(["src/modules/v2/ansicht/x.jsx"]);
    expect(treffer.length).toBeGreaterThan(0);
    // le filtre mord : sans lui, la même marche aurait ouvert ces fichiers (noms seulement, jamais lus)
    expect(PAIE_NAME.test("src/lib/woche.js") && PAIE_NAME.test("src/modules/abwesenheit/AbwesenheitenView.jsx") && PAIE_NAME.test("src/lib/lohnsaetze.js")).toBe(true);
  });
  it("aucun fichier hors de ergebnis/ n'importe l'écran (le lien est posé par la Steuerung)", () => {
    const src = resolve(__dirname, "../../../../..");
    const { treffer } = importeure(src, (p) => readFileSync(p, "utf8"));
    // A8 (V2, 19.12) : RÉÉPINGLÉ sur l'essai 99059646f0 — l'app n'a toujours qu'UN hôte (V2Zwilling.jsx) ; trois bancs d'autres
    // lots (C2 aus-octet-global, rechte-v2-weitere, c2-zugang) importent l'écran pour le mesurer : liste exacte, rien d'autre. + V2-MZ (19.12, ordre COORD) : namen-releve-1219, le relevé des noms (AUDIT-NOMS), par son nom exact.
    const rel = treffer.map((p) => p.slice(src.length + 1)).sort();
    // V2-MZ (19.12, règle COORD relayée par V2-RECETTE) : les fichiers de TEST ne comptent pas dans les gardes de pureté — la liste
    // exacte des bancs importeurs est retirée (elle rougissait à chaque banc de mesure ajouté) ; la garde porte sur l'APP : hors de
    // tout dossier __tests__, un seul importeur, l'hôte nommé.
    const TEST = /(^|\/)__tests__\//;
    expect(rel.filter((p) => !TEST.test(p))).toEqual(["modules/v2/ansicht/zwilling/V2Zwilling.jsx"]);   // HÔTE NOMMÉ, le seul
  });
});

describe("② la copie : trois questions, rien d'attribué, rien d'adopté", () => {
  it("bilan 47 / 28 Std., six niveaux, suggestion à revoir, versatz annoncé, leçon par groupe, règles", () => {
    const t = html();
    expect(t).toContain(`data-anker="${ERGEBNIS_ANKER}"`);
    expect(t).toContain("47 Std. besser · 28 Std. offen");
    expect((t.match(/data-stufe=/g) || []).length).toBe(6);
    expect((sichtbar(t).match(/data-erreicht="ja"/g) || []).length).toBe(4);
    expect(t).toContain("Glied 5: alte Methode r = 1, ausgerichtet gegenläufig (r = -1) · Vorschlag prüfen");
    expect(t).toContain("Annahme vor der Rechnung: Wirkung 1 Woche später (Versatz), getrennt vom Hauptergebnis");
    expect(t).toContain("Autobahn · Bus");
    expect(t).toContain("Nachher weniger Last (43 → 32): der Gewinn kann aus der ruhigeren Zeit kommen");
    expect(t).toContain("Eine nötige Maßnahme wird nie verzögert, um eine Vergleichsgruppe zu schaffen.");
    expect(t).toContain("alle Daten erfunden");
  });
  it("données réelles demandées sans lecteur : « nicht gelesen » partout, jamais l'exemple", () => {
    schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an" }));
    const d = ergebnisInhalt({ echt: true });
    expect([d.beweis, d.kette.gelesen, d.lektion.gelesen, d.last.zustand]).toEqual([null, false, false, "nicht_gemessen"]);
    const t = html();
    expect(t).not.toContain("47 Std.");
    expect((t.match(/data-nicht-gelesen/g) || []).length).toBe(3);
    expect(t).toContain("nicht gemessen");
  });
  it("règles d'écran : allemand, pas de <select>, pas de px sauf 1px, « Std. » jamais « h », geste désactivé hors app", () => {
    const t = html();
    expect(t).not.toMatch(/<select/);
    expect(t.replace(/\b1px\b/g, "")).not.toMatch(/\d(\.\d+)?px/);
    expect(sichtbar(t).replace(/<[^>]*>/g, " ")).not.toMatch(/\d\s?h\b/);
    expect(t).toMatch(/data-geste="v2-ergebnis-wochenplan" disabled=""/);
    expect(html({ onGehZu: () => {} })).not.toMatch(/data-geste="v2-ergebnis-wochenplan" disabled=""/);
  });
});
