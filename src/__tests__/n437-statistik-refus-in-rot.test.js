// ============================================================
//  n°437 (11.09.2026, campagne VT2609, geste 2026-10-04|lohn|0) — UN REFUS SE
//  PEINT EN ROUGE, JAMAIS EN NEUTRE.
//
//  Mesuré à l'écran du staging (21 h 37) : le Statistiker pose une position de
//  paie datée d'un mois clos ; la porte refuse mot pour mot (« Monat 2026-09
//  ist abgeschlossen — dieser Betrag ist bezahlt und bleibt stehen … »), mais
//  l'écran Kostenmodell peignait ce refus dans un toast NEUTRE, de la même
//  couleur que « Kosten erfasst ». Cinq `catch` de StatistikBereich.jsx
//  appelaient `toast(String(e.message || e))` sans le type ; cinq autres du
//  même fichier passaient déjà « err ». Un refus qu'on ne distingue pas d'un
//  succès à la couleur est un refus à moitié dit (doctrine « un refus exige
//  son motif », et la forme du motif en fait partie).
//
//  Le banc lit les composants des modules : aucun `toast(String(e.message ||
//  e))` nu ne doit survivre ; la forme réparée est nommée par un témoin
//  positif (le fichier réparé porte bien la forme avec « err »).
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";

const RACINE = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "..", "modules");

function jsxDateien(dir, aus = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { if (e !== "__tests__") jsxDateien(p, aus); }
    else if (/\.jsx$/.test(e)) aus.push(p);
  }
  return aus;
}

const NU = /toast\(String\(e\.message \|\| e\)\);/g;

describe("n°437 · un refus attrapé par un catch se peint en rouge", () => {
  it("aucun composant de module ne peint plus un refus attrapé en toast neutre", () => {
    const fautifs = [];
    for (const f of jsxDateien(RACINE)) {
      const t = readFileSync(f, "utf8");
      const n = (t.match(NU) || []).length;
      if (n) fautifs.push(`${f.split(/[\\/]/).slice(-2).join("/")} ×${n}`);
    }
    expect(fautifs, "toast(String(e.message || e)) sans type « err »").toEqual([]);
  });

  //  16.10.2026, à la fonte (formule de L13 : « un témoin positif qui compte
  //  une forme interdit de la rendre meilleure ») — LE COMPTE DEVIENT LA
  //  PROPRIÉTÉ. Le « ≥ 10 » rougissait quand L13 remplaçait un try global
  //  par un try par élément (10 → 9 littéraux, le refus TOUJOURS rouge et
  //  dit). Ce que la clause n°437 exige n'est pas un nombre d'occurrences :
  //  c'est qu'AUCUN catch de ce fichier ne peigne un échec en neutre. Le
  //  témoin le mesure désormais directement, et la forme réparée reste
  //  exigée PRÉSENTE (au moins une fois) pour que le fichier ne puisse pas
  //  passer vert en perdant tous ses refus parlants.
  it("témoin positif : StatistikBereich.jsx porte la forme réparée, et AUCUN catch n'y peint un échec en neutre", () => {
    const t = readFileSync(join(RACINE, "statistik", "components", "StatistikBereich.jsx"), "utf8");
    expect((t.match(/toast\(String\(e\.message \|\| e\), "err"\)/g) || []).length,
      "la forme réparée a disparu du fichier").toBeGreaterThanOrEqual(1);
    //  Un toast à UN argument dans un catch = un échec peint comme un succès
    //  (le paramètre par défaut le fait entrer type "ok" : même fond, 2600 ms).
    const neutres = [];
    const re = /catch[^\n]*\{(?:[^{}]|\{[^{}]*\})*?toast\(([^\n]*)/g;
    let m;
    while ((m = re.exec(t)) !== null) {
      const args = m[1];
      if (!/"(err|warn)"/.test(args)) neutres.push(args.slice(0, 60));
    }
    expect(neutres, "un catch peint un échec en neutre — ajouter \"err\"").toEqual([]);
  });
});
