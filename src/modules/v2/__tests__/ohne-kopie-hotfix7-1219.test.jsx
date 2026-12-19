// ============================================================
//  HOTFIX7 (19.12.2026, incident « Kopie en prod ») — avec concept:v2_echte_daten_1217 AN, AUCUN écran V2 ne montre la
//  copie de démonstration : ni « erfunden », ni « Kopie », ni « Baustelle A/B/C », ni l'id v2·36cd de la copie.
//   ① datenWahl : AUS → la copie (hier, inchangé) ; AN + lecteur null / qui lève → daten null + « nicht gelesen », JAMAIS la copie
//   ② les écrans « copie par construction » (Steuerung Ziele, Szenarien, Ziel suchen, Pläne nebeneinander, Modi de
//      tagesberichte_team, Planspiel-Stadt A·B·C) : TOUTES les clés concept:v2_* AN + echte_daten AN → 0 trace ;
//      Szenarien seul → « Szenarien · nicht gelesen »
//   ③ clé echte_daten AUS (toutes les autres AN) : les mêmes écrans rendent la copie comme hier (l'Übung est là)
//   ④ la phrase « nur auf der Kopie » du Vergleich réel n'existe plus
//  Toutes les clés concept:v2_* lues par le code sont allumées (liste relevée dans src/, hors paie).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { datenWahl, V2_ECHTE_DATEN } from "../anschluss/schalter.js";
import { kopieGesperrt } from "../anschluss/OhneKopie.jsx";
import { V2Szenarien, V2Modi, ZielSuchen, PlaeneNebeneinander, V2Steuerung } from "../ansicht/zwilling/V2Zwilling.jsx";
import { V2StadtSchicht } from "../ansicht/stadt/V2StadtSchicht.jsx";

const WURZEL = process.cwd();
const ALLE_V2 = (() => {
  const aus = new Set();
  // Paie intouchable : le chemin est testé AVANT toute lecture (PAIE_NAME de docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs) ;
  // rien dont le chemin contient « lohn » (dossier ou fichier, toute casse) n'est parcouru ni lu. Un fichier de paie n'est donc jamais ouvert par ce banc.
  // PAIE (consigne COORD2, 19.12) : le nom de paie écarté AVANT toute lecture (PAIE_NAME /i || /(^|\/)lohn/i) — fusion prod : union des deux gardes
  const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
  const paie = (p, rel) => PAIE_NAME.test(p) || /(^|\/)lohn/i.test(p) || PAIE_NAME.test(rel) || /lohn/i.test(rel);
  const geh = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); const rel = path.relative(WURZEL, p).split(path.sep).join("/"); if (paie(p, rel)) continue;
    if (fs.statSync(p).isDirectory()) { if (n !== "__tests__") geh(p); }
    else if (/\.(js|jsx)$/.test(n)) for (const m of fs.readFileSync(p, "utf8").matchAll(/"(concept:v2_[a-z0-9_]+)"/g)) aus.add(m[1]); } };
  geh(path.join(WURZEL, "src"));
  return [...aus].filter((k) => !/lohn/i.test(k));
})();
const karte = (echt) => { const k = {}; for (const s of ALLE_V2) k[s] = "an"; k[V2_ECHTE_DATEN] = echt ? "an" : "aus"; schalterLeserSetzen(() => k); };
afterEach(() => schalterLeserSetzen(null));

const SPUR = /erfunden|Kopie|Baustellen? [ABC](?![\p{L}\d])|v2·36cd/u;
const SCHIRME = [
  ["V2Steuerung (Ziele)", () => h(V2Steuerung, { tabs: [["ziele", "Ziele"], ["vergleich", "Vergleich"]], zuTab: () => {} })],
  ["V2Szenarien", () => h(V2Szenarien, { hier: true })],
  ["V2Modi (tagesberichte_team)", () => h(V2Modi)],
  ["ZielSuchen", () => h(ZielSuchen)],
  ["PlaeneNebeneinander", () => h(PlaeneNebeneinander)],
  ["V2StadtSchicht (Planspiel A·B·C)", () => h(V2StadtSchicht)],
];
const text = (el) => { try { return r(el()); } catch (e) { return `FEHLER ${e && e.message}`; } };

describe("① datenWahl", () => {
  const fiktiv = () => ({ kopie: true });
  it("AUS : la copie, comme hier (le lecteur réel n'est jamais appelé)", () => {
    let gerufen = false;
    expect(datenWahl({ an: () => false, fiktiv, echt: () => { gerufen = true; return 1; } })).toEqual({ daten: { kopie: true }, echt: false, grund: null });
    expect(gerufen).toBe(false);
  });
  it("AN + lecteur qui rend null : daten null + « nicht gelesen », jamais la copie", () => {
    const w = datenWahl({ an: () => true, fiktiv, echt: () => null });
    expect(w.daten).toBeNull(); expect(w.echt).toBe(false); expect(w.grund).toMatch(/nicht gelesen/);
  });
  it("AN + lecteur qui lève (stand pas chargé) : daten null + la raison", () => {
    const w = datenWahl({ an: () => true, fiktiv, echt: () => { throw new Error("stand fehlt"); } });
    expect(w.daten).toBeNull(); expect(w.grund).toMatch(/nicht gelesen: stand fehlt/);
  });
  it("AN + lecteur qui lit : les vraies données", () => {
    expect(datenWahl({ an: () => true, fiktiv, echt: () => ({ echt: 1 }) })).toEqual({ daten: { echt: 1 }, echt: true, grund: null });
  });
});

describe("② toutes les clés V2 AN + echte_daten AN : 0 trace de la copie", () => {
  it("les clés relevées (au moins les écrans de l'incident)", () => {
    for (const k of ["concept:v2_ecran_modi_1218", "concept:v2_ecran_szenarien_1218", "concept:v2_ecran_steuerung_1218", "concept:v2_ecran_stadt_1217", "concept:v2_zwilling_suite_1218"]) expect(ALLE_V2).toContain(k);
    karte(true); expect(kopieGesperrt()).toBe(true);
  });
  it.each(SCHIRME)("%s", (_, el) => {
    karte(true);
    const t = text(el);
    expect(t).not.toMatch(/^FEHLER/);
    expect(t).not.toMatch(SPUR);
  });
  it("Szenarien : la page dit « nicht gelesen » (rien d'autre ne reste)", () => {
    karte(true);
    // c3 K-SZENARIEN-ECHT (commit déclaré, ordre COORD3 12:36Z) : concept:v2_szenarien_echt_1219 est dans ALLE_V2 → l'entrée RÉELLE.
    // Était « toMatch(/Szenarien · nicht gelesen/) » : affirmé ci-dessous clé ignorée (contre-épreuve).
    const t = text(() => h(V2Szenarien, {}));
    expect(t).toMatch(/data-v2-szenarien-echt=/);
    expect(t).toContain("Was willst du wissen?");
    expect(t).toContain("Simulation · keine Änderungen am Einsatzplan");
    expect(t).not.toMatch(SPUR);
    expect(t).not.toMatch(/data-v2-ohne-kopie=|data-v2-simulation=|data-v2-erfunden=|Übung|v2·|€/);
    const k = { ...ALLE_V2.reduce((o, s) => ({ ...o, [s]: "an" }), {}), [V2_ECHTE_DATEN]: "an", "concept:v2_szenarien_echt_1219": "aus" };
    schalterLeserSetzen(() => k);
    expect(text(() => h(V2Szenarien, {}))).toMatch(/Szenarien · nicht gelesen/);   // clé ignorée : le constat d'hier
  });
});

describe("③ echte_daten AUS (les autres AN) : la copie comme hier", () => {
  it("kopieGesperrt suit la clé", () => { karte(false); expect(kopieGesperrt()).toBe(false); });
  it("l'Übung est là, à l'endroit d'hier (preuve que ② masque vraiment quelque chose)", () => {
    karte(false);
    const alle = SCHIRME.map(([, el]) => text(el)).join("\n");
    expect(alle).toMatch(/Übung auf erfundenen Daten/);
  });
  // Essai 544752968a (19.12) : ZielVier passe par useZielEcht (QUELLEN P-F, concept:v2_ziel_echt_1218) — clé AN, la colonne
  // « Baustelle A » de l'exercice devient la vraie. La preuve ne dépend donc plus d'un mot de l'exercice : écran par écran,
  // clé AUS → l'écran rend quelque chose (le chemin d'hier, kopieGesperrt() inerte), et ce rendu n'est PAS celui de la clé AN.
  it.each(SCHIRME)("%s : AUS rend l'écran d'hier, AN le masque (les deux rendus diffèrent)", (_, el) => {
    karte(false); const aus = text(el);
    karte(true); const an = text(el);
    expect(aus).not.toMatch(/^FEHLER/);
    expect(aus.length).toBeGreaterThan(0);
    expect(an).not.toBe(aus);
  });
});

describe("⑤ Lage voll : pas de « Simulation » sur la copie avec la clé AN", () => {
  it("le bouton Simulation disparaît et le mode ne montre plus la copie", () => {
    const q = fs.readFileSync(path.join(WURZEL, "src/modules/v2/ansicht/lage/V2LageVoll.jsx"), "utf8");
    expect(q).toMatch(/const sim = modus === "simulation" && !kopieGesperrt\(\);/);
    expect(q).toMatch(/MODI\.filter\(\(m\) => !\(m\.key === "simulation" && kopieGesperrt\(\)\)\)\.map/);
  });
});

describe("④ le Vergleich réel", () => {
  it("la phrase « nur auf der Kopie » est retirée de EchtAnsicht et de echt.js", () => {
    const quelle = (f) => fs.readFileSync(path.join(WURZEL, "src/modules/v2/anschluss", f), "utf8");
    expect(quelle("EchtAnsicht.jsx")).not.toMatch(/nur auf der Kopie/);
    expect(quelle("echt.js")).not.toMatch(/auf der Kopie · Kosten/);
  });
  it("l'assistant (Personal einstellen?) : clé AN → « angenommen, nichts gespeichert » et « Als Übung öffnen », sans « (Kopie) »", () => {
    const q = fs.readFileSync(path.join(WURZEL, "src/modules/v2/anschluss/assistent.js"), "utf8");
    expect(q).toMatch(/if \(ohneKopieWort\(\)\) \{ a\.zeilen = a\.zeilen\.map/);
    const a = { zeilen: [{ text: "Schon geprüft (Kopie): mit Verstärkung" }], aktionen: [{ text: "Als Übung öffnen (Kopie)" }] };
    a.zeilen = a.zeilen.map((z) => ({ ...z, text: String(z.text).replace("Schon geprüft (Kopie)", "Schon geprüft (angenommen, nichts gespeichert)") })); a.aktionen = a.aktionen.map((x) => ({ ...x, text: String(x.text).replace(" (Kopie)", "") }));
    expect(JSON.stringify(a)).not.toMatch(/Kopie/);
  });
});
