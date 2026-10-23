// ============================================================
//  SIM5-2026-10-21 · (c) RES-MUET, ajoute au creneau (b)(e) : une Rueckmeldung
//  d'un sujet du jeu (Alice/Benoit/Cem/Daria Muster, Elena Beispiel) peut-
//  elle etre decidee sans detour, le retour tente, et le mot vu a
//  l'Einsatzleitung ? Si aucune Rueckmeldung n'est en attente pour l'un des
//  5, on n'invente rien -- "(c) non exerce" avec la raison exacte.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";

const NOMS_PERMIS = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("MESURE-C-RES-MUET");
  const out = { quand_debut: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 1000 });
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);

    await c.page.locator('[data-anker="menue-oeffnen"]').first().click({ timeout: 5000 }).catch(() => {});
    await c.page.waitForTimeout(300);
    const unbestBtn = c.page.locator('button[data-view="unbest"]').first();
    out.entree_menu_unbest_presente = await unbestBtn.count();
    if (!out.entree_menu_unbest_presente) throw new Error("entree de menu unbest absente");
    await unbestBtn.click({ timeout: 5000 }).catch(() => {});
    await c.page.waitForTimeout(800);
    await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 }).catch(() => {});
    await c.page.waitForTimeout(1000);
    out.url = await c.page.evaluate(() => location.pathname).catch(() => null);

    // Rueckmeldungen en attente (UnbestaetigtBoard.jsx l.791, data-anker="bestaetigung.rueckmeldung").
    const rueckmeldungs = c.page.locator('[data-anker="bestaetigung.rueckmeldung"]');
    const nRueck = await rueckmeldungs.count();
    out.n_rueckmeldungen_en_attente = nRueck;
    const details = [];
    for (let i = 0; i < nRueck; i++) {
      const bloc = rueckmeldungs.nth(i);
      const texte = await bloc.innerText().catch(() => "");
      const nomDetecte = NOMS_PERMIS.find((n) => texte.includes(n));
      details.push({ i, nom_detecte: nomDetecte || null, extrait: texte.slice(0, 120) });
    }
    out.rueckmeldungs_detail = details;

    const cible = details.find((d) => d.nom_detecte);
    if (!cible) {
      out.statut = "NON_EXERCE";
      out.raison = nRueck === 0
        ? "aucune Rueckmeldung en attente a l'ecran unbest (0 ligne bestaetigung.rueckmeldung) -- rien a decider sans inventer un sujet/evenement, conforme a la regle 'jamais de valeur inventee'."
        : `${nRueck} Rueckmeldung(s) en attente mais aucune ne nomme l'un des 5 sujets du jeu (Alice/Benoit/Cem/Daria Muster, Elena Beispiel) -- rien decide sans detour.`;
      await c.page.screenshot({ path: join(dir, "unbest-ecran.png"), fullPage: false }).catch(() => {});
    } else {
      // Decider : valider (bestaetigung.rueck-validieren) sur le sujet trouve, puis verifier le mot a l'Einsatzleitung.
      const bloc = rueckmeldungs.nth(cible.i);
      const btn = bloc.locator('[data-anker="bestaetigung.rueck-validieren"]');
      out.bouton_validieren_present = await btn.count();
      if (!out.bouton_validieren_present) {
        out.statut = "NON_EXERCE";
        out.raison = `bouton de validation absent pour le sujet ${cible.nom_detecte} -- rien decide sans detour.`;
      } else {
        await btn.first().click({ timeout: 8000 }).catch((e) => { out.clic_erreur = e.message; });
        await c.page.waitForTimeout(800);
        out.toasts_apres = await c.page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
        await c.page.screenshot({ path: join(dir, "apres-validation.png"), fullPage: false }).catch(() => {});
        // Relecture : le mot doit se voir a l'Einsatzleitung apres rechargement.
        await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
        await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 1000 });
        const unbestBtn2 = c.page.locator('[data-anker="menue-oeffnen"]').first();
        await unbestBtn2.click({ timeout: 5000 }).catch(() => {});
        await c.page.waitForTimeout(300);
        await c.page.locator('button[data-view="unbest"]').first().click({ timeout: 5000 }).catch(() => {});
        await c.page.waitForTimeout(1000);
        out.ligne_entschieden_apres_reload = await c.page.locator('[data-anker="bestaetigung.entschieden"]').count();
        await c.page.screenshot({ path: join(dir, "apres-reload-entschieden.png"), fullPage: false }).catch(() => {});
        out.statut = "EXERCE";
      }
    }

    out.quand_fin = new Date().toISOString();
  } catch (e) {
    out.erreur_fatale = e.message;
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `mesure-c-res-muet-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
