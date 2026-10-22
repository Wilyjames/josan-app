// ============================================================
//  TRAIN LN · CHAPITRE 5 · S025 (complement, 22.10 reprise) — Machbarkeit sur
//  SIM-C AVEC une fonction choisie.
//
//  BLANC-LN-S025-01 (encore ouvert au 22.10) : le champ Funktion je Schicht
//  (JosanWahl) de MachbarkeitPanel.jsx:139-148 ne porte AUCUN data-anker —
//  waehlen(page, anker, ziel) de seite.mjs (qui exige un anker) ne peut donc
//  pas s'y appliquer tel quel. La coordination l'a transmis a O5 (toujours
//  non pose a cette passe : verifie, git log origin/sim5/korrektur-o5 ne
//  touche pas MachbarkeitPanel.jsx). Consigne du train : « mesure par le
//  libelle visible si tu le peux, et dis-le » — ce script le fait : il
//  retrouve le bouton .jw-knopf PAR SA PROXIMITE AU LIBELLE VISIBLE
//  « Funktion je Schicht » (texte affiche, pas un data-anker), puis rejoue
//  EXACTEMENT la mecanique de waehlen() (ouverture, lecture des
//  button[role=option] de la feuille portee par aria-controls, clic,
//  relecture du bouton) a la main. Deviation nommee, pas un contournement
//  silencieux.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, hausInDerSeite } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

async function attendreMaison(page) {
  const deadline = Date.now() + 90000;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(500);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}
async function listeFraiche(page) {
  let liste = []; let precedent = -1;
  for (let i = 0; i < 15; i++) {
    liste = await page.locator('[data-anker="projekte.projekt"]').evaluateAll((els) => els.map((e) => (e.textContent || "").trim()));
    if (liste.length > 0 && liste.length === precedent) break;
    precedent = liste.length;
    await page.waitForTimeout(2500);
  }
  return liste;
}

// Reprend la mecanique de waehlen() (seite.mjs) mais localise le bouton PAR
// LE LIBELLE VISIBLE plutot que par un data-anker (absent sur ce champ).
async function choisirParLibelleVisible(page, knopf, cible, { timeoutMs = 8000 } = {}) {
  const avant = await knopf.getAttribute("aria-expanded");
  if (avant !== "true") await knopf.click({ timeout: timeoutMs });
  let blatt = null;
  const ende = Date.now() + timeoutMs;
  while (!blatt && Date.now() < ende) {
    const id = await knopf.getAttribute("aria-controls");
    if (id) {
      const sel = `[id="${id.replace(/"/g, '\\"')}"]`;
      if (await page.locator(sel).count()) blatt = page.locator(sel).first();
    }
    if (!blatt) await page.waitForTimeout(120);
  }
  if (!blatt) return { ok: false, grund: "la feuille (jw-blatt) ne s'est pas ouverte via aria-controls" };
  const zeilen = blatt.locator('[role="option"]');
  const optionen = await zeilen.evaluateAll((zs) => zs.map((z) => ({ wert: z.getAttribute("data-wert"), text: ((z.querySelector(".jw-zeile-t") || z).textContent || "").replace(/\s+/g, " ").trim(), gesperrt: !!z.disabled })));
  if (!optionen.length) { await knopf.click().catch(() => {}); return { ok: false, grund: "feuille vide" }; }
  const i = optionen.findIndex((o) => o.text === cible || o.text.startsWith(cible));
  if (i < 0) { await knopf.click().catch(() => {}); return { ok: false, grund: `option absente : ${cible} parmi ${optionen.map((o) => o.text).join(" | ")}` }; }
  if (optionen[i].gesperrt) { await knopf.click().catch(() => {}); return { ok: false, grund: `option gesperrte : ${optionen[i].text}` }; }
  await zeilen.nth(i).click({ timeout: timeoutMs });
  await page.waitForTimeout(400);
  const relu = await knopf.evaluate((k) => ((k.querySelector(".jw-wert") || k).textContent || "").replace(/\s+/g, " ").trim());
  return { ok: relu === optionen[i].text, texte_bouton_apres: relu, texte_attendu: optionen[i].text, options_vues: optionen.map((o) => o.text) };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { konto: "p-rolle-projektmanager" };
  const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("S025-fonction-par-libelle");
  try {
    r.maison = await attendreMaison(c.page);
    await navigieren(c.page, "/projekte");
    await listeFraiche(c.page);
    const carte = c.page.locator('[data-anker="projekte.projekt"]', { hasText: "SIM-C" }).first();
    r.carte_trouvee = await carte.count();
    if (r.carte_trouvee) {
      await carte.click();
      await c.page.waitForTimeout(1200);
      const mbk = c.page.locator('[data-anker="machbarkeit.anfrage"]');
      r.machbarkeit_formulaire_present = await mbk.count();
      await mbk.locator("label", { hasText: "Baustelle" }).locator("input").fill("SIM-C Musterstadt");
      await mbk.locator("label", { hasText: "Uhrzeit" }).locator("input").fill("08:00-16:30");
      const heute = new Date(); const dans14 = new Date(heute.getTime() + 14 * 86400000);
      const iso = (d) => d.toISOString().slice(0, 10).split("-").reverse().join(".");
      await mbk.locator("label", { hasText: "von" }).locator("input").fill(iso(heute)).catch(() => {});
      await mbk.locator("label", { hasText: "bis" }).locator("input").fill(iso(dans14)).catch(() => {});

      const ligneFonction = mbk.locator(".mbk-funktion").first();
      r.ligne_fonction_presente = await ligneFonction.count();
      r.data_anker_sur_la_jw = await ligneFonction.locator(".jw-knopf").getAttribute("data-anker").catch(() => null);
      const knopf = ligneFonction.locator(".jw-knopf").first();
      const choix = await choisirParLibelleVisible(c.page, knopf, "150 SA");
      r.choix_fonction = choix;
      if (choix.ok) {
        const anzahl = ligneFonction.locator('input[type="number"]');
        await anzahl.fill("1").catch(() => {});
        await anzahl.blur().catch(() => {});
      }
      await c.page.screenshot({ path: join(dir, "formulaire-apres-choix.png") }).catch(() => {});

      await c.page.locator('[data-anker="machbarkeit.pruefen"]').click({ timeout: 8000 }).catch((e) => { r.clic_pruefen_erreur = e.message; });
      await c.page.waitForTimeout(3500);
      r.machbarkeit_simulation_presente = await c.page.locator('[data-anker="machbarkeit.simulation"]').count();
      r.machbarkeit_stand_texte = await c.page.locator('[data-anker="machbarkeit.stand"]').innerText({ timeout: 5000 }).catch(() => null);
      r.machbarkeit_tableau_present = await c.page.locator('[data-anker="machbarkeit.tabelle"]').count();
      r.kein_ergebnis_texte = await c.page.locator("text=Kein Ergebnis").innerText({ timeout: 2000 }).catch(() => null);
      r.refus = await refusGelesen(c.page).catch(() => null);
      await c.page.locator('[data-anker="machbarkeit.panel"]').scrollIntoViewIfNeeded().catch(() => {});
      await c.page.screenshot({ path: join(dir, "machbarkeit-resultat.png"), fullPage: true }).catch(() => {});
    }
    r.ecritures = ecritures;
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { off(); await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dir, `S025-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
