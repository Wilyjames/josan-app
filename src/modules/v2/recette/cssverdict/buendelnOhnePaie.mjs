// ============================================================
//  VERDICT CSS R2 (19.12, COORD2 10:40Z) · assemblage Chromium SANS LIRE la paie.
//  Même assemblage que mod-gemeinsam-1111/_chromium.js#buendeln (rolldown, iife, css vide, actifs Vite vides), plus un
//  plugin qui intercepte AVANT tout chargement chaque import dont le chemin est un nom de paie : le module devient une
//  attrape par nom (paieNamen.json : les noms que le code hors paie importe), jamais lu par rolldown.
//  Valeurs neutres : default → composant/fonction vide ; CONSTANTE → [] gelé ; feuille de style de paie → "" ; sinon () => [] (liste vide : la forme la plus courante, cf. weekEinsaetze).
//  Un vert prouve l'écran V2 avec une paie neutre, pas un calcul de paie.
// ============================================================
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import { einSkript } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { istPaie } from "./paieNamen.mjs";
import NAMEN from "./paieNamen.json" with { type: "json" };

const ENDUNGEN = [".js", ".jsx", ".mjs"];
const schluessel = (abs) => { const r = path.relative(process.cwd(), abs).split("\\").join("/"); return r; };
function namenFuer(abs) {
  const k = schluessel(abs);
  for (const e of ["", ...ENDUNGEN]) { const n = NAMEN[k + e] || NAMEN[k.replace(/\.(m?js|jsx)$/, "") + e]; if (n) return n; }
  return [];
}
export const ZAEHLER = { attrapen: new Set() };
export const paieAttrape = {
  name: "paie-attrape",
  resolveId(src, von) {
    if (!von || !src.startsWith(".")) return null;
    const roh = path.normalize(path.join(path.dirname(von.replace(/^\0/, "")), src));
    if (!istPaie(roh)) return null;
    const abs = /\.(m?js|jsx)$/.test(roh) ? roh : roh + ".js";
    ZAEHLER.attrapen.add(schluessel(abs));
    return "\0paie:" + abs;
  },
  load(id) {
    if (!id.startsWith("\0paie:")) return null;
    const abs = id.slice(6);
    const stil = /styles\/refonte\//.test(abs.split("\\").join("/"));
    const zeilen = namenFuer(abs).map((n) => (n === "default" ? "export default function PaieAttrape() { return null; }"
      : stil ? `export const ${n} = "";` : /^[A-Z][A-Z0-9_]*$/.test(n) ? `export const ${n} = Object.freeze([]);` : `export const ${n} = () => [];`));
    return { code: zeilen.join("\n") || "export {};", moduleType: "js" };
  },
};

export async function buendelnOhnePaie(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".css-verdict-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [paieAttrape, { name: "css-leer", load(id) { return /\.css$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) }, ...zusatz],
      logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
