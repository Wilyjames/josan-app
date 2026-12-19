// ============================================================
//  ATTRAPE DE PAIE · plugin vite (PLANSPIEL-2, 19.12.2026) — pour un banc navigateur (createServer) : tout id de paie
//  est servi par un module GÉNÉRÉ depuis ses noms (noms.mjs), avant que vite ne lise le fichier. Aucune lecture de paie.
//  Usage : createServer({ …, plugins: [paieAttrappe()] })  — ou vitest : vitest.config.mjs l'ajoute aux bancs qui
//  démarrent leur propre serveur ? NON (createServer y lit sa propre config) : passer le plugin dans le banc lui-même.
// ============================================================
import { paieNamen, bouchonModul, istPaie, WURZEL } from "./noms.mjs";
import path from "node:path";

export const unbekannt = new Set();

export function paieAttrappe({ wurzel = WURZEL } = {}) {
  let tabelle = null;
  return {
    name: "paie-attrappe",
    enforce: "pre",
    load(id) {
      const p = String(id).split("?")[0];
      if (!istPaie(p)) return null;
      if (!tabelle) tabelle = paieNamen({ wurzel });
      const rel = path.relative(wurzel, p).split(path.sep).join("/");
      const e = tabelle.get(rel);
      if (!e) unbekannt.add(rel);
      return bouchonModul(e);
    },
  };
}
