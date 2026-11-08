// ============================================================
//  T15-B · CHAPITRE 29 — S141-M01..M05 (navigation et langues) et
//  S142-M01..M05 (notifications et reprises de connexion).
//  Tout est en LECTURE SEULE : on navigue, on recharge, on revient, on
//  rétrécit la fenêtre à 375 px, on ouvre la cloche. On ne CHANGE PAS la
//  langue du compte (ce serait modifier une donnée du compte) : on relève
//  celle qui est EN PLACE et celles qui sont offertes.
//  La fixture assigne : M01 de, M02 fr, M03 tr, M04 pl, M05 ro.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const ATTENDU = { "p-sim5-m01": "de", "p-sim5-m02": "fr", "p-sim5-m03": "tr", "p-sim5-m04": "pl", "p-sim5-m05": "ro" };
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 29, quand: new Date().toISOString(), lot: "T15-B",
  fixture_langues: ATTENDU, comptes: {} };
const dir = dossierPreuve("CH29");
try {
  for (const konto of Object.keys(ATTENDU)) {
    nouveauGeste(`CH29-${konto}`);
    const c = await ouvrirCompte(browser, konto, { pfad: "/ma/heute" });
    const rec = { langue_attendue_fixture: ATTENDU[konto] };
    try {
      await c.page.waitForTimeout(8000);
      // --- La langue EN PLACE, et celles offertes (lecture seule) ---
      rec.langue = await c.page.evaluate(() => {
        const txt = document.body.innerText || "";
        const drapeau = (txt.match(/🇩🇪|🇫🇷|🇹🇷|🇵🇱|🇷🇴|🇬🇧/g) || [])[0] || null;
        const code = (txt.match(/\b(DE|FR|TR|PL|RO|EN)\b/) || [])[1] || null;
        const sel = document.querySelector('select[name*="lang" i], select[data-anker*="sprache" i], select[data-anker*="lang" i]');
        const options = sel ? Array.from(sel.options).map((o) => (o.textContent || "").trim()) : null;
        const html = document.documentElement.getAttribute("lang");
        return { drapeau, code_affiche: code, html_lang: html, options_select: options };
      }).catch(() => null);
      // Des libellés témoins : s'ils sont en allemand, l'interface est en allemand.
      rec.libelles_temoins = await c.page.evaluate(() => {
        const t = document.body.innerText || "";
        const n = (re) => (t.match(re) || []).length;
        return { Heute: n(/\bHeute\b/g), Plan: n(/\bPlan\b/g), Stunden: n(/\bStunden\b/g),
          Antraege: n(/\bAnträge\b/g), Profil: n(/\bProfil\b/g), Material: n(/\bMaterial\b/g),
          Guten: n(/Guten (Morgen|Tag|Abend)/g),
          fr_Aujourdhui: n(/Aujourd/gi), tr_Bugun: n(/Bugün/gi), pl_Dzisiaj: n(/Dzisiaj/gi), ro_Astazi: n(/Astăzi|Astazi/gi) };
      }).catch(() => null);
      // --- S141.P01 : navigation, rechargement, Retour ---
      await c.page.locator('[data-anker="ma-tab-plan"]').first().click({ timeout: 8000 }).catch(() => {});
      await c.page.waitForTimeout(4000);
      const urlPlan = c.page.url();
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await c.page.waitForTimeout(6000);
      const urlApresReload = c.page.url();
      const toujoursConnecte = await c.page.evaluate(() => !/Anmelden|Passwort|Anmeldung/i.test(document.body.innerText || "") ).catch(() => null);
      await c.page.locator('[data-anker="ma-tab-stunden"]').first().click({ timeout: 8000 }).catch(() => {});
      await c.page.waitForTimeout(3500);
      const urlStunden = c.page.url();
      await c.page.goBack({ waitUntil: "domcontentloaded" }).catch(() => {});
      await c.page.waitForTimeout(4000);
      rec.navigation = { url_plan: urlPlan, url_apres_rechargement: urlApresReload,
        session_survit_au_rechargement: toujoursConnecte, url_stunden: urlStunden,
        url_apres_retour: c.page.url(),
        retour_ramene_au_plan: c.page.url() === urlPlan };
      // --- S141.P03 : les mêmes objets sur téléphone (375 px) ---
      await c.page.setViewportSize({ width: 375, height: 760 }).catch(() => {});
      await c.page.waitForTimeout(3500);
      rec.telephone = await c.page.evaluate(() => {
        const tabs = Array.from(document.querySelectorAll('[data-anker^="ma-tab-"]')).length;
        const corps = (document.body.innerText || "").length;
        return { onglets_visibles: tabs, longueur_texte: corps,
          debordement_horizontal: document.documentElement.scrollWidth > window.innerWidth + 2 };
      }).catch(() => null);
      await c.page.screenshot({ path: join(dir, `${konto}-telephone-375.png`) }).catch(() => {});
      await c.page.setViewportSize({ width: 1440, height: 900 }).catch(() => {});
      await c.page.waitForTimeout(2500);
      // --- S142 : la cloche et ses avis ---
      const cloche = c.page.locator('[data-anker="schale-glocke-knopf"]').first();
      rec.cloche = { presente: await cloche.count().then((n) => n > 0).catch(() => false) };
      if (rec.cloche.presente) {
        await cloche.click({ timeout: 8000 }).catch(() => {});
        await c.page.waitForTimeout(4500);
        rec.cloche.contenu = await c.page.evaluate(() => {
          const t = document.body.innerText || "";
          const i = t.search(/Benachrichtigung|Mitteilung|Keine neuen|Glocke/i);
          return { extrait: i >= 0 ? t.slice(i, i + 500).replace(/\n{2,}/g, " | ") : null,
            mentionne_vide: /Keine neuen|keine Benachrichtigung|nichts Neues/i.test(t) };
        }).catch(() => null);
        await c.page.screenshot({ path: join(dir, `${konto}-cloche.png`) }).catch(() => {});
      }
      out.comptes[konto] = rec;
      console.log(`\n=== ${konto} (attendu ${ATTENDU[konto]})`);
      console.log(` langue en place: ${JSON.stringify(rec.langue)}`);
      console.log(` libelles: ${JSON.stringify(rec.libelles_temoins)}`);
      console.log(` navigation: ${JSON.stringify(rec.navigation)}`);
      console.log(` telephone: ${JSON.stringify(rec.telephone)}`);
      console.log(` cloche: ${JSON.stringify(rec.cloche)}`);
    } finally { await fermerCompte(c).catch(() => {}); }
  }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap29.json"), JSON.stringify(out, null, 2));
console.log("\njournal écrit");
