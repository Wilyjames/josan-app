// ============================================================
//  PLANSPIEL-3 · VISUEL 1219 + A62 — le banc du téléphone, dans Chromium, sur la scène de l'audit (carte prod + clés de 01:40).
//   ① A62 : un VRAI clic souris sur le corps peint de chaque lieu ouvre CE lieu, jamais le voisin (390 et 1280) ; et AUCUNE
//      maison de la ville au toit visible ne se fait voler le clic par un lieu voisin (prod c9992ec3b3 : 44 à 390, 50 à 1280) ;
//   ② clé fix:planspiel_texte_1219 AN, chefin 360 et 1280, clair et sombre (scripts/planspiel-1219/visuel-390.mjs) :
//      0 défilement de la page, 0 doublon ni nom interne, 0 texte < 12 px, 0 cible tactile < 44 px, 0 contraste < 4,5:1,
//      0 débordement HTML. Restent permis : une étiquette estompée du fond rognée par le BORD du cadre de la ville
//      (la carte continue au-delà) et le frôlement de deux étiquettes de relation.
//  Lent (deux serveurs vite, ~6 min) : un fichier à la fois, --maxWorkers=1.
// ============================================================
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const lauf = (args) => execFileSync(process.execPath, args, { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 900000 });

describe("VISUEL 1219 · le Planspiel au téléphone", () => {
  it("① A62 : le clic sur chaque lieu ouvre ce lieu (390, 1280)", () => {
    const out = lauf(["scripts/planspiel-1219/klick-1219.mjs", "--json"]);
    const j = JSON.parse(out.split("\n").find((l) => l.startsWith("KLICK-JSON ")).slice(11));
    for (const [b, z] of Object.entries(j.breiten)) {
      expect(z.filter((x) => x.ergebnis === "ok").length, `${b} : lieux cliqués`).toBeGreaterThan(30);
      expect(z.filter((x) => x.ergebnis === "VOISIN" || x.ergebnis === "rien").map((x) => `${x.id} → ${x.offen || "rien"}`), `${b}`).toEqual([]);
      expect(z.reduce((m, x) => m + (x.voisin || 0), 0), `${b} : points peints qui touchent un voisin`).toBe(0);
      const h = j.haeuser[b];
      expect(h.sicht, `${b} : maisons au toit visible`).toBeGreaterThan(500);
      expect(h.gestohlen, `${b} : clics de maison volés ${JSON.stringify(h.wer)}`).toBe(0);
    }
  }, 1200000);

  it("② texte, tailles, cibles, contraste, débordements (clé AN, chefin 360/1280, clair et sombre)", () => {
    const aus = fs.mkdtempSync(path.join(os.tmpdir(), "visuel-1219-"));
    lauf(["scripts/planspiel-1219/visuel-390.mjs", "--profile=chefin", "--breiten=360,1280", "--fix", "--ohne-bilder", "--kein-bericht", `--aus=${aus}`]);
    const b = JSON.parse(fs.readFileSync(path.join(aus, "befunde.json"), "utf8"));
    expect(b.fremd || [], "aucun hôte réel").toEqual([]);
    expect(b.fehler || [], "aucune erreur de page").toEqual([]);
    const schlecht = [];
    for (const s of b.zustaende) for (const x of s.befunde) {
      const rand = x.art === "debordement" && x.mal === "étiquette coupée (bord de la ville)";
      const svgNah = x.art === "chevauchement" && /^svg text/.test(String(x.wo || ""));
      if (!rand && !svgNah) schlecht.push(`${s.breite} ${s.thema} ${s.vue} · ${x.art} · ${String(x.wo || "").slice(-60)} · ${String(x.text || x.treffer || "").slice(0, 40)}`);
    }
    expect(schlecht).toEqual([]);
  }, 1200000);
});
