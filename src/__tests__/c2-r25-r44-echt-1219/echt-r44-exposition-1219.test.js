// ============================================================
//  C2 I158g — R44 « exposition unique » sur la semaine RÉELLE (lecteur neuf ansicht/exposition/expositionEcht.js, clé
//  concept:v2_exposition_echt_1219 AUS, fiche docs/schalter/concept-v2-exposition-echt-1219.md).
//  L'état « déjà chargé » est celui des bancs du raccord (anschluss/__tests__/_echtWelt.js, INVENTÉ, aucune personne réelle) +
//  une maison active sans place à Nord et un Funkgerät absent du stock (les outils des métiers sont des doublures, comme
//  gesamt-1218.test.js). Le calcul passe par le VRAI `lauf` (anschluss/echt.js) puis le VRAI moteur (dossier/segmente.js).
//  Scènes : AUS (octet : `lauf` jamais appelé, aucun importeur) ; AN + lecteur sain (Nord 14.12 : 8 Std., 2 causes, lever une
//  ne libère rien ; Nord 15.12 : 8 Std., 1 cause ; remontées répétées du logement → toujours 8 Std., 1 cause) ; AN + lecteur
//  en échec (« Exposition: nicht gelesen », jamais 0 Std., jamais la Kopie) ; contre-épreuves rouges. À lancer en UTC et Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { lauf, _laufLeeren } from "../../modules/v2/anschluss/echt.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../modules/v2/anschluss/werkzeugTor.js";
import { LOHN } from "../c2-sans-kopie-1219/schluessel.js";
// Pathspecs de paie : copie exacte de docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs:15 (PAIE_AUSSCHLUSS), règle C1 07:44Z.
const PAIE_AUSSCHLUSS = [":(exclude,glob)**/lohn*", ":(exclude,glob)**/lohnsaetze*", ":(exclude)src/modules/lohn", ":(exclude,glob)src/lib/lohn*",
  ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/woche.js", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/lohnPruefung.js",
  ":(exclude,glob)**/maLohnSicht.js"];
// C3 K-ROUGES-ESSAI-B (19.12, règle PAIE COORD2 11:42Z) : + pathspecs insensibles à la casse (LohnAusgleichHinweis.jsx…) — plus strict.
const PAIE_ICASE = [":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/lohn*/**", ":(exclude,icase,glob)**/lohn/**", ":(exclude)src/modules/lohn", ":!src/lib/woche.js"];
import { expositionEchtLesen, expositionAusLauf, V2_EXPOSITION_ECHT, NICHT_GELESEN_TEXT } from "../../modules/v2/ansicht/exposition/expositionEcht.js";

const ECHT = "concept:v2_echte_daten_1217";
const AN = { [V2_EXPOSITION_ECHT]: "an", [ECHT]: "an" };
const H = "2026-12-16";
const karte = (k) => schalterLeserSetzen(() => k);
const NORD0 = "KW51-2026|0|0", NORD1 = "KW51-2026|0|1";
const WERKZEUGE = { materialVerlauf: () => [{ wi: 0, bi: 0, mi: 0, tag: "KW51-2026", dtag: 0, dateIso: "2026-12-14", name: "Funkgerät", menge: 2, artikelId: "A1", baustelle: "Nord" }],
  artikelStand: () => ({ imLager: 0, jeBaustelle: {}, defekt: 0, bestand: 0 }) };
const welt = () => echtStand({ unterkuenfte: [{ id: "H1", name: "Haus Nord", baustelle: "Nord", plaetze: 0, status: "Aktiv", belegungen: [] }],
  material: { inventar: [{ id: "A1", name: "Funkgerät", bestand: 0 }], bewegungen: [] } });
beforeEach(() => { _laufLeeren(); _werkzeugeLeeren(); v2WerkzeugeSetzen(WERKZEUGE); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-16T09:00:00Z")); });
afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); _werkzeugeLeeren(); _laufLeeren(); });
const von = (r, id) => r.schichten.find((s) => s.engagementId === id);
const spion = () => { const f = vi.fn((s, o) => lauf(s, o)); return f; };

// ce que R44 exige, en texte (le contrôle)
const MUSS = (r) => [
  r && r.gelesen === true || "gelesen",
  r && r.gelesen && von(r, NORD0) && von(r, NORD0).text === "8 Std. bedroht · 2 Ursachen · 0 Std. durch eine einzelne Maßnahme · 8 Std., wenn beide behoben sind" || "Nord 14.12 : 8 Std., 2 Ursachen, 0 einzeln",
  r && r.gelesen && von(r, NORD1) && von(r, NORD1).text === "8 Std. bedroht · 1 Ursache · 8 Std. durch eine einzelne Maßnahme · 8 Std., wenn alle behoben sind" || "Nord 15.12 : 8 Std., 1 Ursache",
].filter((x) => x !== true);

describe("R44 · exposition réelle — AUS = octet", () => {
  it("clé absente, « aus », « AN », ou echte_daten absente → { aus: true }, `lauf` jamais appelé", () => {
    for (const k of [{ [ECHT]: "an" }, { [ECHT]: "an", [V2_EXPOSITION_ECHT]: "aus" }, { [ECHT]: "an", [V2_EXPOSITION_ECHT]: "AN" }, { [ECHT]: "an", [V2_EXPOSITION_ECHT]: true }, { [V2_EXPOSITION_ECHT]: "an" }, {}]) {
      karte(k);
      const l = spion();
      expect(expositionEchtLesen(welt(), { heute: H, lesen: l })).toEqual({ aus: true });
      expect(l).not.toHaveBeenCalled();
    }
  });
  it("aucun fichier de l'app n'importe le lecteur (seul son banc le lit) : l'App est identique à l'octet", () => {
    // C3 K-ROUGES-ESSAI-B : un IMPORTEUR = une vraie clause d'import du module (static, dynamique, re-export, require) OU l'usage d'un de
    // ses noms exportés ; la simple chaîne « expositionEcht.js » (LAUF_LESER de anschluss/sicht.js:199, liste de noms) n'en est pas un.
    expect(PAIE_ICASE.length).toBe(5);
    const MUSTER = String.raw`(from|import\s*\(|require\s*\()\s*['"][^'"]*expositionEcht(\.js)?['"]|\b(expositionEchtLesen|expositionEchtAn|expositionAusLauf)\b`;
    const importeure = execFileSync("git", ["grep", "--untracked", "-lE", MUSTER, "--", "src", ":!*__tests__*", ...PAIE_AUSSCHLUSS, ...PAIE_ICASE, ":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":!src/lib/woche.js"], { encoding: "utf8" }).trim().split("\n").sort();   // K-TOUT-4a (20.12) : exclusions littérales de la règle de paie (comme 345cbadc5d)
    expect(importeure).toEqual(["src/modules/v2/ansicht/exposition/expositionEcht.js"]);
  });
});

describe("R44 · AN + lecteur sain : la valeur réelle", () => {
  it("Nord 14.12 (nuit de 8 Std., lit ET Funkgerät manquants) : 8 Std., 2 causes, lever une seule cause ne libère aucune heure", () => {
    karte(AN);
    const r = expositionEchtLesen(welt(), { heute: H });
    expect(MUSS(r)).toEqual([]);
    const n0 = von(r, NORD0);
    expect(n0).toMatchObject({ baustelle: "Nord", wann: "14.12.2026 22:00–06:00", minuten: 480, ursachen: ["Material", "Unterkunft"], bestEinzeln: 0, alle: 480 });
    expect(von(r, NORD1)).toMatchObject({ wann: "15.12.2026 22:00–06:00", minuten: 480, ursachen: ["Unterkunft"], bestEinzeln: 480 });
    expect(r.minuten).toBe(960);
    expect(r.text).toBe("Exposition (Einheit: Schicht, jede Stunde einmal): 16 Std. bedroht in 2 Schichten · Fahrzeug nicht gelesen");
    expect(JSON.stringify(r)).not.toMatch(/data-v2-kopie|erfunden|Person MA-|e0\d/);
  });
  it("deux remontées identiques (et une troisième) du logement seul → toujours 8 Std., 1 cause ; deux causes répétées → toujours 8 Std., 2 causes", () => {
    karte(AN);
    const l = lauf(welt(), { heute: H });
    const doppelt = { ...l, g: { ...l.g, jeEngagement: l.g.jeEngagement.map((e) => (e.engagementId === NORD1 || e.engagementId === NORD0 ? { ...e, luecken: [...e.luecken, ...e.luecken, ...e.luecken.filter((f) => f.domaene === "bett")] } : e)) } };
    const r = expositionAusLauf(doppelt);
    expect(von(r, NORD1)).toMatchObject({ minuten: 480, ursachen: ["Unterkunft"], meldungen: 3 });
    expect(von(r, NORD0)).toMatchObject({ minuten: 480, ursachen: ["Material", "Unterkunft"], bestEinzeln: 0 });
    expect(r.minuten).toBe(960);
  });
});

describe("R44 · AN + lecteur en échec : « nicht gelesen », jamais la Kopie, jamais 0 Std.", () => {
  it("`lauf` lève, état absent, aucune ressource lue (personnel seul) → « Exposition: nicht gelesen »", () => {
    karte(AN);
    const faelle = [
      expositionEchtLesen(welt(), { heute: H, lesen: () => { throw new Error("kaputt"); } }),
      expositionEchtLesen(null, { heute: H }),
      expositionEchtLesen(echtStand(), { heute: H }),
      expositionEchtLesen(welt(), { heute: H, lesen: () => ({ gelesen: false }) }),
    ];
    for (const r of faelle) {
      expect(r.aus).toBe(false);
      expect(r.gelesen).toBe(false);
      expect(r.text.startsWith(NICHT_GELESEN_TEXT)).toBe(true);
      expect(r.text).not.toMatch(/\d+ Std\./);
      expect(MUSS(r).length).toBe(3);
    }
    expect(faelle[2].text).toBe(`${NICHT_GELESEN_TEXT} · Fahrzeug nicht gelesen · Material nicht gelesen · Unterkunft nicht gelesen`);
  });
});

describe("R44 · contre-épreuves (le contrôle sait rougir)", () => {
  it("KOPIE forcée (echte_daten absente) : rien lu → le contrôle R44 est ROUGE", () => {
    karte({ [V2_EXPOSITION_ECHT]: "an" });
    expect(MUSS(expositionEchtLesen(welt(), { heute: H })).length).toBe(3);
  });
  it("la somme naïve des alertes (16 Std. pour Nord 14.12) n'est PAS ce que rend le lecteur", () => {
    karte(AN);
    const l = lauf(welt(), { heute: H });
    const e = l.g.jeEngagement.find((x) => x.engagementId === NORD0);
    const naiv = e.luecken.reduce((s) => s + (e.segment.bis - e.segment.von), 0);
    expect(naiv).toBe(960);
    expect(von(expositionAusLauf(l), NORD0).minuten).toBe(480);
  });
});

describe("R44 · paie", () => {
  it("graphe d'import du lecteur : aucun fichier de paie atteint (jamais ouvert)", () => {
    const wurzel = process.cwd(), gesehen = new Set(), lohn = [];
    const loesen = (vonF, spec) => {
      const b = path.resolve(path.dirname(vonF), spec);
      for (const k of [b, `${b}.js`, `${b}.jsx`, path.join(b, "index.js")]) if (fs.existsSync(k) && fs.statSync(k).isFile()) return k;
      return null;
    };
    const gehen = (f) => {
      const rel = path.relative(wurzel, f).split(path.sep).join("/");
      if (gesehen.has(rel)) return;
      gesehen.add(rel);
      if (LOHN.test(rel)) { lohn.push(rel); return; }
      if (!/\.(m?js|jsx)$/.test(f)) return;
      for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:^|\n)\s*(?:import|export)[^"'\n;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
        const spec = m[1] || m[2];
        if (!spec || !spec.startsWith(".")) continue;
        const z = loesen(f, spec); if (z) gehen(z);
      }
    };
    gehen(path.join(wurzel, "src/modules/v2/ansicht/exposition/expositionEcht.js"));
    expect(gesehen.size).toBeGreaterThan(5);
    expect(lohn).toEqual([]);
  });
});
