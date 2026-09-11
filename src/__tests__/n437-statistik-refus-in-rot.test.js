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
import { readFileSync, readdirSync, statSync } from "node:fs";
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

  it("témoin positif : StatistikBereich.jsx porte la forme réparée, avec « err », au moins dix fois", () => {
    const t = readFileSync(join(RACINE, "statistik", "components", "StatistikBereich.jsx"), "utf8");
    const n = (t.match(/toast\(String\(e\.message \|\| e\), "err"\)/g) || []).length;
    expect(n).toBeGreaterThanOrEqual(10);
  });
});
