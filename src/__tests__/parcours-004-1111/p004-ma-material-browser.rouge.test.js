// ROUGE VOULU : six fautes du parcours Mitarbeiter · Material (390 × 844), jouées dans le vrai build — à verdir par
// les corrections dans src/modules/maB3/MaterialMa.jsx, src/modules/maB3/MaterialBlattUebergabe.jsx,
// src/modules/maB3/Blatt.jsx, src/modules/material/repository.js et src/lib/storage.js (détail : docs/PARCOURS-1111/004.md).
// ============================================================
//  PARCOURS 004 (11.11.2026) — Mitarbeiter · Material et Mietmaterial.
//
//  Chaque `it` est un geste réel du Mitarbeiter, dans Chromium, sur le build de
//  production (harnisch.mjs : monde PGlite de la boot-bank, réseau coupé hors
//  127.0.0.1). Aucun regex sur la source : on lit l'écran et le magasin.
//    P004-01  Rückgabe de « 5,5 » Absperrgitter (unité Stk) acceptée par l'écran ET le serveur.
//    P004-02  Deuxième onglet périmé : « Ablehnung dokumentiert » alors que le refus n'est écrit nulle part (409).
//    P004-03  Une Übergabe REFUSÉE s'inscrit au Verlauf « mitgenommen » + « zurückgebracht ».
//    P004-04  « Nur teilweise … » offert pour une remise d'UNE pièce : feuille impossible (« zwischen 1 und 0 »).
//    P004-05  Feuille « Nur teilweise » : « Abgelehnt (geht zurück): 3 » pour 2 pièces quand on tape « -1 ».
//    P004-06  « QR-Code scannen » n'ouvre pas le scanner : il ouvre l'ancien écran, avec d'autres chiffres.
//    P004-07  Échap ne ferme pas une feuille (Baustellen) — bureau et clavier.
//    P004-08  Retour du navigateur depuis la fiche d'un article : on quitte Material pour le Plan.
//  Sans Chromium, le harnais rend null et les bancs se taisent (it.skipIf).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { starten, materialWelt, warten, PNG, CHROME } from "./harnisch.mjs";

let h = null;
beforeAll(async () => { h = await starten(); }, 600000);
afterAll(async () => { if (h) await h.schliessen(); }, 60000);
// Un échec laisse son onglet ouvert (le `close` final n'est pas atteint) : chaque cas repart sans onglet.
afterEach(async () => { if (h) for (const p of h.ctx.pages()) await p.close().catch(() => {}); }, 60000);

const T = 300000;
const einStueck = { id: "bw-5", artikelId: "art-horn", name: "Signalhorn", menge: 1, baustelle: "Baustelle Nord", mehr: { uebergabeArt: "depot", depotOrt: "Tor 1" } };
const verlaufZeilen = (page) => page.evaluate(() => [...document.querySelectorAll("#mt-verl .mx-row")].map((r) => r.innerText.replace(/\n+/g, " | ")));

describe("PARCOURS 004 · Mitarbeiter · Material (390 × 844)", () => {
  it.skipIf(!CHROME)("P004-01 · une Rückgabe de 5,5 pièces (Stk) n'est pas acceptée", async () => {
    await h.saeen(materialWelt());
    const page = await h.seite();
    await page.locator('.mx-mtc[data-v^="M-GITTER"]').click(); await warten(1200);
    await page.getByText("Zurückbringen (ins Lager)").click(); await warten(600);
    await page.locator("input[capture=environment]").setInputFiles(PNG); await warten(1200);
    await page.locator("input[inputmode=decimal]").fill("5,5"); await warten(200);
    const senden = page.getByText("Zur Prüfung senden");
    if (!(await senden.isDisabled())) { await senden.click(); await warten(2000); }
    const rg = (await h.magazin()).rueckgaben || [];
    // Un Absperrgitter se compte à la pièce : aucune Rückgabe fractionnaire ne doit exister.
    expect(rg.filter((r) => r.artikelId === "art-gitter").map((r) => Number(r.menge)).filter((m) => !Number.isInteger(m))).toEqual([]);
  }, T);

  it.skipIf(!CHROME)("P004-02 · deuxième onglet périmé : un refus annoncé « dokumentiert » est réellement écrit", async () => {
    await h.saeen(materialWelt());
    const p1 = await h.seite();
    const p2 = await h.seite();
    await p1.locator('[data-a=mtUeb][data-v="bw-4|all"]').click(); await warten(400);
    await p1.locator("[data-a=uebSenden]").click(); await warten(2000);
    await p2.locator('[data-a=mtUeb][data-v="bw-4|ab"]').click(); await warten(400);
    await p2.locator("[data-a=uebGrund]").fill("Nicht vorhanden");
    await p2.locator("[data-a=uebSenden]").click();
    let t2 = "";
    for (let i = 0; i < 25; i++) { t2 += " " + (await h.toasts(p2)); await warten(200); }   // le toast s'efface : on l'écoute pendant 5 s
    await warten(2000);   // la file a fini de rejouer
    const angesagt = /Ablehnung dokumentiert/.test(t2);
    const bw4 = (await h.magazin()).bewegungen.find((b) => b.id === "bw-4");
    // Ce que l'écran affirme doit être ce que le magasin porte : soit le refus est écrit,
    // soit l'onglet dit que la remise a déjà été répondue — jamais un succès fantôme.
    expect({ angesagt, annahme: bw4.annahme }).not.toEqual({ angesagt: true, annahme: "voll" });
  }, T);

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
