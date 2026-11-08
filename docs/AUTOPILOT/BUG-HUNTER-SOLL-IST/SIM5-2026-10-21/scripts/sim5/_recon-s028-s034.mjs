// Recon lecture seule : creneau 1 (chefin), S028 (Wochenplan/plan) et S034
// (Bestaetigungen/unbest, UnbestaetigtBoard). Pas d'ecriture ici -- on
// decouvre l'etat reel de l'ecran (SPA sans routes, vue par data-anker
// menue-eintrag-plan / menue-eintrag-unbest) pour batir le script d'action
// juste apres, dans la MEME connexion/creneau.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";
import { writeFileSync } from "node:fs";

const DIR = dossierPreuve("chap6-7-s028-s034");

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, executablePath });
  const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/" });
  const out = { quand: new Date().toISOString() };
  try {
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const i = s.find((x) => /index-.*\.js/.test(x || ""));
      return i ? i.replace(/^.*\//, "") : null;
    }).catch(() => null);
    console.log("build_servi:", out.build_servi);

    const requetes = [];
    c.page.on("request", (r) => { if (r.resourceType() === "xhr" || r.resourceType() === "fetch") requetes.push({ url: r.url(), etat: "en cours" }); });
    c.page.on("requestfinished", async (r) => {
      const e = requetes.find((x) => x.url === r.url() && x.etat === "en cours");
      if (e) { const resp = await r.response().catch(() => null); e.etat = resp ? `fini ${resp.status()}` : "fini sans reponse"; }
    });
    c.page.on("requestfailed", (r) => {
      const e = requetes.find((x) => x.url === r.url() && x.etat === "en cours");
      if (e) e.etat = `ECHEC ${r.failure()?.errorText || "?"}`;
    });
    await c.page.waitForTimeout(8000);
    for (let i = 0; i < 3; i++) {
      await c.page.waitForLoadState("networkidle", { timeout: 15000 }).catch((e) => console.log("networkidle timeout:", e.message));
      const stuckNow = requetes.filter((r) => r.etat === "en cours").length;
      console.log(`tour ${i}: en cours=${stuckNow}, total vu=${requetes.length}`);
      if (stuckNow === 0 && requetes.length > 0) break;
      await c.page.waitForTimeout(5000);
    }
    out.requetes_en_cours = requetes.filter((r) => r.etat === "en cours").map((r) => r.url);
    out.requetes_finies = requetes.filter((r) => r.etat !== "en cours").map((r) => `${r.etat} ${r.url}`);
    console.log("requetes en cours:", JSON.stringify(out.requetes_en_cours));
    console.log("requetes finies:", JSON.stringify(out.requetes_finies));
    out.accueil_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 4000)).catch((e) => "ECHEC: " + e.message);
    await c.page.screenshot({ path: join(DIR, "recon-accueil.png"), fullPage: true }).catch(() => {});
    console.log("--- accueil texte (debut) ---");
    console.log(out.accueil_texte);
    out.menu_plan_direct_visible = await c.page.locator('[data-anker="menue-eintrag-plan"]').count().then((n) => n > 0).catch(() => false);
    out.menu_groupe_planung_visible = await c.page.locator('[data-anker="menue-gruppe-PLANUNG"]').count().then((n) => n > 0).catch(() => false);
    console.log("menu_plan_direct_visible:", out.menu_plan_direct_visible, "menu_groupe_planung_visible:", out.menu_groupe_planung_visible);
    if (!out.menu_plan_direct_visible && out.menu_groupe_planung_visible) {
      await c.page.locator('[data-anker="menue-gruppe-PLANUNG"]').click().catch(() => {});
      await c.page.waitForTimeout(500);
    }

    // ---- plan (S028) ----
    await c.page.locator('[data-anker="menue-eintrag-plan"]').click({ timeout: 20000 });
    await c.page.waitForTimeout(1500);
    out.plan_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 6000)).catch((e) => "ECHEC: " + e.message);
    await c.page.screenshot({ path: join(DIR, "recon-plan.png"), fullPage: true }).catch(() => {});
    out.plan_k2_gemeldet_count = await c.page.locator('[data-anker="k2-gemeldet"]').count().catch(() => -1);
    out.plan_k2_abgerechnet_count = await c.page.locator('[data-anker="k2-abgerechnet"]').count().catch(() => -1);
    out.plan_assistent_bouton_present = await c.page.locator('[data-anker="plan-assistent-knopf"]').count().then((n) => n > 0).catch(() => false);
    console.log("plan: gemeldet=", out.plan_k2_gemeldet_count, "abgerechnet=", out.plan_k2_abgerechnet_count, "assistent=", out.plan_assistent_bouton_present);
    for (const nom of ["M01", "M02", "M03", "M04", "M05", "Muster", "Beispiel"]) {
      out["plan_mentionne_" + nom] = (out.plan_texte || "").includes(nom);
    }

    // ---- unbest (S034) ----
    out.menu_unbest_direct_visible = await c.page.locator('[data-anker="menue-eintrag-unbest"]').count().then((n) => n > 0).catch(() => false);
    out.menu_groupe_kommunikation_visible = await c.page.locator('[data-anker="menue-gruppe-KOMMUNIKATION"]').count().then((n) => n > 0).catch(() => false);
    if (!out.menu_unbest_direct_visible && out.menu_groupe_kommunikation_visible) {
      await c.page.locator('[data-anker="menue-gruppe-KOMMUNIKATION"]').click().catch(() => {});
      await c.page.waitForTimeout(500);
    }
    await c.page.locator('[data-anker="menue-eintrag-unbest"]').click({ timeout: 20000 });
    await c.page.waitForTimeout(1500);
    out.unbest_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 6000)).catch((e) => "ECHEC: " + e.message);
    await c.page.screenshot({ path: join(DIR, "recon-unbest.png"), fullPage: true }).catch(() => {});
    out.unbest_rows_count = await c.page.locator(".ub-row").count().catch(() => -1);
    out.unbest_rueckmeldung_erfassen_count = await c.page.getByText("Rückmeldung erfassen").count().catch(() => -1);
    out.unbest_entschieden_count = await c.page.locator('[data-anker="bestaetigung.entschieden"]').count().catch(() => -1);
    console.log("unbest: rows=", out.unbest_rows_count, "boutons erfassen=", out.unbest_rueckmeldung_erfassen_count, "entschieden=", out.unbest_entschieden_count);
    for (const nom of ["M01", "M02", "M03", "M04", "M05", "Muster", "Beispiel"]) {
      out["unbest_mentionne_" + nom] = (out.unbest_texte || "").includes(nom);
    }
  } catch (e) {
    out.erreur = String((e && e.message) || e);
    console.error("ECHEC recon:", out.erreur);
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  const pfad = join(DIR, `recon-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
