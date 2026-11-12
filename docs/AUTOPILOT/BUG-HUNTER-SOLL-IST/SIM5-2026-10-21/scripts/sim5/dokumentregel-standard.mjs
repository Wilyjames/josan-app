// ============================================================
//  SIM5-2026-10-21 · 22.10 14h30 — LE PROPRIÉTAIRE LEVE LE VERROU DES QUALIFICATIONS.
//
//  CONSIGNES-SIM5.md §0bis (22.10 14h30) : le staging porte dokumentRegel=
//  "auch_fehlend" (strict, reste d'une campagne anterieure) au lieu du
//  standard "nur_abgelaufen". Decision de le propriétaire : remettre le STANDARD,
//  sous master, Stammdaten (/stamm), Sec "NACHWEISE — SPERRREGEL FUR DIE
//  PLANUNG" (darfDokRegel), radio data-anker="verwaltung.dokumentregel.<r>".
//  Le changement passe par une confirmation (frage(), `.frage-bg button.
//  btn-prim`) puis `dokumentRegelSetzen` (repository.js) qui ecrit l'etat et
//  pose une ligne de Verlauf. On note la valeur d'AVANT (pour pouvoir la
//  rendre) et le motif exact demande par la consigne.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, schreibungenAbwarten } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const CIBLE = "nur_abgelaufen";
const METHODES_ECRITURE = new Set(["POST", "PATCH", "PUT", "DELETE"]);

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("DOKUMENTREGEL-STANDARD");
  const out = { konto: "p-rolle-master", quand: new Date().toISOString() };
  const ecritures = [];
  const c = await ouvrirCompte(browser, "p-rolle-master", { pfad: "/stamm" });
  const ecouteur = async (response) => {
    try {
      const req = response.request();
      const m = req.method();
      if (!METHODES_ECRITURE.has(m)) return;
      const u = new URL(response.url());
      if (u.host !== hotes.staging) return;
      let corps = null;
      try { corps = (await response.text()).slice(0, 2000); } catch (e) { corps = `(corps illisible: ${e.message})`; }
      ecritures.push({ horodatage: new Date().toISOString(), methode: m, chemin: u.pathname, statut: response.status(), corps });
    } catch {}
  };
  c.context.on("response", ecouteur);
  try {
    const posee = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(hausInDerSeite);
      return { ok: h.haus || h.profilwahl || h.formular, ...h };
    }, { timeoutMs: 90000, taktMs: 500 });
    out.maison_posee = posee;
    if (!posee.ok) throw new Error("la maison ne s'est pas posee sur /stamm");
    await navigieren(c.page, "/stamm");
    await c.page.waitForTimeout(1500);
    out.pathname = await c.page.evaluate(() => location.pathname).catch(() => null);
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);

    const radioStrict = c.page.locator('[data-anker="verwaltung.dokumentregel.auch_fehlend"]');
    const radioStandard = c.page.locator('[data-anker="verwaltung.dokumentregel.nur_abgelaufen"]');
    out.section_presente = (await radioStrict.count()) > 0 && (await radioStandard.count()) > 0;
    if (!out.section_presente) {
      out.erreur = "radios verwaltung.dokumentregel introuvables sur /stamm (darfDokRegel refuse, ou chemin faux)";
      await c.page.screenshot({ path: join(dir, "section-introuvable.png"), fullPage: true }).catch(() => {});
    } else {
      out.avant_checked_strict = await radioStrict.isChecked().catch(() => null);
      out.avant_checked_standard = await radioStandard.isChecked().catch(() => null);
      out.avant = out.avant_checked_strict ? "auch_fehlend" : (out.avant_checked_standard ? "nur_abgelaufen" : "inconnu");
      await radioStrict.scrollIntoViewIfNeeded().catch(() => {});
      await c.page.screenshot({ path: join(dir, "avant.png") }).catch(() => {});

      if (out.avant === CIBLE) {
        out.saute = "deja au standard nur_abgelaufen, aucun geste necessaire";
      } else {
        await radioStandard.click({ timeout: 8000 });
        const modal = c.page.locator(".frage-bg");
        const vue = await wiederholtPruefen(async () => ({ ok: (await modal.count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
        out.modal_pose = vue.ok;
        if (vue.ok) {
          out.modal_texte = await modal.locator(".frage-b").innerText().catch(() => null);
          await c.page.screenshot({ path: join(dir, "modal-confirmation.png") }).catch(() => {});
          const okBtn = modal.locator(".m-actions button.btn-prim");
          await okBtn.click({ timeout: 8000 });
          await schreibungenAbwarten(c.page, { timeoutMs: 15000 }).catch(() => {});
          await c.page.waitForTimeout(1200);
          out.toast_apres = await c.page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
          out.checked_standard_juste_apres = await radioStandard.isChecked().catch(() => null);
          await c.page.screenshot({ path: join(dir, "apres-confirmation.png") }).catch(() => {});

          // Relecture APRES RECHARGEMENT COMPLET -- persistance reelle.
          await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
          await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
          await navigieren(c.page, "/stamm");
          await c.page.waitForTimeout(1500);
          const radioStandard2 = c.page.locator('[data-anker="verwaltung.dokumentregel.nur_abgelaufen"]');
          out.checked_standard_apres_reload = await radioStandard2.isChecked().catch(() => null);
          await radioStandard2.scrollIntoViewIfNeeded().catch(() => {});
          await c.page.screenshot({ path: join(dir, "apres-reload.png") }).catch(() => {});
        } else {
          out.erreur = "modal de confirmation (.frage-bg) non pose apres clic";
        }
      }
    }
    out.ecritures = ecritures;
  } catch (e) {
    out.erreur_en_cours_de_route = e.message;
    out.ecritures = ecritures;
  } finally {
    c.context.off("response", ecouteur);
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `DOKUMENTREGEL-STANDARD-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
