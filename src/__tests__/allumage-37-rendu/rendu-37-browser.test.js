// ============================================================
//  M1.allumage (13.11.2026, ordre M1 09:36Z) — BANC NAVIGATEUR : LE RENDU DES ÉCRANS ALLUMÉS AU TRAIN 37.
//  Un « it » par clé (301…329, sauf 315 exclue et 334 sans fiche). Chromium + build de prod local + monde PGlite ;
//  aucun réseau hors 127.0.0.1. DONNÉES INVENTÉES. À jouer sous le lanceur-piège, dans un arbre qui porte la garde,
//  sur la tête du 37 (b003a4f881). Leçon du matin (hotfix a69cbcb7ff) : cartes de la Lage allumées sans polster.
//  Règle : chaque écran sous EIN n'ajoute AUCUN bouton natif gris, AUCUN texte collé au bord d'une carte, AUCUN
//  focus invisible par rapport à AUS ; l'élément neuf de la clé, lui, n'en porte aucun ; 0 sortie ; 0 erreur console
//  neuve. Une clé rouge ne s'allume pas.
//  Captures et JSON : $BANK_TMP/rendu-37-bilder, $BANK_TMP/rendu-37-ergebnis.json.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "rendu-37-dist");
const BILDER = path.join(TMP, "rendu-37-bilder");
const SKRIPT = path.join("src", "__tests__", "allumage-37-rendu", "rendu-37.mjs");
const lauf = (args) => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 1700000, maxBuffer: 1 << 26 });
  return JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
let aus, ein;
beforeAll(() => { aus = lauf(["--neu-bauen"]); ein = lauf(["--ein"]); }, 3600000);
afterAll(() => { try { fs.writeFileSync(path.join(TMP, "rendu-37-ergebnis.json"), JSON.stringify({ aus, ein }, null, 1)); } catch { /* rapport seul */ } });

const neu = (e = [], a = []) => e.filter((x) => !a.includes(x));
const finde = (r, nr) => (r.schirme || []).find((s) => s.nr === nr) || { nr, fehler: "absent du rapport" };

// nr → [sens de l'élément propre : true = apparaît sous EIN, false = disparaît sous EIN, null = pas d'élément jugé]
const FAELLE = {
  "301": true, "302": true, "303": true, "305": null, "306": null, "307": null, "308": null, "309": null, "310": null,
  "312": true, "313": true, "313-verbandbuch": true, "314": true, "318": null, "321": false, "324": true,
  "326": false, "327": null, "328": null, "329": false,
};

describe("le monde EIN porte les clés du 37 à leur valeur exacte", () => {
  it("28 clés posées (an / ein) sous EIN", () => { expect(ein.read_from_schluessel).toBe(28); });
});

describe("rendu sous EIN, écran par écran (comparé à AUS, même monde)", () => {
  for (const [nr, sinn] of Object.entries(FAELLE)) {
    it(`${nr} : l'écran s'ouvre, stylé, sans bouton natif, sans texte collé, focus visible, 0 sortie`, () => {
      const e = finde(ein, nr); const a = finde(aus, nr);
      expect(e.fehler, `EIN ${nr}`).toBeUndefined();
      expect(e.navigiert, `menu/onglet de ${nr}`).toBe(true);
      expect(e.wurzel, `racine de ${nr} (${(e.schritte || []).join(", ")})`).toBe(true);
      expect(e.fremd, "requêtes sortantes").toEqual([]);
      expect(neu(e.konsole, a.konsole), "erreurs console neuves sous EIN").toEqual([]);
      expect(neu(e.mass.kahl, a.mass && a.mass.kahl), "boutons natifs gris neufs").toEqual([]);
      expect(neu(e.mass.kleber, a.mass && a.mass.kleber), "textes collés au bord neufs").toEqual([]);
      expect(neu(e.fokus, a.fokus), "focus invisible neuf").toEqual([]);
      if (sinn === true) {
        expect(e.zeichen, `élément de ${nr} sous EIN`).toBeGreaterThan(0);
        expect(e.zeichenMass.kahl, "bouton natif dans l'élément neuf").toEqual([]);
        expect(e.zeichenMass.kleber, "texte collé dans l'élément neuf").toEqual([]);
      }
      if (sinn === false) expect(e.zeichen, `geste retiré de ${nr} sous EIN`).toBe(0);
      if (e.danach) {
        expect(e.danach.wurzel, `écran suivant de ${nr}`).toBe(true);
        expect(e.danach.mass.kahl).toEqual([]);
        expect(e.danach.mass.kleber).toEqual([]);
        expect(e.danach.fokus).toEqual([]);
      }
    });
  }
});
