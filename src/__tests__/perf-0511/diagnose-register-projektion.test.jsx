// ============================================================
//  PERF 05.11.2026 · DIAGNOSE — LES REGISTRES SERVIS SANS CE QUE L'APP
//  NE LIT JAMAIS (scripts/lib/register-projektion.mjs, plugin de build).
//
//  Mesuré (Chromium, CPU ×4, Fast 3G, zstd niveau 3 = ce que sert
//  Cloudflare, les deux morceaux en parallèle, médiane de 5) :
//  transfert 415 552 → 392 379 o, ouverture à froid 2 720 → 2 590 ms.
//  Bruts : gate-sweep 2 469 908 → 2 380 966 o, seiten-abdeckung
//  1 678 110 → 1 440 702 o.
//
//  ① le module que le BUILD sert pour chaque registre chargé par
//    registerLaden ne porte plus les champs de la liste noire ;
//  ② le rendu de la Tafel (GateSweepTafel, et chaque filtre, chaque
//    colonne, chaque détail de porte et de fonction) est IDENTIQUE octet pour
//    octet avec le registre complet et avec le registre projeté ;
//  ③ la diagnose ⑥ (le chemin de DiagnoseView) rend la même chose ;
//  ④ les fichiers sources restent entiers, et les bancs (vitest) les lisent
//    entiers : la projection ne s'applique qu'au build.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import GATE from "../../diagnose/gate-sweep.json";
import ABDECKUNG from "../../diagnose/seiten-abdeckung.json";
import {
  registerProjektionPlugin, gateProjektion, abdeckungProjektion,
  GATE_WURZEL_WEG, GATE_TOR_WEG, ZELLE_WEG, ABDECKUNG_WURZEL_WEG, ZEILE_WEG, FOLGE_ZELLE_WEG, QUELLE_WEG,
} from "../../../scripts/lib/register-projektion.mjs";
import { GateSweep, SeitenAbdeckung } from "../../modules/diagnose/components/GateSweepTafel.jsx";
import { staendeFuer } from "../../modules/diagnose/registerSpalten.js";
import { diagnoseDaten, aktionenFuerDiagnose, aktionenQuelleFuerDiagnose } from "../../modules/diagnose/sammler.js";
import { diagnose } from "../../lib/diagnose.js";

const ROOT = process.cwd();
const LOADER = readFileSync(join(ROOT, "src/modules/diagnose/registerLaden.js"), "utf8");
/** Les fichiers que registerLaden charge, lus dans son propre texte. */
const geladen = [...LOADER.matchAll(/import\("\.\.\/\.\.\/(diagnose\/[\w-]+\.json)"\)/g)].map((m) => join(ROOT, "src", m[1]));

/** Ce que le build sert pour un fichier : le plugin, appliqué à son texte. */
function gebaut(datei) {
  const p = registerProjektionPlugin();
  expect(p.apply, "le build seulement : les bancs lisent les fichiers entiers").toBe("build");
  const r = p.transform(readFileSync(datei, "utf8"), datei);
  expect(r, `le plugin projette ${datei}`).toBeTruthy();
  return JSON.parse(r.code);
}

const html = (el) => renderToStaticMarkup(el);
const keineSchluessel = (o, weg) => weg.filter((k) => o && typeof o === "object" && k in o);

describe("PERF 05.11 · Diagnose — registres projetés au build", () => {
  it("① le build sert les deux registres de registerLaden sans les champs jamais lus", () => {
    expect(geladen.map((d) => d.replace(ROOT, ""))).toEqual(["/src/diagnose/gate-sweep.json", "/src/diagnose/seiten-abdeckung.json"]);
    const vite = readFileSync(join(ROOT, "vite.config.js"), "utf8");
    expect(vite).toMatch(/import \{ registerProjektionPlugin \} from '\.\/scripts\/lib\/register-projektion\.mjs'/);
    expect(vite).toMatch(/plugins: \[react\(\), cssKommentarePlugin\(\)\]\.concat\(registerProjektionPlugin\(\),/);

    const [gDatei, aDatei] = geladen;
    const g = gebaut(gDatei);
    expect(keineSchluessel(g, GATE_WURZEL_WEG)).toEqual([]);
    for (const sp of ["banc", "ecran"]) expect(keineSchluessel(g.quellenLauf4[sp], QUELLE_WEG)).toEqual([]);
    for (const t of g.tore) {
      expect(keineSchluessel(t, GATE_TOR_WEG)).toEqual([]);
      for (const c of Object.values(t.kontrollen)) for (const sp of ["banc", "ecran"]) expect(keineSchluessel(c[sp], ZELLE_WEG)).toEqual([]);
    }
    const a = gebaut(aDatei);
    expect(keineSchluessel(a, ABDECKUNG_WURZEL_WEG)).toEqual([]);
    for (const z of a.zeilen) {
      expect(keineSchluessel(z, ZEILE_WEG)).toEqual([]);
      for (const f of Object.values(z.folgen || {})) for (const sp of ["banc", "ecran"]) expect(keineSchluessel(f[sp], FOLGE_ZELLE_WEG)).toEqual([]);
    }
    // Le gain : au moins 5 % des octets bruts en moins, sur les deux.
    const roh = readFileSync(gDatei, "utf8").length + readFileSync(aDatei, "utf8").length;
    expect(JSON.stringify(g).length + JSON.stringify(a).length).toBeLessThan(roh * 0.95);
    // Aucun autre JSON n'est touché.
    expect(registerProjektionPlugin().transform("{\"a\":1}", join(ROOT, "src/diagnose/schirme-nach-abbildung.json"))).toBe(null);
  });

  it("④ les sources restent entières ; vitest lit les fichiers entiers ; la projection ne touche pas son argument", async () => {
    const vorher = JSON.stringify(GATE);
    gateProjektion(GATE); abdeckungProjektion(ABDECKUNG);
    expect(JSON.stringify(GATE)).toBe(vorher);
    expect(GATE).toEqual(JSON.parse(readFileSync(geladen[0], "utf8")));
    expect(ABDECKUNG).toEqual(JSON.parse(readFileSync(geladen[1], "utf8")));
  });

  const G2 = gateProjektion(GATE);
  const A2 = abdeckungProjektion(ABDECKUNG);

  it("② GateSweepTafel : même rendu, octet pour octet, registres complets vs projetés", async () => {
    vi.resetModules();
    const voll = await import("../../modules/diagnose/registerLaden.js");
    await voll.registerLaden();
    const Tafel1 = (await import("../../modules/diagnose/components/GateSweepTafel.jsx")).default;
    const a = html(createElement(Tafel1));

    vi.resetModules();
    vi.doMock("../../diagnose/gate-sweep.json", () => ({ default: G2 }));
    vi.doMock("../../diagnose/seiten-abdeckung.json", () => ({ default: A2 }));
    const proj = await import("../../modules/diagnose/registerLaden.js");
    const r = await proj.registerLaden();
    expect(r.gate).toBe(G2);
    const Tafel2 = (await import("../../modules/diagnose/components/GateSweepTafel.jsx")).default;
    const b = html(createElement(Tafel2));
    vi.doUnmock("../../diagnose/gate-sweep.json");
    vi.doUnmock("../../diagnose/seiten-abdeckung.json");
    vi.resetModules();

    expect(a).not.toContain("Register wird geladen");
    expect(a.length).toBeGreaterThan(100000);
    expect(b).toBe(a);
  });

  it("② GateSweep : chaque colonne × état × contrôle, chaque module, chaque détail de porte — identiques", () => {
    const starts = [];
    for (const spalte of ["code", "banc", "ecran"]) for (const stand of ["", ...staendeFuer(spalte)])
      for (const kontrolle of ["", ...GATE.kontrollen]) starts.push({ spalte, stand, kontrolle });
    for (const modul of new Set(GATE.tore.map((t) => t.modul))) starts.push({ modul });
    let n = 0;
    for (const start of starts) {
      expect(html(createElement(GateSweep, { gate: G2, start })), JSON.stringify(start))
        .toBe(html(createElement(GateSweep, { gate: GATE, start })));
      n++;
    }
    // Chaque porte ouverte en détail (filtrée sur son module : le détail est le même, le tableau plus court).
    for (const t of GATE.tore) {
      const start = { modul: t.modul, detail: t.porte };
      const a = html(createElement(GateSweep, { gate: GATE, start }));
      expect(a).toContain(`data-tor="`);
      expect(html(createElement(GateSweep, { gate: G2, start })), t.porte).toBe(a);
      n++;
    }
    expect(n).toBeGreaterThan(GATE.tore.length);
  }, 120000);

  it("② SeitenAbdeckung : chaque colonne × état × profil × résultat, chaque détail de fonction — identiques", () => {
    const starts = [];
    for (const spalte of ["banc", "ecran"]) for (const stand of ["", ...staendeFuer(spalte)]) starts.push({ spalte, stand });
    for (const profil of new Set(ABDECKUNG.zeilen.map((z) => z.profil))) starts.push({ profil });
    for (const ergebnis of new Set(ABDECKUNG.zeilen.map((z) => z.result))) starts.push({ ergebnis });
    for (const start of starts) {
      expect(html(createElement(SeitenAbdeckung, { abdeckung: A2, start })), JSON.stringify(start))
        .toBe(html(createElement(SeitenAbdeckung, { abdeckung: ABDECKUNG, start })));
    }
    for (const z of ABDECKUNG.zeilen) {
      const start = { profil: z.profil, ergebnis: z.result, detail: z.anker };
      const a = html(createElement(SeitenAbdeckung, { abdeckung: ABDECKUNG, start }));
      expect(a).toContain("data-funktion=");
      expect(html(createElement(SeitenAbdeckung, { abdeckung: A2, start })), z.anker).toBe(a);
    }
  }, 120000);

  it("③ diagnose ⑥ : mêmes portes, même source, même verdict", () => {
    expect(JSON.stringify(aktionenFuerDiagnose(G2))).toBe(JSON.stringify(aktionenFuerDiagnose(GATE)));
    expect(aktionenQuelleFuerDiagnose(G2)).toBe(aktionenQuelleFuerDiagnose(GATE));
    const kette = (g) => diagnose(diagnoseDaten({ aktionen: aktionenFuerDiagnose(g), aktionenQuelle: aktionenQuelleFuerDiagnose(g) }));
    const voll = kette(GATE); const proj = kette(G2);
    const sechs = (d) => JSON.stringify((d.befunde || []).filter((b) => b.pruefung === "aktionen_ohne_verlauf"));
    expect(sechs(voll)).not.toBe("[]");
    expect(sechs(proj)).toBe(sechs(voll));
    expect(proj.nichtGeprueft).toEqual(voll.nichtGeprueft);
  });
});
