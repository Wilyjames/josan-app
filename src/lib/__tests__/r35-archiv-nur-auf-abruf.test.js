// ============================================================
//  R3.5 · 28.10.2026 (perf (2), coordination) — L'ARCHIVE DU JOURNAL
//  (`state:eventlog_archiv*`, Prod : jusqu'à 5,4 Mo PAR JOUR) N'EST JAMAIS LUE
//  AU DÉMARRAGE : seulement à la demande.
//  Mesuré (boot-bank, monde en taille Prod : 3 jours d'archive à 5 Mo,
//  16 profils, 1er et 2e démarrage, avant ET après 3.5) : aucune lecture de
//  l'archive jusqu'au repos. Ce garde fige l'inventaire des lecteurs pour que
//  cela le reste : un nouvel appelant doit être une vue ouverte à la demande.
//   ① les lecteurs de l'archive ne sont appelés que depuis les modules
//     listés (vue Verlauf, Dokumentation, carte d'expérience, marque de
//     rectification — toutes ouvertes à la demande) ;
//   ② la coque (App.jsx) n'en importe aucun.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";

const LESER = /\b(verlaufArchiv|verlaufArchivGezielt|richtigstellungenMitArchiv|richtigstellungsArchivGezielt|archivTranchenKv|verlaufArchivKv)\s*\(/;
const ERLAUBT = new Set([
  "src/lib/verlauf.js",
  "src/modules/verlauf/components/VerlaufView.jsx",
  "src/modules/dokumentation/repository.js",
  "src/lib/erfahrung/lesen.js",
  "src/components/RichtigstellungMarke.jsx",
]);

function dateien(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") dateien(p, out); }
    else if (/\.(js|jsx)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(p);
  }
  return out;
}

describe("R3.5 · l'archive du journal, seulement à la demande", () => {
  it("① les lecteurs de l'archive : inventaire fermé", () => {
    const root = process.cwd();
    const gefunden = dateien(path.join(root, "src")).map((f) => path.relative(root, f).split(path.sep).join("/"))
      .filter((f) => LESER.test(fs.readFileSync(path.join(root, f), "utf8")));
    expect(gefunden.filter((f) => !ERLAUBT.has(f)), "nouvel appelant de l'archive : vue à la demande ?").toEqual([]);
    expect(gefunden.length).toBeGreaterThanOrEqual(4);
  });

  it("② la coque n'importe aucun lecteur de l'archive", () => {
    const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).not.toMatch(LESER);
    expect(APP).not.toMatch(/eventlog_archiv_tag_/);
  });
});
