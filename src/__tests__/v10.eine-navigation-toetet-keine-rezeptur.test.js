// ============================================================
//  V10 · UNE NAVIGATION NE TUE PLUS UNE RECETTE.
//
//  12.09.2026, ordre de le propriétaire : « repare deja toi meme ces erreur..rend les
//  vert ».
//
//  CE QUE LA MESURE A TROUVÉ. Au rejeu des 28 et 29.09, une seule phrase revient
//  seize fois dans le registre de preuve : « Execution context was destroyed,
//  most likely because of a navigation ». Un FAIL et quinze BLOCKED, sur quatre
//  voies (kraftstoff, fahrgemeinschaft, verwaltung, material). Toujours le même
//  mécanisme : une recette recharge la page, l'app redémarre et redirige, et
//  l'un des `page.evaluate` lancés pendant ce redémarrage meurt avec son
//  contexte. L'exception remonte jusqu'au `catch` de `probe.joue`, la recette
//  s'arrête entière, et le balayage inscrit BLOCKED tout ce qu'elle n'avait pas
//  encore jugé. Un instant de navigation coûte une journée de voie.
//
//  POURQUOI C'EST GRAVE. Ce n'est pas un défaut de l'app : l'app a navigué,
//  c'est ce qu'on lui demandait. C'est l'instrument qui confond « la page s'en
//  va » avec « la mesure a échoué ». Et la facture est indirecte, donc invisible
//  au premier regard : le rouge qu'on lit n'est pas celui qu'on a causé, il est
//  quinze rangs plus loin, sur des gestes que personne n'a joués.
//
//  CE QUE CE BANC TIENT. Que la reprise existe, qu'elle soit BORNÉE, qu'elle ne
//  couvre que la mort du contexte et jamais une vraie erreur d'assertion, et
//  qu'elle ne soit JAMAIS silencieuse — un vert obtenu après reprise doit se
//  lire comme tel sur la ligne de la sonde.
// ============================================================
import { describe, it, expect } from "vitest";
import { kontextUeberleben, kontextTot } from "../../scripts/v10/schirm/kontext-ueberleben.mjs";

/** Une page de comptoir : son evaluate échoue les `n` premières fois avec la
 *  phrase donnée, puis rend `valeur`. `appels` compte tout. */
function fausePage(n, phrase, valeur = "rendu") {
  const p = {
    appels: 0,
    readyStates: 0,
    evaluate: async (fn) => {
      // la sonde de repos (`document.readyState`) ne compte pas comme un appel utile
      if (String(fn).includes("readyState")) { p.readyStates++; return "complete"; }
      p.appels++;
      if (p.appels <= n) throw new Error(phrase);
      return valeur;
    },
  };
  return p;
}
const ligneNeuve = () => ({ mesures: {} });
const sansAttente = { schlafen: async () => {}, ruhe_s: 0.05, pause_ms: 0 };

describe("la phrase qui dit que la page s'en est allée", () => {
  it("reconnaît les trois formes que Chrome emploie", () => {
    expect(kontextTot(new Error("Execution context was destroyed, most likely because of a navigation."))).toBe(true);
    expect(kontextTot(new Error("Cannot find context with specified id"))).toBe(true);
    expect(kontextTot(new Error("Execution context is not available"))).toBe(true);
  });
  it("ne prend PAS un navigateur mort pour une navigation : rejouer n'y changerait rien", () => {
    expect(kontextTot(new Error("Target closed"))).toBe(false);
    expect(kontextTot(new Error("Session closed. Most likely the page has been closed."))).toBe(false);
    expect(kontextTot(new Error("Navigation timeout of 30000 ms exceeded"))).toBe(false);
  });
  it("ne prend pas une assertion fausse pour une navigation", () => {
    expect(kontextTot(new Error("le bouton « 📷 Scannen » est introuvable"))).toBe(false);
    expect(kontextTot(null)).toBe(false);
  });
});

describe("la reprise", () => {
  it("rend la valeur quand la page revient à elle après une navigation", async () => {
    const page = fausePage(1, "Execution context was destroyed, most likely because of a navigation.");
    const ligne = ligneNeuve();
    kontextUeberleben(page, ligne, sansAttente);
    await expect(page.evaluate(() => 1)).resolves.toBe("rendu");
    expect(page.appels).toBe(2);
  });

  it("survit à deux navigations d'affilée, pas à trois", async () => {
    const deux = fausePage(2, "Execution context was destroyed, most likely because of a navigation.");
    kontextUeberleben(deux, ligneNeuve(), sansAttente);
    await expect(deux.evaluate(() => 1)).resolves.toBe("rendu");

    const trois = fausePage(3, "Execution context was destroyed, most likely because of a navigation.");
    kontextUeberleben(trois, ligneNeuve(), sansAttente);
    await expect(trois.evaluate(() => 1)).rejects.toThrow(/Execution context was destroyed/);
    // bornée : trois appels, pas une boucle sans fin
    expect(trois.appels).toBe(3);
  });

  it("ne rejoue JAMAIS une vraie erreur : elle remonte du premier coup", async () => {
    const page = fausePage(1, "aucune ligne M11 Sarah Collins à 35 € ne porte le statut « Abgezogen »");
    kontextUeberleben(page, ligneNeuve(), sansAttente);
    await expect(page.evaluate(() => 1)).rejects.toThrow(/Abgezogen/);
    expect(page.appels).toBe(1);
  });

  it("ne rejoue pas non plus un navigateur mort", async () => {
    const page = fausePage(1, "Target closed");
    kontextUeberleben(page, ligneNeuve(), sansAttente);
    await expect(page.evaluate(() => 1)).rejects.toThrow(/Target closed/);
    expect(page.appels).toBe(1);
  });

  it("n'est jamais silencieuse : chaque reprise s'inscrit sur la ligne de la sonde", async () => {
    const page = fausePage(2, "Execution context was destroyed, most likely because of a navigation.");
    const ligne = ligneNeuve();
    kontextUeberleben(page, ligne, sansAttente);
    await page.evaluate(() => 1);
    expect(ligne.mesures.kontext_zerstoert).toBe(2);
  });

  it("ne compte rien quand rien n'est arrivé — un vert franc reste un vert franc", async () => {
    const page = fausePage(0, "");
    const ligne = ligneNeuve();
    kontextUeberleben(page, ligne, sansAttente);
    await page.evaluate(() => 1);
    expect(ligne.mesures.kontext_zerstoert).toBeUndefined();
    expect(page.appels).toBe(1);
  });

  it("attend que la page soit revenue à elle avant de rejouer, au lieu de rejouer tout de suite", async () => {
    const page = fausePage(1, "Execution context was destroyed, most likely because of a navigation.");
    kontextUeberleben(page, ligneNeuve(), sansAttente);
    await page.evaluate(() => 1);
    expect(page.readyStates).toBeGreaterThan(0);
  });

  it("transmet les arguments de la recette intacts — 4711 evaluate en dépendent", async () => {
    const vus = [];
    const page = { evaluate: async (fn, ...a) => { vus.push(a); return fn(...a); } };
    kontextUeberleben(page, ligneNeuve(), sansAttente);
    await expect(page.evaluate((a, b) => a + b, 2, 40)).resolves.toBe(42);
    expect(vus).toEqual([[2, 40]]);
  });

  it("encaisse une ligne sans mesures plutôt que de tuer la recette qu'elle protège", async () => {
    const page = fausePage(1, "Execution context was destroyed, most likely because of a navigation.");
    kontextUeberleben(page, null, sansAttente);
    await expect(page.evaluate(() => 1)).resolves.toBe("rendu");
  });
});
