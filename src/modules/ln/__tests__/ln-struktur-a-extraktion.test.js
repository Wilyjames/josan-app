// ============================================================
//  M9 (03.12) LN-STRUKTUR A — l'extraction neutre (ordre de la propriétaire via M3 : « Le module LN est trop touffu…
//  mieux structuré »). EintragCard et BoxCard sortent de LnManagementView, TELLES QUELLES, dans EintragKarte.jsx et
//  BoxKarte.jsx ; la vue les appelle comme avant, en leur passant son état (`ctx`).
//   ① la vue d'avant A se reconstruit À L'OCTET depuis les trois fichiers (md5 de la vue de 1d9ad69c55 / 5ae245d3bc) :
//      aucune ligne des deux cartes n'a bougé, aucun import n'a changé hors ceux que les cartes ont emportés ;
//   ② les cartes ne portent aucun hook (fonctions de rendu, appelées pendant le rendu de la vue : même arbre React) ;
//   ③ la vue les appelle avec TOUT ce que leur corps lit de son état (rien d'oublié : une variable manquante serait
//      `undefined` au clic) — la liste du `ctx` = la liste destructurée par la carte.
//  Le rendu identique (HTML statique d'hier = d'aujourd'hui) a été mesuré à l'extraction : 60 cas (5 rôles × 3 états LN ×
//  4 cibles d'ouverture), tous égaux ; les bancs de rendu de la vue (agenten-bau7, r35-n1, b06, …) le tiennent ensuite.
// ============================================================
import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { lmvDateien, lmvVorA } from "./_ln-struktur-a.js";

const md5 = (s) => createHash("md5").update(s, "utf8").digest("hex");
const VOR_A_MD5 = "51ab29cb68927818003ad03c7eeaa4ca";   // git show 1d9ad69c55:src/modules/ln/components/LnManagementView.jsx | md5sum

describe("LN-STRUKTUR A · extraction neutre", () => {
  it("① la vue d'avant A, reconstruite des trois fichiers, est celle de 1d9ad69c55 à l'octet", () => {
    const v = lmvVorA();
    expect(md5(v)).toBe(VOR_A_MD5);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("② les cartes ne portent aucun hook ; une seule fonction exportée chacune, aucun défaut", () => {
    const { eintrag, box } = lmvDateien();
    for (const [n, s, f] of [["EintragKarte", eintrag, "eintragKarte"], ["BoxKarte", box, "boxKarte"]]) {
      expect(s, n).not.toMatch(/\buse[A-Z]\w*\(/);
      expect(s.match(/^export /gm), n).toEqual(["export "]);
      expect(s, n).toContain(`export function ${f}(`);
      expect(s, n).not.toContain("export default");
    }
  });
  it("③ la vue passe à chaque carte exactement ce que la carte lit (ctx = destructuration)", () => {
    const { vue, eintrag, box } = lmvDateien();
    const liste = (t) => t.split(",").map((x) => x.trim()).filter(Boolean).sort();
    for (const [karte, fn, arg] of [[eintrag, "eintragKarte", "e"], [box, "boxKarte", "box"]]) {
      const gelesen = liste(karte.match(/const \{ ([^}]*) \} = ctx;/)[1]);
      const aufruf = vue.match(new RegExp(`\\(${arg}(?:, kompakt = false)?\\) => ${fn}\\(${arg}, \\{ ([^}]*) \\}\\)`));   // C-2 : BoxCard prend `kompakt` (Fehlend sous AN), passé dans ctx comme le reste
      expect(aufruf, fn).toBeTruthy();
      expect(liste(aufruf[1]), fn).toEqual(gelesen);
      expect(gelesen.length, fn).toBeGreaterThan(50);
    }
    expect(vue).toContain("const EintragCard = (e) => eintragKarte(e, {");
    expect(vue).toContain("const BoxCard = (box, kompakt = false) => boxKarte(box, {");   // C-2 (ln:struktur_1203) ; d'avant C : lmvVorC
  });
});
