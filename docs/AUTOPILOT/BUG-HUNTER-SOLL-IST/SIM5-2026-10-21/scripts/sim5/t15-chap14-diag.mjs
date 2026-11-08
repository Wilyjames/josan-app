// ============================================================
//  T15 · CHAPITRE 14 · DIAGNOSTIC JETABLE (aucun verdict ici).
//  Lu AVANT (App.jsx#MaterialView l.15446, MaterialVerfolgung.jsx) :
//  l'écran /material a SEPT volets — woche, verlauf, bestand (« Bestand
//  & Radar »), verbrauch, verfolgung (« QR-Verfolgung »), lage,
//  abgleich. Les ancres connues : mat-volet-{woche,bestand,verbrauch,
//  abgleich} ; verlauf/verfolgung/lage n'en portent pas, on les atteint
//  par leur libellé.
//  Ce script ne fait que REGARDER : il ne crée ni ne sort rien.
//  Prudence §7 : aucune capture, seulement des comptes et des libellés.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";

const out = { quand: new Date().toISOString(), build_servi: null, etapes: [] };
const dire = (k, v) => { out.etapes.push({ [k]: v }); console.log(`  ${k} :`, JSON.stringify(v)); };

const browser = await chromium.launch({ executablePath: resoudreCheminChromium(), headless: true });
let c = null;
try {
  c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const page = c.page;
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
  out.build_servi = await page.evaluate(() => {
    const s = [...document.querySelectorAll("script[src]")].map((x) => x.src);
    return (s.map((u) => (u.match(/index-[A-Za-z0-9_-]+\.js/) || [])[0]).filter(Boolean))[0] || null;
  });
  console.log("  build servi :", out.build_servi);
  dire("url", page.url());
  dire("volets_ancres", await page.evaluate(() => [...document.querySelectorAll("[data-anker^='mat-volet-']")].map((b) => b.getAttribute("data-anker"))));
  dire("volets_libelles", await page.evaluate(() => {
    const seg = document.querySelector(".seg2, .seg");
    return seg ? [...seg.querySelectorAll("button")].map((b) => b.innerText.trim()) : [];
  }));

  // Bestand & Radar : le catalogue d'articles (S068) et le radar (S072)
  await page.locator('[data-anker="mat-volet-bestand"]').click();
  await page.waitForTimeout(1800);
  dire("bestand_sections", await page.evaluate(() => [...document.querySelectorAll(".sec-t")].map((e) => e.innerText.trim()).slice(0, 12)));
  dire("bestand_ancres", await page.evaluate(() => [...new Set([...document.querySelectorAll("[data-anker]")].map((e) => e.getAttribute("data-anker")))].filter((a) => /material|mat-/.test(a)).slice(0, 40)));

  // QR-Verfolgung : les mouvements (S069/S070/S071)
  await page.locator('button:has-text("QR-Verfolgung")').click();
  await page.waitForTimeout(1800);
  dire("verfolgung_sections", await page.evaluate(() => [...document.querySelectorAll(".sec-t")].map((e) => e.innerText.trim()).slice(0, 12)));
  dire("verfolgung_ancres", await page.evaluate(() => [...new Set([...document.querySelectorAll("[data-anker]")].map((e) => e.getAttribute("data-anker")))].filter((a) => /material|mat-/.test(a)).slice(0, 40)));
  dire("nb_articles_listes", await page.locator('[data-anker="material-ausgeben-direkt"]').count());
} catch (e) {
  out.erreur = String(e && e.message || e);
  console.log("  ERREUR :", out.erreur);
} finally {
  if (c) await fermerCompte(c).catch(() => {});
  await browser.close().catch(() => {});
  writeFileSync(new URL("./_t15-chap14-diag.json", import.meta.url), JSON.stringify(out, null, 2));
}
