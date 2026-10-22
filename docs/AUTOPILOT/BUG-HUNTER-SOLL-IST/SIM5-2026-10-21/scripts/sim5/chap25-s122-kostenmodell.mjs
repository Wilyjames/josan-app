// ============================================================
//  TRAIN LN · chapitre 25, S122 (p-rolle-statistiker) — Kostenmodell,
//  Eigene Kosten erfassen. Mandat du coordinateur cloud (22.10 ~15h30) :
//  saisir les couts de la fixture qui NE dependent PAS d'une affectation
//  (A/B/C existent deja depuis le chapitre 6, meme sans personnel).
//
//  HYPOTHESE A TRANCHER EN PREMIER : baustellenNamen(data) (StatistikBereich.
//  jsx:356-360) construit sa liste via allEinsaetze(data) -> weekEinsaetze(w),
//  qui SAUTE toute ligne sans `name` (woche.js:787, deja la cause racine de
//  ABW-STATISTIK-MONAT-01). Si A/B/C n'ont AUCUN Einsatz nomme (S028 non
//  joue), le menu deroulant "Baustelle" du formulaire Kostenmodell ne les
//  listera peut-etre PAS du tout -- meme si les Baustellen existent bel et
//  bien (chapitre 6 fait). A verifier a l'ecran avant toute saisie.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite } from "./aides.mjs";
import { navigieren, refusGelesen, waehlen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function attendreMaison(page) {
  const deadline = Date.now() + 90000;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(500);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}
async function buildServi(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
    const idx = s.find((x) => /index-.*\.js/.test(x || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}
function iso(d) { return d.toISOString().slice(0, 10); }

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { konto: "p-rolle-statistiker", etape: "S122" };
  const c = await ouvrirCompte(browser, "p-rolle-statistiker", { pfad: "/" });
  const dir = dossierPreuve("CHAP25-S122");

  const requetes = [];
  c.page.on("request", (req) => {
    const url = req.url();
    if (/supabase\.co\/(rest|auth)\/v1\//.test(url)) {
      requetes.push({ methode: req.method(), url: url.replace(/^https?:\/\/[^/]+/, ""), t: Date.now() });
    }
  });

  try {
    r.maison = await attendreMaison(c.page);
    r.build_servi = await buildServi(c.page);
    await c.page.waitForTimeout(1500);

    const lien = c.page.locator("nav a, nav button, aside a, aside button", { hasText: "Kostenmodell" }).first();
    r.lien_present = await lien.count();
    await lien.click();
    await c.page.waitForTimeout(2000);
    await c.page.screenshot({ path: join(dir, "00-kostenmodell-ouvert.png"), fullPage: true }).catch(() => {});

    // -------- ETAPE 1 : le menu Baustelle liste-t-il A/B/C ? --------
    const labelBaustelle = c.page.locator("label", { hasText: "Baustelle" }).filter({ has: c.page.locator(".jw-knopf") }).first();
    r.label_baustelle_present = await labelBaustelle.count();
    if (r.label_baustelle_present) {
      await labelBaustelle.locator(".jw-knopf").click();
      await c.page.waitForTimeout(500);
      const feuille = c.page.locator(".jw-blatt").first();
      r.options_baustelle = await feuille.locator('button[role="option"]').evaluateAll((els) =>
        els.map((e) => (e.textContent || "").trim()));
      await c.page.keyboard.press("Escape").catch(() => {});
      await c.page.waitForTimeout(300);
    }
    r.musterstadt_a_presente = (r.options_baustelle || []).some((o) => /Musterstadt A/i.test(o));
    r.musterstadt_b_presente = (r.options_baustelle || []).some((o) => /Musterstadt B/i.test(o));
    r.musterstadt_c_presente = (r.options_baustelle || []).some((o) => /Musterstadt C/i.test(o));

    await c.page.screenshot({ path: join(dir, "01-menu-baustelle.png"), fullPage: true }).catch(() => {});

    if (!r.musterstadt_a_presente && !r.musterstadt_b_presente && !r.musterstadt_c_presente) {
      // Hypothese confirmee : A/B/C absentes du menu. On continue quand meme
      // la saisie d'une position PAUSCHAL/GLOBAL (qui ne demande aucune
      // Baustelle) pour prouver que le reste du formulaire fonctionne, et on
      // documente l'absence comme trouvaille principale de cette etape.
      r.hypothese_allEinsaetze_confirmee = true;

      await c.page.locator("label", { hasText: "Bezeichnung" }).locator("input").fill("TRAIN-LN exercice S122 (position Pauschal)");
      const betragLabel = c.page.locator("label", { hasText: "Betrag" }).first();
      await betragLabel.locator("input").fill("123,45");
      await c.page.waitForTimeout(300);

      r.betrag_relu_avant_clic = await betragLabel.locator("input").inputValue().catch(() => null);
      r.bezeichnung_relue_avant_clic = await c.page.locator("label", { hasText: "Bezeichnung" }).locator("input").inputValue().catch(() => null);

      await c.page.screenshot({ path: join(dir, "02-avant-speichern-pauschal.png"), fullPage: true }).catch(() => {});

      const seuil = requetes.length;
      const bouton = c.page.locator("button", { hasText: "Speichern" }).first();
      r.bouton_speichern_present = await bouton.count();
      if (r.bouton_speichern_present) {
        await bouton.click();
        await c.page.waitForTimeout(2000);
      }
      r.requetes_pendant_speichern = requetes.slice(seuil);
      r.toast_apres_speichern = await c.page.locator('[data-testid="toast"]').innerText({ timeout: 3000 }).catch(() => null);
      await c.page.screenshot({ path: join(dir, "03-apres-speichern-pauschal.png"), fullPage: true }).catch(() => {});

      // Relecture de la liste EIGENE KOSTEN apres rechargement complet.
      await c.page.reload();
      await c.page.waitForTimeout(3000);
      const lien2 = c.page.locator("nav a, nav button, aside a, aside button", { hasText: "Kostenmodell" }).first();
      await lien2.click();
      await c.page.waitForTimeout(2000);
      const liste = c.page.locator('.kf-liste .kf-item', { hasText: "TRAIN-LN exercice S122" });
      r.position_retrouvee_apres_reload = await liste.count();
      r.position_texte = r.position_retrouvee_apres_reload ? await liste.first().innerText({ timeout: 3000 }).catch(() => null) : null;
      await c.page.screenshot({ path: join(dir, "04-apres-reload.png"), fullPage: true }).catch(() => {});
    } else {
      r.hypothese_allEinsaetze_confirmee = false;
      r.note = "A/B/C sont bien listees -- saisie directe sur Musterstadt A a faire dans un script suivant.";
    }

    r.refus = await refusGelesen(c.page).catch(() => null);
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dossierPreuve("CHAP25-S122"), `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
