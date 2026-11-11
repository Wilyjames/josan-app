// ============================================================
//  PROFILS 1111 · TEAMLEITER · axe L — PR-tl-l-01 (M2.p-tl-l). ROUGE VOULU tant que la faute est là.
//
//  Écran Kommunikation › Anträge. Pour CHAQUE demande Urlaub/Krank ouverte, le rendu
//  d'`Antraege` (src/legacy/App.jsx:13552) refait `allEinsaetze(data)` — toutes les
//  Schichten de TOUTES les semaines chargées — puis les remappe (isoDay, dayDate).
//  Coût = demandes ouvertes × semaines × Schichten, à chaque rendu de l'écran.
//  Mesuré (jeu gonflé INVENTÉ : 86 MA, 2 ans ; candidate train 30 @2a8b95bc09) :
//  tâche longue 3 202–3 319 ms au téléphone (CPU ×4), 900 ms au bureau ; profil CPU :
//  Antraege → allEinsaetze → weekEinsaetze (sonde scripts/profils-1111/tl-l-profil.mjs).
//
//  Le banc lit le SOURCE (l'écran n'est pas exporté d'App.jsx) : dans le corps de
//  `function Antraege`, l'appel `abwesenheitsImpakt({…})` du rendu par demande ne doit
//  plus contenir `allEinsaetze(data)` — la liste se calcule une fois (useMemo sur `data`)
//  et se passe à chaque demande. Aucune borne de temps.
//  Vert quand : `einsaetze:` y reçoit une valeur calculée hors de la boucle.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";

const QUELLE = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");

function koerper(name) {
  const a = QUELLE.indexOf(`function ${name}(`);
  if (a < 0) return null;
  const naechste = QUELLE.slice(a + 10).search(/\n(?:export\s+)?function [A-Z]/);
  return QUELLE.slice(a, naechste < 0 ? undefined : a + 10 + naechste);
}

describe("PR-tl-l-01 · Anträge : la liste de toutes les Schichten n'est pas refaite pour chaque demande", () => {
  const k = koerper("Antraege");
  it("témoin : l'écran Antraege et son aperçu d'impact existent", () => {
    expect(k).toBeTruthy();
    expect(k).toMatch(/abwesenheitsImpakt\(\{/);
  });
  it("ROUGE : dans l'aperçu par demande (rendu), abwesenheitsImpakt ne reçoit plus allEinsaetze(data) recalculé", () => {
    // le bloc d'aperçu par demande : data-anker="einsatzleiter-antr-krank-decider"
    const fin = k.indexOf('data-anker="einsatzleiter-antr-krank-decider"');
    expect(fin).toBeGreaterThan(0);
    const debut = k.lastIndexOf("abwesenheitsImpakt({", fin);
    const bloc = k.slice(debut, fin);
    expect(bloc).not.toMatch(/allEinsaetze\(\s*data\s*\)/);
  });
});
