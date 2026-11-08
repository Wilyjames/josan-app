// ============================================================
//  SIM5-2026-10-21 · DOPPELBELEGUNG — preuve a jouer APRES la pose du
//  train 3 (demande coordination 23.10 02h52). JAMAIS EXECUTE MAINTENANT,
//  verifie par `node --check` seulement.
//
//  But : inscrire DEUX FOIS le meme sujet du jeu sur la MEME Schicht
//  (meme Kasten/Baustelle-jour, deux lignes de personne differentes,
//  meme jour), et constater que le refus tombe AVEC SON MOTIF a l'ecran
//  -- la garde `doppelteZeileInSchicht` (App.jsx, branche
//  origin/sim5/train-3-compo, l.22426-22440), appelee sur l'ecriture du
//  champ "gemeldet" (et "abgerechnet"), toast `TAUSCH_REFUS_TEXT.doppelt`
//  = "Dieser Kollege ist an diesem Tag bereits eingeplant" (traduit dans
//  les six langues -- on capture le texte reel affiche, on ne presuppose
//  pas la langue de l'ecran).
//
//  Mecanisme de saisie reutilise de chap6-s028-equipes.mjs (deja prouve
//  sur ce staging) : bouton ".btn-addp" ajoute une ligne vide sur le
//  jour actif du Kasten ouvert (#k2-detail) ; [data-anker="k2-funktion"]
//  (par zeile pi) choisit la fonction ; NamensWahl
//  [data-anker="k2-gemeldet"][data-kasten][data-zeile] (meme zeile)
//  saisit le nom PAR CHOIX DANS LA LISTE (jamais fill libre -- le champ
//  n'est pas freieEingabe).
//
//  Prealable NON garanti : au dernier releve (23.10 02h42, avant train 3),
//  aucun des 5 sujets du jeu n'etait nommable sur aucune Schicht
//  (dokumentRegel/S028, BLANC-S028-chap3-lien-001). Si train 3 n'a pas
//  encore repare cela, LE PREMIER geste (pi=0) echouera deja -- ce
//  script le CONSTATE (section "premier_geste") et s'ARRETE SANS FORCER
//  le second geste : on ne peut pas mesurer un doublon sur une personne
//  qui n'a jamais ete inscrite une premiere fois. Rien n'est invente.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

// Bundle attendu (train 3), parametre par l'appelant -- un ecart n'arrete
// pas le script (note seulement), seul un build_servi ABSENT est fatal.
const BUILD_ATTENDU = process.env.BUILD_ATTENDU || null;

// Cas le plus simple : Baustelle A / lundi / Alice Muster (150 SA), le
// premier couple site+jour+sujet de chap6-s028-equipes.mjs -- deja connu
// de ce staging, rien de nouveau a decouvrir sur le chemin d'acces.
const SITE = "A";
const JOUR = "Mo";
const NOM = "Alice Muster";
const FONKTION = "150 SA";

async function selectionnerKW45(page) { await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 8000 }); await page.waitForTimeout(800); }

async function trouverLigne(page, { jourAttendu, siteAttendu }) {
  const lignes = await page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
    .map((z) => (z.querySelector(".wm-zl-name")?.textContent || "").trim()));
  for (let i = 0; i < lignes.length; i++) {
    if (!lignes[i].includes(`Musterstadt ${siteAttendu} -`)) continue;
    const ligne = page.locator('[data-anker="wochenplan.zeile"]').nth(i);
    await ligne.click();
    await wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
    const jours = await page.locator("#k2-detail .k2-days .daychip.on").allTextContents().catch(() => []);
    if (jours.includes(jourAttendu)) {
      const bi = await page.locator('#k2-detail [data-anker="kasten.duplizieren"]').first().getAttribute("data-id").catch(() => null);
      return { index: i, bi: bi != null ? Number(bi) : null };
    }
    await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(200);
  }
  return { index: -1, bi: null };
}

async function fonctionChoisir(page, { kasten, zeile }, fonction, { timeoutMs = 8000 } = {}) {
  const sel = page.locator(`#k2-detail [data-anker="k2-funktion"][data-kasten="${kasten}"][data-zeile="${zeile}"]`).first();
  await sel.waitFor({ state: "visible", timeout: timeoutMs });
  await sel.selectOption(fonction).catch((e) => ({ erreur: e.message }));
  await sel.evaluate((el) => el.dispatchEvent(new Event("change", { bubbles: true }))).catch(() => {});
  const relu = await sel.inputValue().catch(() => null);
  return { ok: relu === fonction, valeur_relue: relu };
}

async function namensWahlChoisir(page, { kasten, zeile }, nom, { timeoutMs = 8000 } = {}) {
  const conteneur = page.locator(`#k2-detail [data-anker="k2-gemeldet"][data-kasten="${kasten}"][data-zeile="${zeile}"]`).first();
  const feld = conteneur.locator('[data-anker="k2-gemeldet-feld"]');
  await feld.waitFor({ state: "visible", timeout: timeoutMs });
  await feld.click();
  await feld.press("Control+A").catch(() => {});
  await feld.press("Delete").catch(() => {});
  await feld.type(nom, { delay: 45 });
  const liste = conteneur.locator('[data-anker="k2-gemeldet-zeile"]');
  const trouve = await wiederholtPruefen(async () => {
    const n = await liste.count();
    for (let i = 0; i < n; i++) { const t = (await liste.nth(i).innerText().catch(() => "")).trim(); if (t.startsWith(nom)) return { ok: true, i }; }
    return { ok: false };
  }, { timeoutMs: 5000, taktMs: 200 });
  if (!trouve.ok) return { ok: false, grund: `« ${nom} » absent de la liste NamensWahl`, texte_liste: await liste.allTextContents().catch(() => []) };
  await liste.nth(trouve.i).click({ timeout: timeoutMs });
  await feld.blur().catch(() => {});
  const relu = await feld.inputValue().catch(() => null);
  return { ok: relu === nom, valeur_relue: relu };
}

async function lireKasten(page, { bi, nbPersonnes }) {
  return page.evaluate(({ bi, nbPersonnes }) => {
    const out = [];
    for (let pi = 0; pi < nbPersonnes; pi++) {
      const f = document.querySelector(`#k2-detail [data-anker="k2-funktion"][data-kasten="${bi}"][data-zeile="${pi}"]`);
      const g = document.querySelector(`#k2-detail [data-anker="k2-gemeldet"][data-kasten="${bi}"][data-zeile="${pi}"] [data-anker="k2-gemeldet-feld"]`);
      out.push({ pi, funktion: f ? f.value : null, gemeldet: g ? g.value : null });
    }
    return out;
  }, { bi, nbPersonnes });
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("DOPPELBELEGUNG");
  const out = { quand_debut: new Date().toISOString(), build_attendu: BUILD_ATTENDU, site: SITE, jour: JOUR, nom: NOM };
  const ecritures = [];
  const erreursConsole = [];

  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  c.page.on("console", (msg) => { if (msg.type() === "error") erreursConsole.push({ horodatage: new Date().toISOString(), texte: msg.text().slice(0, 500) }); });
  c.page.on("pageerror", (err) => { erreursConsole.push({ horodatage: new Date().toISOString(), texte: String(err).slice(0, 500) }); });
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });

  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);
    if (!out.build_servi) throw new Error("build_servi illisible -- rien joue");
    out.bundle_correspond_attendu = BUILD_ATTENDU ? out.build_servi === BUILD_ATTENDU : null;

    await selectionnerKW45(c.page);
    const { bi } = await trouverLigne(c.page, { jourAttendu: JOUR, siteAttendu: SITE });
    out.bi = bi;
    if (bi == null) throw new Error(`Kasten ${SITE}/${JOUR} introuvable -- rien joue`);

    // --- 1er geste : inscrire NOM en pi=0 (premiere ligne de personne). ---
    await c.page.locator("#k2-detail .btn-addp").first().click({ timeout: 8000 });
    await c.page.waitForTimeout(250);
    const f0 = await fonctionChoisir(c.page, { kasten: bi, zeile: 0 }, FONKTION);
    const n0 = await namensWahlChoisir(c.page, { kasten: bi, zeile: 0 }, NOM);
    await c.page.waitForTimeout(400);
    out.premier_geste = { fonction: f0, nom: n0 };

    if (!n0.ok) {
      out.statut = "NON_EXERCE";
      out.raison = "le PREMIER geste (inscrire le sujet une fois) a lui-meme echoue -- probablement S028/dokumentRegel pas encore repare par le train 3. On ne peut pas mesurer un doublon sur une personne qui n'est pas inscrite une premiere fois. Rien invente, rien force.";
      await c.page.screenshot({ path: join(dir, "premier-geste-echec.png"), fullPage: false }).catch(() => {});
    } else {
      // --- 2e geste : MEME jour, MEME Kasten, NOUVELLE ligne pi=1, MEME nom. ---
      await c.page.locator("#k2-detail .btn-addp").first().click({ timeout: 8000 });
      await c.page.waitForTimeout(250);
      const f1 = await fonctionChoisir(c.page, { kasten: bi, zeile: 1 }, FONKTION);
      const n1 = await namensWahlChoisir(c.page, { kasten: bi, zeile: 1 }, NOM);
      await c.page.waitForTimeout(500);
      out.deuxieme_geste = { fonction: f1, nom: n1 };

      // Le motif a l'ecran : toast d'erreur au moment du refus.
      out.toasts = await c.page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
      await c.page.screenshot({ path: join(dir, "deuxieme-geste-avec-toast.png"), fullPage: false }).catch(() => {});

      // Relecture directe du Kasten : pi=1.gemeldet doit RESTER different de NOM si le refus a tenu.
      out.kasten_juste_apres = await lireKasten(c.page, { bi, nbPersonnes: 2 });

      // Verification apres rechargement complet (la verite ne se lit qu'au reload).
      await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
      await c.page.waitForTimeout(300);
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
      await selectionnerKW45(c.page);
      const { bi: bi2 } = await trouverLigne(c.page, { jourAttendu: JOUR, siteAttendu: SITE });
      out.bi_apres_reload = bi2;
      if (bi2 != null) {
        out.kasten_apres_reload = await lireKasten(c.page, { bi: bi2, nbPersonnes: 2 });
        await c.page.screenshot({ path: join(dir, "apres-reload.png"), fullPage: false }).catch(() => {});
        await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
      }

      const pi1GemeldetApresReload = (out.kasten_apres_reload || []).find((l) => l.pi === 1)?.gemeldet || null;
      out.refus_a_tenu_apres_reload = pi1GemeldetApresReload !== NOM;
      out.motif_vu_a_l_ecran = (out.toasts || []).length > 0;
      out.statut = (out.refus_a_tenu_apres_reload && out.motif_vu_a_l_ecran) ? "EXERCE_REFUS_AVEC_MOTIF"
        : (out.refus_a_tenu_apres_reload ? "EXERCE_REFUS_SANS_MOTIF_VISIBLE" : "ECART_DOUBLON_NON_REFUSE");
    }

    out.ecritures = ecritures;
    out.erreurs_console = erreursConsole;
    out.quand_fin = new Date().toISOString();
  } catch (e) {
    out.erreur_fatale = e.message;
    await c.page.screenshot({ path: join(dir, "echec.png"), fullPage: true }).catch(() => {});
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `doppelbelegung-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
