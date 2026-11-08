// SIM5 RE-MESURE 24-25.10 · S1C · S063 — instruction de d2 (message du
// 25.10, session_0191VVw41w8MN1WPX7jXawsh) : ① ouvrir « Problem melden »
// (Unterkunft) en LECTURE pour M04 et M05 ; ② si besoin, UN Senden sur M04
// seul (`--envoyer`), puis contre-épreuve double clic (`--double`).
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, refusGelesen, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function ouvrirModale(page) {
  await navigieren(page, "/ma/profil");
  await page.waitForTimeout(1200);
  const bouton = page.getByText("Problem melden", { exact: false }).first();
  await bouton.scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(300);
  const existe = await bouton.count();
  if (!existe) return { ok: false, grund: "bouton « Problem melden » introuvable sur /profil" };
  await bouton.click();
  await page.waitForSelector(".modal-bg", { state: "visible", timeout: 6000 }).catch(() => {});
  await page.waitForTimeout(500);
  return { ok: true };
}

async function fermerSansEnvoyer(page) {
  // C'est une « frage-box » (modal-bg frage-bg / modal frage-box) : pas de
  // « × », elle se referme par « Abbrechen » (seite.mjs#frageOffen/#fensterSchliessen).
  await page.locator(".modal-bg button", { hasText: "Abbrechen" }).first().click().catch(() => {});
  await page.waitForTimeout(400);
}

async function main(argv) {
  const arg = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : null; };
  const flag = (n) => argv.includes(`--${n}`);
  const konto = arg("konto");
  if (!konto) { console.error("--konto requis"); return 2; }
  const envoyer = flag("envoyer");
  const double = flag("double");
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const R = { konto, quand: new Date().toISOString(), geste: double ? "lecture+envoi+contre-epreuve" : (envoyer ? "lecture+envoi" : "lecture") };
  let c;
  try {
    c = await ouvrirCompte(browser, konto, { pfad: "/ma/profil" });
    R.build_servi = await lireBuild(c.page);
    const dir = dossierPreuve(`s063-unterkunft-${konto}`);
    const ecritures = [];
    const hotes = supabaseHosts();
    journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });

    const o1 = await ouvrirModale(c.page);
    R.ouverture_1 = o1;
    if (!o1.ok) throw new Error(o1.grund);
    await c.page.screenshot({ path: join(dir, "modale-1-ouverte.png") }).catch(() => {});
    const champs1 = await c.page.evaluate(() => {
      const sichtbar = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
      const m = Array.from(document.querySelectorAll(".modal-bg")).filter(sichtbar).pop();
      if (!m) return null;
      const texte = m.innerText.replace(/\s+/g, " ").trim().slice(0, 1500);
      const inputs = Array.from(m.querySelectorAll("input,textarea,select")).map((e) => ({ tag: e.tagName, type: e.type || null, name: e.name || e.id || null, placeholder: e.placeholder || null, value: e.value || null }));
      return { texte, inputs };
    }).catch(() => null);
    R.modale_1 = champs1;

    if (!envoyer) {
      await fermerSansEnvoyer(c.page);
    } else {
      // Description minimale d'exercice, geste UNIQUE, nommé.
      const texteSaisi = `SIM5 RE-MESURE 24-25.10, mesure S063 (ligne S1C, instruction d2 25.10) — test du parcours Unterkunft sans logement assigné. Aucun manque réel, geste de mesure uniquement.`;
      const zoneTexte = c.page.locator(".modal-bg textarea").first();
      const aTexte = await zoneTexte.count();
      if (aTexte) await zoneTexte.fill(texteSaisi).catch(() => {});
      R.texte_saisi = aTexte ? texteSaisi : null;
      await c.page.screenshot({ path: join(dir, "modale-1-remplie.png") }).catch(() => {});
      const envoyerBtn = c.page.locator(".modal-bg button", { hasText: /^(Melden|Senden|Abschicken|Absenden)$/i }).first();
      const aBouton = await envoyerBtn.count();
      R.bouton_envoi_trouve = !!aBouton;
      if (aBouton) {
        const avant1 = ecritures.length;
        await envoyerBtn.click();
        await c.page.waitForTimeout(3000);
        R.refus_apres_envoi_1 = await refusGelesen(c.page).catch(() => null);
        await c.page.screenshot({ path: join(dir, "apres-envoi-1.png") }).catch(() => {});
        const toast = await c.page.evaluate(() => (document.querySelector(".toast,[role=status],[role=alert]") || {}).innerText || null).catch(() => null);
        R.toast_apres_envoi_1 = toast;
        R.ecritures_envoi_1 = ecritures.slice(avant1);
      }
      await c.page.locator(".modal-bg button.m-x").first().click().catch(() => {});
      await c.page.waitForTimeout(800);

      if (double) {
        const o2 = await ouvrirModale(c.page);
        R.ouverture_2 = o2;
        if (o2.ok) {
          const zoneTexte2 = c.page.locator(".modal-bg textarea").first();
          if (await zoneTexte2.count()) await zoneTexte2.fill(texteSaisi).catch(() => {});
          await c.page.screenshot({ path: join(dir, "modale-2-remplie.png") }).catch(() => {});
          const envoyerBtn2 = c.page.locator(".modal-bg button", { hasText: /^(Melden|Senden|Abschicken|Absenden)$/i }).first();
          if (await envoyerBtn2.count()) {
            const avant2 = ecritures.length;
            await envoyerBtn2.click();
            await c.page.waitForTimeout(3000);
            R.refus_apres_envoi_2 = await refusGelesen(c.page).catch(() => null);
            await c.page.screenshot({ path: join(dir, "apres-envoi-2.png") }).catch(() => {});
            const toast2 = await c.page.evaluate(() => (document.querySelector(".toast,[role=status],[role=alert]") || {}).innerText || null).catch(() => null);
            R.toast_apres_envoi_2 = toast2;
            R.ecritures_envoi_2 = ecritures.slice(avant2);
          }
          await c.page.locator(".modal-bg button.m-x").first().click().catch(() => {});
        }
      }
    }
  } catch (e) {
    R.erreur = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const outDir = join(new URL(".", import.meta.url).pathname, "..", "..", "REMESURE-24-10", "S1C", "ist");
  mkdirSync(outDir, { recursive: true });
  const out = join(outDir, `s063-${konto}-${R.geste.replace(/\+/g, "-")}.json`);
  writeFileSync(out, JSON.stringify(R, null, 2) + "\n");
  console.log(JSON.stringify(R, null, 2));
  return 0;
}
main(process.argv.slice(2)).then((c) => process.exit(c)).catch((e) => { console.error(e.message); process.exit(2); });
