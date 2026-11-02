// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 6 · S027 quater — CREER B ET C SUR KW45,
//  UN JOUR A LA FOIS, AVEC RECHARGEMENT COMPLET ENTRE CHAQUE CREATION.
//
//  Correctif tire de la mesure de ce run (chap6-s027-bis, puis l'audit) :
//  cree 5 Kasten d'affilee dans la MEME session laisse des champs tronques
//  de facon differente sur chaque ligne — collision de sauvegarde deja nommee
//  ce matin (« chaque site cree seul a reussi »). Ce script cree et REMPLIT
//  UN SEUL jour, puis RECHARGE LA PAGE ET RELIT la ligne avant de creer le
//  jour suivant — jamais deux creations rapprochees sans un rechargement
//  entre les deux.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, fuellen, schreibungenAbwarten, waehlen } from "./aides.mjs";
import { refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const RUN_DIR = join(ICI, "..", "..");
const FIXTURE = JSON.parse(readFileSync(join(RUN_DIR, "paket", "03-FIXTURE-5-MA.json"), "utf8"));
const JOURS_OUVRES = [0, 1, 2, 3, 4]; // Lundi=0 .. Vendredi=4

async function selectionnerKW45(page) {
  const r = await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 8000 });
  await page.waitForTimeout(800);
  return r;
}

async function creerUnJour(page, site, dIndex, dir) {
  const r = { site: site.id, ref: site.ref, titre: site.title, jour_index: dIndex };
  const dayShift = (FIXTURE.day_shifts || []).find((x) => x.site === site.id);
  r.horaire_fixture = dayShift ? `${dayShift.start}-${dayShift.end}` : null;

  const bouton = page.locator(".wm-linie-neu .wm-slot").nth(dIndex);
  await bouton.scrollIntoViewIfNeeded().catch(() => {});
  await bouton.click({ timeout: 10000 }).catch((e) => { r.clic_erreur = e.message; });
  await page.waitForTimeout(1000);
  const posee = await wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail .k2-name").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
  r.kasten_ouvert = posee.ok;
  if (!posee.ok) { r.erreur = "kasten non ouvert"; return r; }

  const nomChamp = page.locator("#k2-detail .k2-name");
  await nomChamp.click();
  await nomChamp.fill(site.title);
  await nomChamp.blur().catch(() => {});
  await page.waitForTimeout(400);
  r.kunde_fuellen = await fuellen(page, "k2-kunde-feld", "KUNDE-MUSTER", { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  // Mesure de ce run (voir evidence/S027-ter-completer-A + diagnostics) :
  // `kasten-uhrzeit` est un GeduldigesFeld (src/components/GeduldigesFeld.jsx)
  // dont l'etat local ne se met a jour que par de VRAIS evenements de frappe ;
  // `fuellen()` (un seul `.fill()` puis `.blur()` immediat) course React et
  // retombe parfois a vide, SANS ERREUR visible — deux lignes sur cinq l'ont
  // perdu deux fois de suite dans ce run. `.type()` caractere par caractere,
  // avec un delai, l'a corrige a coup sur sur les deux lignes concernees :
  // on l'emploie ici pour CE champ precisement, au lieu de `fuellen()`.
  if (dayShift) {
    const uhr = page.locator('[data-anker="kasten-uhrzeit"]').first();
    const valeur = `${dayShift.start}-${dayShift.end}`;
    await uhr.click({ timeout: 8000 }).catch((e) => { r.uhrzeit_fuellen = { ok: false, grund: e.message }; });
    if (!r.uhrzeit_fuellen) {
      await uhr.type(valeur, { delay: 60 }).catch((e) => { r.uhrzeit_fuellen = { ok: false, grund: e.message }; });
      await uhr.blur().catch(() => {});
      await page.waitForTimeout(500);
      r.uhrzeit_fuellen = { ok: true, art: "type", valeur };
    }
  }
  r.pnr_fuellen = await fuellen(page, "kasten-pnr", site.ref, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  r.adresse_fuellen = await fuellen(page, "kasten-adresse", "Musterstadt", { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));

  await schreibungenAbwarten(page, { timeoutMs: 20000 }).catch(() => {});
  await page.waitForTimeout(1000);
  r.refus_apres_saisie = await refusGelesen(page).catch(() => null);

  r.nom_apres = await page.locator("#k2-detail .k2-name").inputValue().catch(() => null);
  r.kunde_apres = await page.locator('[data-anker="k2-kunde-feld"]').first().inputValue().catch(() => null);
  r.uhrzeit_apres = await page.locator('[data-anker="kasten-uhrzeit"]').first().inputValue().catch(() => null);
  r.pnr_apres = await page.locator('[data-anker="kasten-pnr"]').first().inputValue().catch(() => null);
  r.adresse_apres = await page.locator('[data-anker="kasten-adresse"]').first().inputValue().catch(() => null);
  await page.locator("#k2-detail").screenshot({ path: join(dir, `${site.id}-j${dIndex}-juste-apres.png`) }).catch(() => {});

  await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(300);
  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("S027-quater-BC-isole");
  const konto = process.env.SIM5_KONTO || "p-rolle-einsatzleiter";
  const out = { konto, quand: new Date().toISOString(), resultats: [] };
  const c = await ouvrirCompte(browser, konto, { pfad: "/plan" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);

    const siteFiltre = process.env.SIM5_SITE_SEUL;
    const sites = siteFiltre ? FIXTURE.sites.filter((s) => siteFiltre.split(",").includes(s.id)) : FIXTURE.sites.filter((s) => s.id !== "A");
    for (const site of sites) {
      for (const dIndex of JOURS_OUVRES) {
        await selectionnerKW45(c.page);
        const r = await creerUnJour(c.page, site, dIndex, dir);
        // RECHARGEMENT COMPLET avant de relire ET avant la prochaine creation.
        await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
        await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
        await selectionnerKW45(c.page);
        // Relecture par correspondance de titre + jour (l'ordre des lignes
        // peut changer d'une ligne a l'autre selon l'insertion).
        r.apres_reload = await c.page.evaluate((titre) => {
          const zeilen = Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'));
          return zeilen.map((z) => (z.querySelector(".wm-zl-name")?.textContent || "").trim()).filter((t) => t === titre).length;
        }, site.title).catch(() => null);
        out.resultats.push(r);
        console.log(`  ${site.id} (${site.ref}) jour ${dIndex} : ${r.erreur ? "ECHEC — " + r.erreur : "nom_apres=" + JSON.stringify(r.nom_apres) + " occurrences_apres_reload=" + r.apres_reload}`);
      }
    }
    out.ecritures = ecritures;
  } catch (e) {
    out.erreur_en_cours_de_route = e.message;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `S027-quater-BC-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
