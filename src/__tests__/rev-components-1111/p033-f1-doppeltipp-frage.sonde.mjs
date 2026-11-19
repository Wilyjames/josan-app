// ROUGE VOULU : téléphone 390×844, Kraftstoff › Anfragen › « ✕ Ablehnen » → « Ja, ablehnen » touché DEUX fois
// (double tap) : le 1er tap répond à la question et la ferme, le 2e tombe sur l'onglet « Lage » de la barre du
// bas, posé exactement sous le bouton → on quitte Kraftstoff au milieu du travail (même chose pour
// « Ja, freigeben » et toute question `frage()` au téléphone) — à verdir par la correction dans
// src/components/FrageHost.jsx:55 (avaler les clics 400 ms après la réponse).
//
// PARCOURS 033 (Disposition · Kraftstoff, compte drole « kraftstoff »). Local seulement : build de prod
// servi sur 127.0.0.1, monde de banc PGlite (scripts/r33/boot-bank), Supabase doublé (PgRest), tout autre
// hôte coupé. Données Kraftstoff INVENTÉES (`seedeDemoKraftstoff`).
// Usage : TZ=UTC node src/__tests__/parcours-033-1111/doppeltipp-frage.rouge.mjs --dist <build>
//  (build : VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank
//   VITE_MA_SCHLANK=aus npx vite build --outDir <build>)
// Code : 0 vert ; 1 rouge ; 2 banc cassé.
import fs from "node:fs";
import path from "node:path";
import { buehne } from "./_buehne-033.mjs";
import { MEM } from "../../lib/storage.js";
import { seedeDemoKraftstoff } from "../../modules/kraftstoff/repository.js";
import { demoData } from "../../lib/demoData.js";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const kaputt = (w, e) => { console.error(`BANC CASSÉ (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };
const DIST = path.resolve(arg("dist", ""));
if (!fs.existsSync(path.join(DIST, "index.html"))) kaputt("dist", "index.html introuvable — --dist <build>");
if (process.env.TZ !== "UTC") kaputt("tz", "lancer avec TZ=UTC (welt.mjs:103, faute F7 du parcours 031)");

seedeDemoKraftstoff(demoData().weeks, new Date());
const seed = Object.fromEntries(Object.entries(MEM).filter(([k]) => /^(state:fuelreq|state:fuhrpark|state:tankbelegzuordnung|file:)/.test(k)));
let b; try { b = await buehne({ dist: DIST, seed }); } catch (e) { kaputt("welt", e); }
let rot = 0;
try {
  const ctx = await b.kontext({ breite: 390, hoehe: 844 });
  const page = await ctx.newPage();
  await b.anmelden(page, "p-rolle-kraftstoff@bank.test");
  await page.waitForSelector("button:has-text('☰')", { timeout: 120000 }); await page.waitForTimeout(4000);
  await page.locator("button", { hasText: "☰" }).first().click(); await page.waitForTimeout(400);
  await b.menue(page, "Kraftstoff"); await page.waitForTimeout(3000);
  await page.locator("button:visible").filter({ hasText: "⛽ Anfragen" }).last().click(); await page.waitForTimeout(1500);
  const karte = page.locator(".kf-lt-karte, .kf-item, [class*=karte]").filter({ hasText: "Sverre Morgental" })
    .filter({ has: page.locator('[data-anker="kraftstoff.anfrage.ablehnen"]') }).last();
  await karte.locator('[data-anker="kraftstoff.anfrage.ablehnen"]').click(); await page.waitForTimeout(300);
  await page.locator(".kf-lt-form textarea").first().fill("Fahrt fand nicht statt");
  await page.locator("button.bst-nein.solid").first().click(); await page.waitForTimeout(600);
  const ja = page.getByRole("button", { name: /Ja, ablehnen/ });
  const box = await ja.boundingBox(); if (!box) kaputt("ecran", "la question « Anfrage ablehnen? » n'est pas ouverte");
  const vorher = new URL(page.url()).pathname;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(120);
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(2500);
  const nachher = new URL(page.url()).pathname;
  const a4 = (await b.kv("state:fuelreq")).wert.anfragen.find((x) => x.id === "kfa-demo-4");
  if (!a4 || a4.status !== "abgelehnt") kaputt("geste", "la décision n'a pas été enregistrée");
  const ok = nachher === vorher;
  console.log(`double tap « Ja, ablehnen » : ${vorher} → ${nachher} → ${ok ? "VERT" : "ROUGE (le 2e tap a ouvert un autre écran)"}`);
  if (!ok) rot++;
} catch (e) { kaputt("geste", e); }
await b.schliessen();
process.exit(rot ? 1 : 0);
