// Repris du parcours 004 (a/parcours-004-1111 @d89320656f, banc p004-ma-material-browser.rouge.test.js) : les cas du domaine maB3,
// VERTS depuis les corrections mod-mab3 (P004-03, 03b, 04, 05, 06, 07, 08). Les cas P004-01 et P004-02 (material/repository.js,
// lib/storage.js) restent dans le banc d'origine, à verdir par leurs domaines.
// ============================================================
//  PARCOURS 004 (11.11.2026) — Mitarbeiter · Material et Mietmaterial.
//
//  Chaque `it` est un geste réel du Mitarbeiter, dans Chromium, sur le build de
//  production (harnisch.mjs : monde PGlite de la boot-bank, réseau coupé hors
//  127.0.0.1). Aucun regex sur la source : on lit l'écran et le magasin.
//    P004-03  Une Übergabe REFUSÉE s'inscrit au Verlauf « mitgenommen » + « zurückgebracht ».
//    P004-04  « Nur teilweise … » offert pour une remise d'UNE pièce : feuille impossible (« zwischen 1 und 0 »).
//    P004-05  Feuille « Nur teilweise » : « Abgelehnt (geht zurück): 3 » pour 2 pièces quand on tape « -1 ».
//    P004-06  « QR-Code scannen » n'ouvre pas le scanner : il ouvre l'ancien écran, avec d'autres chiffres.
//    P004-07  Échap ne ferme pas une feuille (Baustellen) — bureau et clavier.
//    P004-08  Retour du navigateur depuis la fiche d'un article : on quitte Material pour le Plan.
//  Sans Chromium, le harnais rend null et les bancs se taisent (it.skipIf).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { starten, materialWelt, warten, CHROME } from "./harnisch.mjs";

let h = null;
beforeAll(async () => { h = await starten(); }, 600000);
afterAll(async () => { if (h) await h.schliessen(); }, 60000);
// Un échec laisse son onglet ouvert (le `close` final n'est pas atteint) : chaque cas repart sans onglet.
afterEach(async () => { if (h) for (const p of h.ctx.pages()) await p.close().catch(() => {}); }, 60000);

const T = 300000;
const einStueck = { id: "bw-5", artikelId: "art-horn", name: "Signalhorn", menge: 1, baustelle: "Baustelle Nord", mehr: { uebergabeArt: "depot", depotOrt: "Tor 1" } };
const verlaufZeilen = (page) => page.evaluate(() => [...document.querySelectorAll("#mt-verl .mx-row")].map((r) => r.innerText.replace(/\n+/g, " | ")));

describe("PARCOURS 004 · Mitarbeiter · Material (390 × 844)", () => {
  it.skipIf(!CHROME)("P004-03 · une Übergabe refusée n'apparaît pas « mitgenommen » / « zurückgebracht » au Verlauf", async () => {
    await h.saeen(materialWelt({ extra: [einStueck] }));
    const page = await h.seite();
    await page.locator('[data-a=mtUeb][data-v="bw-5|ab"]').click(); await warten(400);
    await page.locator("[data-a=uebGrund]").fill("Lag nicht am Tor");
    await page.locator("[data-a=uebSenden]").click(); await warten(2500);
    const zeilen = (await verlaufZeilen(page)).filter((z) => z.includes("Signalhorn") && z.includes("Baustelle Nord"));
    // Il n'a rien pris et rien rapporté : il a REFUSÉ la remise.
    expect(zeilen.filter((z) => /mitgenommen|zurückgebracht/.test(z))).toEqual([]);
  }, T);

  it.skipIf(!CHROME)("P004-03b · la part refusée d'une Teilannahme n'apparaît pas « zurückgebracht »", async () => {
    await h.saeen(materialWelt());
    const page = await h.seite();
    await page.locator('[data-a=mtUeb][data-v="bw-4|teil"]').click(); await warten(400);
    await page.locator("[data-a=teilMenge]").fill("1");
    await page.locator("[data-a=uebGrund]").fill("Ein Gerät fehlt");
    await page.locator("[data-a=uebSenden]").click(); await warten(2500);
    const zeilen = (await verlaufZeilen(page)).filter((z) => z.includes("Funkgerät · 1"));
    expect(zeilen.filter((z) => /zurückgebracht/.test(z))).toEqual([]);
  }, T);

  it.skipIf(!CHROME)("P004-04 · une remise d'UNE pièce n'offre pas une Teilannahme impossible", async () => {
    await h.saeen(materialWelt({ extra: [einStueck] }));
    const page = await h.seite();
    const teil = page.locator('[data-a=mtUeb][data-v="bw-5|teil"]');
    const angeboten = (await teil.count()) > 0 && !(await teil.isDisabled());
    let unmoeglich = false;
    if (angeboten) {
      await teil.click(); await warten(400);
      await page.locator("[data-a=teilMenge]").fill("1"); await warten(150);
      unmoeglich = await page.locator("[data-a=uebSenden]").isDisabled();
    }
    // Offrir un geste qui ne peut jamais aboutir (« zwischen 1 und 0 ») est la faute.
    expect({ angeboten, unmoeglich }).not.toEqual({ angeboten: true, unmoeglich: true });
  }, T);

  it.skipIf(!CHROME)("P004-05 · « Abgelehnt (geht zurück) » ne montre jamais plus que ce qui a été déposé, ni une fraction", async () => {
    await h.saeen(materialWelt());
    const page = await h.seite();
    await page.locator('[data-a=mtUeb][data-v="bw-4|teil"]').click(); await warten(400);
    const gelesen = {};
    for (const v of ["-1", "1.5", "99999"]) {
      await page.locator("[data-a=teilMenge]").fill(v); await warten(150);
      gelesen[v] = (await page.locator("[data-a=teilRest]").innerText()).replace(/^.*:\s*/, "").trim();
    }
    const falsch = Object.entries(gelesen).filter(([, z]) => /\d/.test(z) && (!Number.isInteger(Number(z)) || Number(z) > 2));
    expect(falsch).toEqual([]);
  }, T);

  it.skipIf(!CHROME)("P004-06 · « QR-Code scannen » ouvre le scanner, et l'écran ne change pas ses chiffres", async () => {
    await h.saeen(materialWelt());
    const page = await h.seite();
    const vorher = await h.zahlen(page);
    await page.locator("[data-a=mtScan]").click(); await warten(1500);
    const scanner = await page.getByText("Material scannen").isVisible().catch(() => false);
    const nachher = await h.zahlen(page);
    expect({ scanner, nachher }).toEqual({ scanner: true, nachher: nachher.length ? vorher : [] });
  }, T);

  it.skipIf(!CHROME)("P004-07 · Échap ferme la feuille « Material nach Baustelle »", async () => {
    await h.saeen(materialWelt());
    const page = await h.seite();
    await page.locator("[data-a=mtBs]").click(); await warten(500);
    expect(await page.locator(".mx-sheet").count()).toBe(1);
    await page.keyboard.press("Escape"); await warten(400);
    expect(await page.locator(".mx-sheet").count()).toBe(0);
  }, T);

  it.skipIf(!CHROME)("P004-08 · le retour du navigateur depuis la fiche d'un article revient à la liste Material", async () => {
    await h.saeen(materialWelt());
    const page = await h.seite();
    await page.locator('.mx-mtc[data-v^="M-GITTER"]').click(); await warten(1200);
    expect(await page.getByText("‹ Material").count()).toBeGreaterThan(0);
    await page.goBack(); await warten(1500);
    // Attendu : toujours dans Material, sur la liste (le nouvel écran, sans le lien « ‹ Material » de la fiche).
    expect({ url: new URL(page.url()).pathname, liste: await page.locator(".mx-mth").count() > 0 })
      .toEqual({ url: "/ma/material", liste: true });
  }, T);

  it.skipIf(!CHROME)("témoin : aucun appel n'a quitté la machine pendant le parcours", async () => {
    expect(h.fremd).toEqual([]);
  });
});
