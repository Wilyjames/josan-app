// ============================================================
//  SIM5-2026-10-21 · LIGNE S3 · DIAGNOSTIC DE PORTE, pour UN compte de S3.
//
//  Quatre causes rendent la même phrase « le formulaire est encore là »
//  (CONSIGNES-SIM5 § 4) : mot de passe refusé, adresse inconnue, quota de
//  sécurité, fenêtre trop pressée. Ce script les sépare en lisant
//  (a) le STATUT et le CODE d'erreur de `POST /auth/v1/token` — jamais le
//  corps complet, jamais un en-tête, jamais un jeton — et (b) le bandeau
//  `.jg-err` / `[role=alert]` à l'écran, jusqu'à 45 s par demi-seconde.
//
//  N'imprime ni n'écrit jamais le mot de passe : seule sa LONGUEUR.
//  Usage : node scripts/s3/porte-diag.mjs <p-rolle-xxx> [--sortie f.json]
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium, STAGING } from "../sim5/comptes.mjs";
import { connecter } from "../sim5/porte.mjs";

const COMPTES_S3 = ["p-rolle-projektmanager", "p-rolle-statistiker", "p-rolle-kraftstoff"];
const args = process.argv.slice(2);
const konto = args.find((a) => !a.startsWith("--")) || "";
const sortie = (() => { const i = args.indexOf("--sortie"); return i >= 0 ? args[i + 1] : null; })();
if (!COMPTES_S3.includes(konto)) { console.error(`REFUS : ${konto} n'appartient pas à la ligne S3.`); process.exit(2); }

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const auth = [];
try {
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  context.on("response", async (res) => {
    let u; try { u = new URL(res.url()); } catch { return; }
    if (!u.pathname.startsWith("/auth/v1/")) return;
    let code = null, msg = null;
    if (res.status() >= 400) {
      const b = await res.json().catch(() => null);
      // Seuls le code et le message d'erreur de Supabase — aucune valeur saisie.
      code = b && (b.error_code || b.error || b.code) || null;
      msg = b && (b.msg || b.message || b.error_description) || null;
    }
    auth.push({ chemin: u.pathname, statut: res.status(), code, message: msg });
  });
  const page = await context.newPage();
  await page.goto(STAGING, { waitUntil: "domcontentloaded", timeout: 90000 });
  const r = await connecter(page, { konto, mail: `${konto}@josan-test.invalid`, welt: "disposition", sekunden: 45, nachSekunden: 45 });

  // Le bandeau, relu jusqu'à 45 s par demi-seconde (CONSIGNES § 4).
  let bandeau = null;
  for (let i = 0; i < 90 && !bandeau; i++) {
    bandeau = await page.evaluate(() => {
      const e = [...document.querySelectorAll(".jg-err, [role=alert]")].map((x) => (x.innerText || "").trim()).filter(Boolean);
      return e.length ? e.join(" | ") : null;
    }).catch(() => null);
    if (!bandeau) await page.waitForTimeout(500);
  }
  const ecran = await page.evaluate(() => ({
    chemin: location.pathname,
    maison: !!document.querySelector(".side, nav.side, aside.side"),
    formulaire: !!document.querySelector("form input[type=password]"),
    formTexte: [...document.querySelectorAll("form")].map((f) => (f.innerText || "").trim()).join(" | ").slice(0, 600),
  }));

  const res = {
    schema: "sim5-s3-porte-diag-v1", ligne: "S3", konto,
    releve_le: new Date().toISOString(), staging: STAGING,
    verdict_porte: r, bandeau, ecran, auth,
    longueur_mot_de_passe: (process.env.JOSAN_V10_KAMPAGNE_PASSWORT || "").length,
  };
  console.log(JSON.stringify(res, null, 1));
  if (sortie) { mkdirSync(dirname(sortie), { recursive: true }); writeFileSync(sortie, JSON.stringify(res, null, 1), "utf8"); console.log(`écrit : ${sortie}`); }
  await context.close().catch(() => {});
} finally { await browser.close().catch(() => {}); }
