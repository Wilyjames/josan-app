// ============================================================
//  anrufen-glocke · b3-1 (relecture du tour 3) — LA GARDE DU SYMBOL.
//
//  La clé du Melder vit sous un Symbol (ANRUFEN_MA). Le partage structurel
//  de React Query (replaceEqualDeep, Object.keys) la perd ; `glockeTeilen`
//  (hooks.js) la recopie, et `setQueryDefaults(["notifications"])` la pose en
//  défaut. MAIS une option EXPLICITE d'un lecteur l'emporte sur ce défaut : un
//  futur `useQuery({ queryKey: ["notifications", …], structuralSharing: true })`
//  (ou une fonction maison) ferait disparaître le bouton « 📞 … anrufen » sans
//  qu'aucun banc existant ne rougisse.
//
//  Ce banc lit tout src/ (hors bancs) : tout objet qui porte une queryKey
//  ["notifications", …] ET une option structuralSharing doit la régler sur
//  `glockeTeilen` ; un seul setQueryDefaults(["notifications"]) existe, celui
//  de hooks.js. Le détecteur est éprouvé sur des cas fabriqués (①).
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const SRC = path.join(RACINE, "src");
function dateien(d) {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return e.name === "__tests__" || e.name === "node_modules" ? [] : dateien(p);
    return /\.(jsx?|mjs|tsx?)$/.test(e.name) && !/\.test\./.test(e.name) ? [p] : [];
  });
}

/** Les verstösse d'un texte : une option structuralSharing dans un objet qui lit ["notifications", …]
 *  sans valoir glockeTeilen ; tout setQueryDefaults(["notifications" …]) hors de hooks.js. */
function verstoesse(text, datei = "x.js") {
  const out = [];
  const zeilen = text.split("\n");
  zeilen.forEach((l, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(l)) return;   // un commentaire n'est pas une option
    const m = /structuralSharing\s*:\s*([^,}\n]+)/.exec(l.replace(/\/\/.*$/, ""));
    if (!m) return;
    //  l'objet qui l'entoure : on remonte jusqu'à 25 lignes et descend de 10, bornés par la ligne qui ouvre un appel
    const fenetre = zeilen.slice(Math.max(0, i - 25), i + 10).join("\n");
    if (!/queryKey\s*:\s*\[\s*["']notifications["']/.test(fenetre) && !/setQueryDefaults\(\s*\[\s*["']notifications["']/.test(fenetre)) return;
    if (m[1].trim() !== "glockeTeilen") out.push(`${datei}:${i + 1} structuralSharing: ${m[1].trim()}`);
  });
  zeilen.forEach((l, i) => {
    if (/setQueryDefaults\(\s*\[\s*["']notifications["']/.test(l) && !datei.endsWith(path.join("modules", "notifications", "hooks.js")))
      out.push(`${datei}:${i + 1} setQueryDefaults(["notifications"]) hors de hooks.js`);
  });
  return out;
}

describe("anrufen-glocke · b3-1 : aucun lecteur de [\"notifications\", …] ne perd le Symbol", () => {
  it("① le détecteur voit les cas fabriqués, et laisse passer glockeTeilen", () => {
    expect(verstoesse(`useQuery({\n  queryKey: ["notifications", key],\n  structuralSharing: true,\n})`)).toHaveLength(1);
    expect(verstoesse(`useQuery({ queryKey: ['notifications', 'x'], structuralSharing: (a, b) => b })`)).toHaveLength(1);
    expect(verstoesse(`useQuery({\n  queryKey: ["notifications", key],\n  structuralSharing: glockeTeilen,\n})`)).toEqual([]);
    expect(verstoesse(`useQuery({ queryKey: ["material"], structuralSharing: true })`), "une autre clé n'est pas concernée").toEqual([]);
    expect(verstoesse(`qc.setQueryDefaults(["notifications"], { gcTime: 1 })`, "src/x.js")).toHaveLength(1);
    expect(verstoesse(`//  queryKey: ["notifications", key] — structuralSharing: false (tour 2)\n * structuralSharing: true`), "un commentaire n'est pas une option").toEqual([]);
  });

  it("② src/ : zéro verstoss ; le défaut de hooks.js est bien posé, et la requête de la cloche porte glockeTeilen", () => {
    const alle = dateien(SRC).flatMap((f) => verstoesse(fs.readFileSync(f, "utf8"), f));
    expect(alle).toEqual([]);
    const hooks = fs.readFileSync(path.join(SRC, "modules", "notifications", "hooks.js"), "utf8");
    expect(hooks).toMatch(/setQueryDefaults\(\["notifications"\],\s*\{\s*structuralSharing:\s*glockeTeilen\s*\}\)/);
    expect((hooks.match(/structuralSharing:\s*glockeTeilen/g) || []).length).toBeGreaterThanOrEqual(2);
  });
});
