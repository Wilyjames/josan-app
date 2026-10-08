// ============================================================
//  14.08 · DÉFAUT n°141 — « AUTOMATISCH », SANS DIRE PAR QUI.
//
//  Mesuré au TEST 42, en production. Quatre `P-TEST40-Kegel` sortis du lager
//  par QR vers `T12-A`, porteur `T4-MA-STORNO`. Puis, dans
//  Material → « Woche (bearbeiten) », une ligne matériel ajoutée sur T12-A :
//
//      MATERIAL          MENGE   STATUS                          STANDORT
//      (vide)                    Automatisch: nicht im Bestand
//      P-TEST40-Kegel            Automatisch: bei Mitarbeiter    ← le QR parle
//
//  Le statut automatique BASCULE dès la saisie du nom : la ligne du plan lit
//  le mouvement QR, sans qu'on ait touché au statut. C'est exactement la
//  synchronisation que le TEST 42 demande, et elle marche.
//
//  MAIS L'ÉCRAN NE DIT PAS QUE C'EST LE QR QUI PARLE. Le Wochenplan, lui, le
//  dit depuis toujours — `App.jsx:2938` affiche « QR · bei Mitarbeiter » sous
//  le sélecteur. Deux écrans, le MÊME réglage, une seule provenance affichée.
//
//  Pourquoi cela compte : « l'app a deviné » et « quelqu'un a physiquement
//  scanné ce matériel » ne se corrigent pas de la même main. Un Disponent qui
//  lit « Automatisch: bei Mitarbeiter » peut croire à une heuristique et poser
//  un statut par-dessus — alors qu'il écrase un fait enregistré sur le terrain.
//
//  Famille (ii) : la valeur est lue et affichée, mais sa PROVENANCE ne l'est
//  qu'à un seul des deux endroits qui la montrent.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

/** Les deux blocs qui portent un sélecteur de statut matériel. */
const SELECTEURS = APP.split("\n").reduce((acc, l, i) => {
  if (/<option value="">\{tt\("Automatisch"\)\}: \{tt\(auto\.status\)\}<\/option>/.test(l)) acc.push(i);
  return acc;
}, []);

describe("n°141 · les deux écrans disent la même chose", () => {
  it("① il y a bien DEUX sélecteurs de statut matériel", () => {
    // Wochenplan (Kasten) et Material → Woche (bearbeiten).
    expect(SELECTEURS.length, "deux écrans montrent ce réglage").toBe(2);
  });

  it("② chacun affiche la provenance « QR · … » quand aucun statut n'est posé", () => {
    const lignes = APP.split("\n");
    for (const i of SELECTEURS) {
      const voisinage = lignes.slice(i, i + 3).join("\n");
      expect(voisinage, `le sélecteur ligne ${i + 1} doit dire d'où vient le statut`)
        .toMatch(/\{!m\.status&&<span className="fns">\{tt\("QR ·"\)\} \{tt\(auto\.status\)\}<\/span>\}/);
    }
  });

  it("③ la mention est CONDITIONNÉE à l'absence de statut manuel", () => {
    // Une fois qu'un humain a tranché, ce n'est plus le QR qui parle : la
    // mention doit disparaître, sinon elle ment sur la source.
    const n = (APP.match(/\{!m\.status&&<span className="fns">\{tt\("QR ·"\)\}/g) || []).length;
    expect(n, "une mention par sélecteur, jamais inconditionnelle").toBe(2);
  });

  it("④ aucune nouvelle chaîne : « QR · » existait déjà (I6 sans dette)", () => {
    // La correction réutilise la clé du Wochenplan — rien à traduire.
    expect(APP).toMatch(/tt\("QR ·"\)/);
  });
});

describe("n°141 · ce que la ligne du plan lit vraiment", () => {
  it("⑤ le statut automatique vient de `auto`, pas d'une saisie", () => {
    // `auto.status` est calculé depuis les mouvements ; `m.status` est le
    // choix humain. L'option par défaut montre le premier, la valeur
    // sélectionnée porte le second.
    // 08.10.2026 · Wortlaut 459 : la liste native est devenue <JosanWahl>, meme valeur.
    expect(APP).toMatch(/<(?:select|JosanWahl) className="inp cell" value=\{m\.status\|\|""\}/);
    expect(APP).toMatch(/\{tt\("Automatisch"\)\}: \{tt\(auto\.status\)\}/);
  });

  it("⑥ le Standort suit la même logique — placeholder automatique", () => {
    // Même principe sur l'emplacement : ce que le QR sait s'affiche en
    // filigrane tant que personne n'a écrit par-dessus.
    expect(APP).toMatch(/placeholder=\{auto\.standort\|\|tt\("Standort"\)\}/);
  });
});
