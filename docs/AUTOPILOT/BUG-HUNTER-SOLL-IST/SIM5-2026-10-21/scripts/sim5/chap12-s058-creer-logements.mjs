// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 12 (TRAIN UNTERKUNFT) · S058 — CREATION DES
//  TROIS LOGEMENTS H-A/H-B/H-C DE LA FIXTURE, BROWSER_STAGING.
//
//  Prealable desormais rempli (22.10, S1-planung, commit 06163d0fe) : les
//  Baustellen A/B/C existent sur la KW45. S058 ne depend QUE de S027 (step
//  27) — PLAN-DE-JEU.json le confirme ("dependances":["S027"]).
//
//  Valeurs de la fixture (03-FIXTURE-5-MA.json#housing[], exactes, aucune
//  inventee) :
//    H-A : capacite 2 (M01,M02), 2026-11-02 -> 2026-11-03 (1 nuit)
//    H-B : capacite 2 (M03,M04), 2026-11-03 -> 2026-11-05 (2 nuits)
//    H-C : capacite 1 (M05),     2026-11-04 -> 2026-11-05 (1 nuit)
//  La fixture NE NOMME NI adresse, NI contact, NI type, NI loyer mensuel
//  pour ces logements (seul un tarif PAR NUIT PAR PERSONNE existe, qui ne
//  correspond a aucun champ du formulaire Unterkunft — loyer mensuel absent
//  du Soll, laisse vide ; le total de sejour vit ailleurs, S060/Vertraege).
//  Typ/Kontakt/Eigentuemer/Notiz : aucune valeur source, laisses vides
//  (loi du 15.10 : un faux chiffre/texte plausible ne remplace jamais une
//  absence).
//  Adresse : AUCUNE n'est nommee par housing[] non plus. « Musterstadt »
//  est repris PAR DERIVATION du meme raisonnement deja fait et accepte par
//  la coordination pour l'adresse des Baustelles elles-memes (seul nom de
//  lieu que la fixture donne, via les adresses salaries « Exercice M0x,
//  Musterstadt ») : il n'est pas pose a la creation (S058.P01, logement NU)
//  mais ajoute ENSUITE par « Ändern » (S058.P02+P03, cf. ci-dessous), pour
//  garder les deux faits distincts et prouves separement a l'ecran.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const LOGEMENTS = [
  { id: "H-A", site: "A", plaetze: 2, von: "2026-11-02", bis: "2026-11-03" },
  { id: "H-B", site: "B", plaetze: 2, von: "2026-11-03", bis: "2026-11-05" },
  { id: "H-C", site: "C", plaetze: 1, von: "2026-11-04", bis: "2026-11-05" },
];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function lireToast(page, { attendreMs = 2200 } = {}) {
  await page.waitForTimeout(attendreMs);
  const t = page.locator('[data-testid="toast"]').first();
  const present = await t.count().then((n) => n > 0).catch(() => false);
  if (!present) return { present: false };
  return { present: true, texte: await t.innerText().catch(() => null), data_typ: await t.getAttribute("data-typ").catch(() => null) };
}

async function carteDe(page, nomContient) {
  return page.locator('[data-anker="unterkunft.haeuser.karte"]').filter({ hasText: nomContient }).first();
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const out = { quand: new Date().toISOString(), konto: "p-rolle-unterkunft", staging: true, etapes: [] };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-unterkunft", { pfad: "/plan" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    out.build_servi = await lireBuild(c.page);
    // `data.weeks` (App.jsx) ne tient que LA SEMAINE EN COURS DE VUE, pas
    // un historique : aktiveBaustellenNamen(data.weeks), lu depuis
    // l'ecran Unterkunft, ne verra A/B/C QUE si CETTE session a d'abord
    // affiche la KW45 sur le Wochenplan (mesure de cette passe : un premier
    // essai direct vers /unterkunft, sans passer par /plan, a bien confirme
    // le datalist Baustelle VIDE malgre A/B/C crees et persistants sur la
    // KW45 -- fait de PORTEE DE CHARGEMENT, pas d'absence des chantiers).
    await navigieren(c.page, "/plan");
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 60000, taktMs: 500 });
    out.selection_kw45 = await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
    await c.page.waitForTimeout(1200);
    // .k2-name est un <input> (StabilesFeld) : sa valeur vit dans .value, pas
    // .textContent (toujours vide sur un champ de saisie) — piege de mesure
    // trouve et corrige cette passe avant de conclure a tort a une absence.
    out.baustellen_visibles_sur_plan = await c.page.locator(".k2-name, .wm-kasten .k2-name").evaluateAll((els) => els.map((e) => (e.value ?? e.textContent ?? "").trim())).catch(() => []);
    await navigieren(c.page, "/unterkunft");
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 60000, taktMs: 500 });
    await c.page.locator('[data-anker="unterkunft.seg-haeuser"]').click({ timeout: 8000 }).catch(() => {});
    await c.page.waitForTimeout(900);

    // --- Recon : logements existants (noms seuls) + options du datalist Baustelle du formulaire de creation ---
    out.logements_existants_avant = await c.page.locator('[data-anker="unterkunft.haeuser.karte"] .uk-name').evaluateAll((els) => els.map((e) => e.textContent.trim()));
    const dejaPresents = LOGEMENTS.filter((l) => out.logements_existants_avant.some((n) => n.includes(l.id)));
    out.deja_presents = dejaPresents.map((l) => l.id);
    const datalistSel = '[data-anker="unterkunft.haeuser.neu"] datalist option';
    out.datalist_baustelle_options = await c.page.locator(datalistSel).evaluateAll((els) => els.map((e) => e.getAttribute("value")));
    const dir = dossierPreuve("S058-COMMUN");
    await c.page.locator('[data-anker="unterkunft.haeuser.neu"]').screenshot({ path: join(dir, "formulaire-creation-avant.png") }).catch(() => {});

    const resoudreBaustelle = (site) => {
      const candidats = out.datalist_baustelle_options.filter((v) => (v || "").includes(site));
      // La fixture nomme les trois Baustellen comme "Musterstadt <site> - ...".
      return candidats.find((v) => v.startsWith(`Musterstadt ${site} `)) || candidats[0] || null;
    };

    for (const log of LOGEMENTS) {
      const etape = { id: log.id, site: log.site };
      if (dejaPresents.some((l) => l.id === log.id)) {
        etape.saute = `deja present a l'ecran (${log.id} trouve dans logements_existants_avant) — pas de doublon cree`;
        out.etapes.push(etape);
        continue;
      }
      const baustelleStr = resoudreBaustelle(log.site);
      etape.baustelle_resolue = baustelleStr;
      if (!baustelleStr) { etape.erreur = `aucune option de datalist ne contient "${log.site}" : Baustelle ${log.site} invisible depuis ce formulaire`; out.etapes.push(etape); continue; }

      const neu = c.page.locator('[data-anker="unterkunft.haeuser.neu"]');
      await neu.getByLabel("Name", { exact: true }).fill(log.id);
      await neu.getByLabel("Baustelle", { exact: true }).fill(baustelleStr);
      await neu.getByLabel("Plätze", { exact: true }).fill(String(log.plaetze));
      await neu.getByLabel("Vertrag von", { exact: true }).fill(log.von);
      await neu.getByLabel("bis", { exact: true }).fill(log.bis);
      etape.champs_avant_anlegen = {
        name: await neu.getByLabel("Name", { exact: true }).inputValue().catch(() => null),
        baustelle: await neu.getByLabel("Baustelle", { exact: true }).inputValue().catch(() => null),
        plaetze: await neu.getByLabel("Plätze", { exact: true }).inputValue().catch(() => null),
        vertragsBeginn: await neu.getByLabel("Vertrag von", { exact: true }).inputValue().catch(() => null),
        vertragsEnde: await neu.getByLabel("bis", { exact: true }).inputValue().catch(() => null),
      };
      await c.page.waitForTimeout(300);
      await neu.locator('[data-anker="unterkunft.haeuser.neu.anlegen"]').click({ timeout: 8000 });
      etape.toast_anlegen = await lireToast(c.page);
      await c.page.waitForTimeout(600);
      out.etapes.push(etape);
    }

    // --- Rechargement complet + relecture (persistance) ---
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 60000, taktMs: 500 });
    await navigieren(c.page, "/unterkunft");
    await c.page.locator('[data-anker="unterkunft.seg-haeuser"]').click({ timeout: 8000 }).catch(() => {});
    await c.page.waitForTimeout(900);
    out.logements_apres_creation = await c.page.locator('[data-anker="unterkunft.haeuser.karte"] .uk-name').evaluateAll((els) => els.map((e) => e.textContent.trim()));

    // --- Pour chaque logement reellement cree cette passe : lecture de la carte (faits persistants, dont S058.N01 : pas d'occupation). ---
    out.cartes_apres = [];
    for (const log of LOGEMENTS) {
      const carte = await carteDe(c.page, log.id);
      const present = await carte.count().then((n) => n > 0);
      if (!present) { out.cartes_apres.push({ id: log.id, present: false }); continue; }
      const faits = await carte.locator(".uk-fakten").innerText().catch(() => null);
      const belegungsLignes = await carte.locator("table.tbl tbody tr").count().catch(() => 0);
      const belegtChip = await carte.locator(".wchip.green, .wchip.amber").first().innerText().catch(() => null);
      out.cartes_apres.push({ id: log.id, present: true, faits_persistants: faits, lignes_occupation_table: belegungsLignes, chip_belegt: belegtChip });
    }
    await c.page.locator('[data-anker="unterkunft.haeuser"]').screenshot({ path: join(dir, "haeuser-apres-creation.png") }).catch(() => {});

    // --- S058.P02 + P03 : sur H-A, "Ändern" -> ajouter l'adresse derivee
    //     ("Musterstadt", meme raisonnement que la Baustelle) -> calculer le
    //     km -> Speichern. Les deux faits (km lu, Ändern enregistre) prouves
    //     ENSEMBLE, a l'ecran, sur le MEME geste. ---
    const carteHA = await carteDe(c.page, "H-A");
    const presentHA = await carteHA.count().then((n) => n > 0);
    out.aendern_ha = { tentee: presentHA };
    if (presentHA) {
      await carteHA.locator('[data-anker="unterkunft.haeuser.karte.aendern"]').click({ timeout: 8000 });
      await c.page.waitForTimeout(500);
      await carteHA.getByLabel("Adresse", { exact: true }).fill("Musterstadt");
      await c.page.waitForTimeout(200);
      const kmBtn = carteHA.getByRole("button", { name: /km berechnen/i });
      let kmErreur = null;
      await kmBtn.click({ timeout: 8000 }).catch((e) => { kmErreur = e.message; });
      await c.page.waitForTimeout(1500);
      out.aendern_ha.toast_km = await lireToast(c.page, { attendreMs: 1200 });
      out.aendern_ha.km_bouton_erreur = kmErreur;
      out.aendern_ha.entfernung_avant_speichern = await carteHA.getByLabel("km", { exact: true }).inputValue().catch(() => null);
      await carteHA.locator('[data-anker="unterkunft.haeuser.aendern.speichern"]').click({ timeout: 8000 });
      out.aendern_ha.toast_speichern = await lireToast(c.page);
      await c.page.waitForTimeout(500);
      // Relecture persistance (nouveau rechargement complet).
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 60000, taktMs: 500 });
      await navigieren(c.page, "/unterkunft");
      await c.page.locator('[data-anker="unterkunft.seg-haeuser"]').click({ timeout: 8000 }).catch(() => {});
      await c.page.waitForTimeout(900);
      const carteHA2 = await carteDe(c.page, "H-A");
      out.aendern_ha.faits_apres_reload = await carteHA2.locator(".uk-fakten").innerText().catch(() => null);
      await carteHA2.screenshot({ path: join(dir, "H-A-apres-aendern-reload.png") }).catch(() => {});
    }

    out.refus_final = await c.page.locator('.jg-err, [role="alert"]').allTextContents().catch(() => []);
    out.ecritures = ecritures;
    off();
  } catch (e) {
    out.erreur_fatale = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("S058-COMMUN");
  const pfad = join(dirJ, `S058-CREATION-${out.quand.replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("chap12-s058-creer-logements : ECHEC FATAL", e); process.exit(2); });
