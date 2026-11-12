// ============================================================
//  SIM5-2026-10-21 · 22.10 14h20 (ordre relaye de le propriétaire) — QUATRE
//  NOUVELLES BAUSTELLEN D/E/F/G, meme gabarit que A/B/C, sur KW45, SOUS
//  p-rolle-master, pour elargir la surface de test.
//
//  Aucune des quatre n'existe dans paket/03-FIXTURE-5-MA.json#sites (qui ne
//  nomme que A/B/C) : Kunde et horaire sont donc des valeurs ASSUMEES, pas
//  une donnee de fixture -- nommees comme telles dans la preuve, jamais
//  presentees comme un fait du contrat (loi du 15.10 : rien d'invente SANS
//  le dire). A-Nummer/Treffpunkt/Ansprechpartner restent vides (muets dans
//  tout le chapitre 6, meme regle que A/B/C).
//
//  UN SITE PAR APPEL (variable d'env SITE_JSON), poussee separement par
//  l'appelant : la tentative groupee B+C du 22.10 matin avait echoue en
//  silence (debounce de sauvegarde + rechargements trop rapproches).
//
//  22.10 ~14h35 : la PREMIERE version de ce script bouclait les 5 jours dans
//  la MEME session sans rechargement entre eux -- sur D, SEUL Di a persiste
//  (Mo/Mi/Do/Fr perdus ou jamais ecrits, cartographie faite par lecture
//  separee). CORRIGE : UN SEUL JOUR PAR APPEL (variable d'env JOUR_INDEX),
//  avec rechargement + relecture INTEGRES a CE script -- la boucle externe
//  (bash) controle l'espacement entre les jours, comme pour A/B/C.
//
//  Reutilise creerUnChantier()/assurerSemaineKW45() mot pour mot depuis
//  chap6-s027-bis-repose-kw45.mjs (meme mecanisme, meme preuve).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, fuellen, schreibungenAbwarten, waehlen } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const JOURS_OUVRES = [0, 1, 2, 3, 4]; // Lundi=0 .. Vendredi=4

async function assurerSemaineKW45(page, dir) {
  const out = {};
  out.wp_avant = await page.locator(".wp").first().innerText().catch(() => null);
  out.deja_dessus_avant_selection = !!(out.wp_avant && /\bKW\s*45\b/.test(out.wp_avant));
  out.choix_explicite = await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  await page.waitForTimeout(500);
  out.wp_apres = await page.locator(".wp").first().innerText().catch(() => null);
  out.sur_kw45 = !!(out.wp_apres && /\bKW\s*45\b/.test(out.wp_apres));
  await page.screenshot({ path: join(dir, "semaine-kw45.png"), fullPage: false }).catch(() => {});
  return out;
}

async function creerUnChantier(page, site, dIndex, dir) {
  const r = { site: site.id, ref: site.ref, titre: site.title, jour_index: dIndex };
  r.horaire_assume = `${site.start}-${site.end}`;

  const boutonsAvant = await page.locator(".wm-linie-neu .wm-slot").count();
  r.boutons_avant = boutonsAvant;
  if (dIndex >= boutonsAvant) { r.erreur = `index de jour ${dIndex} hors bornes (${boutonsAvant} colonnes)`; return r; }

  const bouton = page.locator(".wm-linie-neu .wm-slot").nth(dIndex);
  await bouton.scrollIntoViewIfNeeded().catch(() => {});
  await bouton.click({ timeout: 10000 }).catch((e) => { r.clic_erreur = e.message; });
  await page.waitForTimeout(1200);
  let posee = await wiederholtPruefen(async () => {
    const n = await page.locator("#k2-detail .k2-name").count();
    return { ok: n > 0 };
  }, { timeoutMs: 8000, taktMs: 300 });
  r.kasten_ouvert_playwright_click = posee.ok;
  if (!posee.ok) {
    r.essai2_clic_natif = await page.evaluate((idx) => {
      const els = document.querySelectorAll(".wm-linie-neu .wm-slot");
      const el = els[idx];
      if (!el) return { ok: false, grund: "element absent a cet index au moment du clic natif" };
      el.click();
      return { ok: true, nb_boutons: els.length };
    }, dIndex).catch((e) => ({ ok: false, grund: e.message }));
    posee = await wiederholtPruefen(async () => {
      const n = await page.locator("#k2-detail .k2-name").count();
      return { ok: n > 0 };
    }, { timeoutMs: 8000, taktMs: 300 });
    r.kasten_ouvert_clic_natif = posee.ok;
  }
  r.kasten_ouvert = posee.ok;
  if (!posee.ok) {
    r.erreur = "le Kasten ouvert (#k2-detail) ne s'est pas pose apres le clic (playwright ET natif)";
    await page.screenshot({ path: join(dir, `ECHEC-${site.id}-j${dIndex}-apres-clic.png`), fullPage: true }).catch(() => {});
    return r;
  }

  // StabilesFeld.jsx (le ".k2-name") adopte la valeur EXTERNE au blur si elle
  // ne correspond pas encore a notre derniere emission -- un .fill() instantane
  // suivi d'un .blur() immediat peut donc perdre la frappe si le store local
  // n'a pas encore rattrape. .pressSequentially() + une marge avant le blur
  // laisse le temps a onChange/onCommit de faire son tour (meme remede que
  // GeduldigesFeld documente ailleurs dans cette campagne).
  const nomChamp = page.locator("#k2-detail .k2-name");
  await nomChamp.click();
  await nomChamp.fill("");
  await nomChamp.pressSequentially(site.title, { delay: 35 });
  await page.waitForTimeout(500);
  await nomChamp.blur().catch(() => {});
  await page.waitForTimeout(600);

  const fk = await fuellen(page, "k2-kunde-feld", site.kunde, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  r.kunde_fuellen = fk;

  const fu = await fuellen(page, "kasten-uhrzeit", `${site.start}-${site.end}`, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  r.uhrzeit_fuellen = fu;

  const fp = await fuellen(page, "kasten-pnr", site.ref, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  r.pnr_fuellen = fp;

  const fa = await fuellen(page, "kasten-adresse", "Musterstadt", { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  r.adresse_fuellen = fa;

  await schreibungenAbwarten(page, { timeoutMs: 20000 }).catch(() => {});
  await page.waitForTimeout(800);
  r.refus_apres_saisie = await refusGelesen(page).catch(() => null);

  await page.locator("#k2-detail").screenshot({ path: join(dir, `kasten-${site.id}-j${dIndex}-rempli.png`) }).catch((e) => { r.capture_erreur = e.message; });

  r.nom_apres = await page.locator("#k2-detail .k2-name").inputValue().catch(() => null);
  r.kunde_apres = await page.locator('[data-anker="k2-kunde-feld"]').first().inputValue().catch(() => null);
  r.uhrzeit_apres = await page.locator('[data-anker="kasten-uhrzeit"]').first().inputValue().catch(() => null);
  r.pnr_apres = await page.locator('[data-anker="kasten-pnr"]').first().inputValue().catch(() => null);
  r.adresse_apres = await page.locator('[data-anker="kasten-adresse"]').first().inputValue().catch(() => null);

  await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(400);
  return r;
}

async function main() {
  const site = JSON.parse(process.env.SITE_JSON);
  const dIndex = Number(process.env.JOUR_INDEX);
  if (!JOURS_OUVRES.includes(dIndex)) throw new Error("JOUR_INDEX doit valoir 0..4 (Mo..Fr)");
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("S027-DEF-G-" + site.id);
  const out = { konto: "p-rolle-master", quand: new Date().toISOString(), site, jour_index: dIndex };
  const c = await ouvrirCompte(browser, "p-rolle-master", { pfad: "/plan" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);
    const posee = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(hausInDerSeite);
      return { ok: h.haus || h.profilwahl || h.formular, ...h };
    }, { timeoutMs: 90000, taktMs: 500 });
    out.maison_posee = posee;
    if (!posee.ok) throw new Error("la maison ne s'est pas posee sur /plan");

    out.assurer_semaine = await assurerSemaineKW45(c.page, dir);
    if (!out.assurer_semaine.sur_kw45) throw new Error("KW45 non confirmee — aucune creation tentee");

    out.jour = await creerUnChantier(c.page, site, dIndex, dir);
    console.log(`  ${site.id} jour ${dIndex} : ${out.jour.erreur ? "ECHEC — " + out.jour.erreur : "cree, nom_apres=" + JSON.stringify(out.jour.nom_apres)}`);

    // Relecture APRES RECHARGEMENT COMPLET -- persistance reelle, et bi exact
    // (necessaire pour une reprise/reparation ciblee si ce jour est perdu).
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    const posee2 = await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.maison_posee_apres_reload = posee2.ok;
    await navigieren(c.page, "/plan");
    await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 }).catch(() => {});
    await c.page.waitForTimeout(1500);
    const JOUR_LABEL = ["Mo", "Di", "Mi", "Do", "Fr"][dIndex];
    out.verif_apres_reload = await c.page.evaluate(({ titre, jourLabel }) => {
      const lignes = Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'));
      const matches = lignes.filter((l) => (l.querySelector(".wm-zl-name")?.textContent || "").trim() === titre);
      return matches.map((l) => {
        const chips = Array.from(l.querySelectorAll(".daychip"));
        const on = chips.filter((c) => c.className.includes(" on")).map((c) => (c.textContent || "").trim());
        return { on_jours: on, porte_ce_jour: on.includes(jourLabel) };
      });
    }, { titre: site.title, jourLabel: JOUR_LABEL }).catch((e) => ({ erreur: e.message }));
    out.n_lignes_portant_ce_jour = Array.isArray(out.verif_apres_reload) ? out.verif_apres_reload.filter((x) => x.porte_ce_jour).length : 0;
    await c.page.screenshot({ path: join(dir, `apres-reload-j${dIndex}.png`), fullPage: false }).catch(() => {});

    out.ecritures = ecritures;
  } catch (e) {
    out.erreur_en_cours_de_route = e.message;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `S027-DEF-G-${site.id}-j${dIndex}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log("RESUME:", site.id, "jour", dIndex, "lignes portant ce jour apres reload:", out.n_lignes_portant_ce_jour);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
