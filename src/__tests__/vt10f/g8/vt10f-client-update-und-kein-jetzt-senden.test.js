// ============================================================
//  VT10F · DEUX MOTS DE PROPRIETAIRE (10.09.2026, 02 h 30), FIGÉS EN BANC.
//
//  « l'application doit pouvoir s'actualiser sans demander l'avis d'un
//    utilisateur » — cahier §11 CLIENT-UPDATE : la nouvelle version est
//    reconnue et prise SANS geste (sw.js `skipWaiting` + `clients.claim`,
//    main.jsx interroge le SW toutes les 60 s et à chaque retour au premier
//    plan). Plus de bannière « Neue Version », plus de bouton à cliquer.
//  « je ne veux plus non plus du Jetzt senden » — le rejeu de la file hors
//    ligne est AUTOMATIQUE (OfflineLeiste `automatischSenden`, 10 s) ; le
//    bouton a disparu le 09.09, et il ne doit pas revenir.
//
//  Ce banc LIT le code (comme les bancs S41/S88 du dépôt) : le fait est dans
//  la source, il se relit sans navigateur.
// ============================================================
import process from "node:process";
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, existsSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";

const RACINE = process.cwd();
const lire = (p) => readFileSync(join(RACINE, p), "utf8");
const composants = (dir, acc = []) => {
  for (const f of readdirSync(join(RACINE, dir))) {
    const p = `${dir}/${f}`;
    if (statSync(join(RACINE, p)).isDirectory()) { if (!/__tests__|node_modules/.test(f)) composants(p, acc); }
    else if (/\.(jsx|js)$/.test(f) && !/i18n\.auto\.js$|\.test\./.test(f)) acc.push(p);
  }
  return acc;
};

describe("VT10F · §11 CLIENT-UPDATE — la nouvelle version se prend sans demander", () => {
  const sw = lire("public/sw.js");
  const main = lire("src/main.jsx");

  it("le service worker prend la main de lui-même (skipWaiting + clients.claim)", () => {
    expect(sw).toMatch(/self\.skipWaiting\(\)/);
    expect(sw).toMatch(/self\.clients\.claim\(\)/);
  });

  it("l'app interroge le service worker toute seule : au chargement, toutes les 60 s, et au retour au premier plan", () => {
    expect(main).toMatch(/navigator\.serviceWorker\.register\("\/sw\.js"\)/);
    expect(main).toMatch(/reg\.update\(\)/);
    expect(main).toMatch(/setInterval\(pruefen, 60_000\)/);
    expect(main).toMatch(/visibilitychange/);
  });

  it("aucune bannière « Neue Version » ni bouton d'accord : le composant est parti le 06.09 et ne revient pas", () => {
    expect(existsSync(join(RACINE, "src/modules/pwa/components/NeueVersionBanner.jsx"))).toBe(false);
    for (const p of composants("src")) {
      const t = lire(p);
      expect(t, `${p} demande un avis pour se mettre à jour`).not.toMatch(/Jetzt aktualisieren|Neue Version verfügbar — jetzt|window\.confirm\([^)]*(Version|Update)/);
    }
  });
});

describe("VT10F · plus de « Jetzt senden » — le rejeu hors ligne est automatique", () => {
  it("aucun composant ne rend un bouton « Jetzt senden » (seul le dictionnaire i18n garde l'entrée morte)", () => {
    for (const p of composants("src")) {
      const t = lire(p).replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");   // hors commentaires
      expect(t, `${p} rend encore « Jetzt senden »`).not.toMatch(/tt\(\s*["'`]Jetzt senden["'`]\s*\)|>\s*Jetzt senden\s*</);
    }
  });

  it("OfflineLeiste rejoue seule, toutes les 10 s, et lit le motif d'arrêt (S41)", () => {
    const leiste = lire("src/components/OfflineLeiste.jsx");
    expect(leiste).toMatch(/const automatischSenden = async \(\) => \{/);
    expect(leiste).toMatch(/setInterval\(automatischSenden, 10000\)/);
    expect(leiste).toContain("setNichtGesendet(sitzungTotBeimGeste(r))");
  });
});
