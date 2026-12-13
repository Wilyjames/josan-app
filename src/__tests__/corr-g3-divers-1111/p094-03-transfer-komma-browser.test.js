// ROUGE VOULU : QR-Verfolgung › « ⇄ Transferieren » d'un article au mètre, Menge « 2,5 » → 25 m transférés (la virgule tombe dans un `<input type="number">` en de-DE) — à verdir par la correction dans src/modules/material/components/MaterialVerfolgung.jsx (l. 245 et, même défaut, l. 947 : `ZahlFeld`).
// ============================================================
//  PARCOURS 094 (11.11.2026) · P094-03 — LE TRANSFERT DÉCUPLÉ.
//
//  Mesuré au navigateur (Administrator, 1366 × 768, locale de-DE, vrai build,
//  monde de banc local) : 30 m d'« Erdungskabel » (einheit « m ») sont dehors
//  sur « Baustelle Nord ». QR-Verfolgung & Verlauf › la carte de l'article ›
//  « ⇄ Transferieren » › Ziel-Baustelle « BÜ Wiesloch », Menge tapée « 2,5 »,
//  Empfänger, Grund, « Transferieren ».
//    → `input.value` = « 25 » ; toast « Transferiert ✓ … » ; le magasin porte
//      « rueckgabe 25 Baustelle Nord » + « ausgabe 25 BÜ Wiesloch ». 22,5 m de
//      trop ont changé de chantier et de porteur, sans un mot.
//  Avec 20 m dehors, le même « 2,5 » est refusé par « Auf der Quell-Baustelle
//  liegt nicht so viel » — un motif qui ne dit pas que la virgule est tombée.
//  Défaut AUD-D09-301 (04.11.2026, `ZahlFeld`) : corrigé dans
//  `MaterialAktionSheet.jsx` et `MaterialMaBereich.jsx`, resté ici (l. 245)
//  et dans la Menge de la Sammel-Rückgabe par exception (l. 947).
//  Sans Chromium, le harnais rend null et le banc se tait.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { starten, materialWelt, warten, CHROME } from "./harnisch.mjs";

let h = null;
beforeAll(async () => { h = await starten(); }, 600000);
afterAll(async () => { if (h) await h.schliessen(); }, 60000);

describe("PARCOURS 094 · Administrator · QR-Verfolgung · Transferieren (1366 × 768)", () => {
  it.skipIf(!CHROME)("P094-03 · « 2,5 » m transférés ne deviennent pas 25 m", async () => {
    const welt = materialWelt({ extra: [{ id: "bw-kabel", artikelId: "art-kabel", name: "Erdungskabel", menge: 30, baustelle: "Baustelle Nord", vorTagen: 1 }] });
    welt.inventar.push({ id: "art-kabel", name: "Erdungskabel", kategorie: "werkzeug", einheit: "m", bestand: 100, mindest: 1, preis: 2, standort: "Regal",
      createdAt: new Date(Date.now() - 90 * 86400000).toISOString() });
    welt.bewegungen.find((b) => b.id === "bw-kabel").einheit = "m";
    await h.saeen(welt);
    const page = await h.seite();
    await page.click("[data-anker='material.bereich-verfolgung']");
    await warten(1200);
    const texte = await page.evaluate(() => [...document.querySelectorAll("[data-anker='material-transferieren']")]
      .map((b) => (b.closest("tr,li,div.kf-item,.mat-pos") || b).innerText));
    await page.locator("[data-anker='material-transferieren']").nth(texte.findIndex((t) => t.includes("Erdungskabel"))).click();
    await warten(600);
    const leiste = page.locator(".kf-lt-akt", { hasText: "⇄ Erdungskabel" }).first();
    const ziele = await page.evaluate(() => [...document.querySelectorAll("#mat-transfer-ziele option")].map((o) => o.value));
    await leiste.locator("input[list='mat-transfer-ziele']").fill(ziele.find((z) => z !== "Baustelle Nord"));
    const menge = leiste.locator("label", { hasText: "Menge" }).locator("input");
    await menge.fill("");   // le champ arrive pré-rempli avec tout ce qui est dehors (30)
    await menge.click();
    await page.keyboard.type("2,5", { delay: 20 });
    // 13.12 (Z1, PORTE) : audit-fix d630e07714 a remplacé le <select> « Empfänger » par <JosanWahl> (aucun <select> à l'écran).
    // Même geste qu'avant (« la 1re personne proposée ») : ouvrir la liste maison, choisir la 1re option active et non vide.
    await leiste.locator("label", { hasText: "Empfänger" }).locator(".jw-knopf").click();
    await page.locator("[role=option]:not([disabled])").filter({ hasNotText: "—" }).first().click();
    const frei = leiste.locator("input:not([list]):not([type=file]), textarea");
    for (let i = 0; i < await frei.count(); i++) {
      if (/Menge/.test(await frei.nth(i).evaluate((e) => (e.closest("label") && e.closest("label").innerText) || ""))) continue;
      await frei.nth(i).fill("Kabel fehlt auf dem anderen Chantier");
    }
    await leiste.locator("button", { hasText: "Transferieren" }).click();
    await warten(1500);
    const kabel = (await h.magazin()).bewegungen.filter((b) => b.artikelId === "art-kabel" && b.id !== "bw-kabel");
    for (const b of kabel) expect(b.menge, `${b.typ} ${b.baustelle}`).not.toBe(25);
    // ce qui est attendu : 2,5 m transférés (ou un refus qui dit pourquoi), 27,5 m restent sur Baustelle Nord
    if (kabel.length) expect(kabel.map((b) => b.menge)).toEqual([2.5, 2.5]);
  }, 300000);
});
