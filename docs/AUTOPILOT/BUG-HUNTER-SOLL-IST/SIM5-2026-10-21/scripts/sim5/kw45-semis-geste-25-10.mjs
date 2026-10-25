// ============================================================
//  SIM5-2026-10-21 · S1 · SEMIS DE LA KW45 — LE GESTE.
//
//  CE QUE LA SOURCE PRESCRIT, ET RIEN D'AUTRE. paket/03-FIXTURE-5-MA.json
//  #financial_shifts : FIN-A-M01 = Alice Muster, Musterstadt A, lundi
//  02.11.2026, 08:00-16:30, fonction « 150 SA ». La Baustelle, le jour et
//  l'horaire EXISTENT DEJA au plan (poses au chapitre 6, S027 bis) ; la
//  Sollbesetzung porte deja les deux postes « 100 SI · Name fehlt » et
//  « 150 SA · Name fehlt ». Il ne manque que LE NOM dans son poste.
//  Je ne cree aucun role, aucune affectation, aucun document, je ne rouvre
//  aucun mois : je remplis le champ que l'ecran offre deja vide.
//
//  LA LECON DU 23.10, ET POURQUOI CE SCRIPT ATTEND LE FAIT. L'essai v3
//  (evidence/M01-SCHICHT/…v3….json) a conclu « ECART_ECRITURE_VUE_MAIS_NON
//  _PERSISTANTE » apres ~2 s d'attente. Le temps ④ du 25.10 a corrige ce
//  verdict : le geste PERSISTE, il met 20 a 135 s. Ce script ne conclut donc
//  JAMAIS sur une duree : il relit par rechargement, en boucle, jusqu'a
//  480 s avant de dire quoi que ce soit.
//
//  GARDES : staging seul, un compte (p-rolle-master, ligne S1), le mot de
//  passe ne passe que par la porte de la maison. Jamais un corps de requete
//  dans la preuve — methode, chemin, clef, statut.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, waehlen, wiederholtPruefen, schreibungenAbwarten, toastsHolen, refusGelesen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const COMPTE = "p-rolle-master";
const CIBLE = { id: "FIN-A-M01", nom: "Alice Muster", funktion: "150 SA",
  baustelle: "Musterstadt A - déroulement nominal", jour: "2026-11-02", uhrzeit: "08:00-16:30" };
const BUDGET_PERSISTANCE_MS = 480000;

const lireBuild = (p) => p.evaluate(() => Array.from(document.querySelectorAll("script[src]"))
  .map((x) => x.getAttribute("src") || "").filter((x) => /index-.*\.js/.test(x)).map((x) => x.split("/").pop())).catch(() => null);

function journal(context, lignes, hote) {
  const f = (resp) => { try {
    const m = resp.request().method(); if (!["POST", "PATCH", "PUT", "DELETE"].includes(m)) return;
    const u = new URL(resp.url()); if (hote && u.host !== hote) return;
    const k = u.searchParams.get("key");
    lignes.push({ t: new Date().toISOString(), methode: m, chemin: u.pathname,
      clef: k ? k.replace(/^eq\./, "") : null, statut: resp.status() });
  } catch { /* illisible : rien plutot qu'une ligne fausse */ } };
  context.on("response", f); return () => context.off("response", f);
}

/** Ouvre le Kasten de la Baustelle visee, au jour visee. Rend l'index de ligne. */
async function ouvrirKasten(page) {
  const trouve = await page.evaluate((cible) => {
    const lignes = [...document.querySelectorAll(".wm-linie")];
    for (let i = 0; i < lignes.length; i++) {
      const nom = (lignes[i].querySelector(".wm-zl-name")?.innerText || "").replace(/\s+/g, " ").trim();
      if (nom !== cible.baustelle) continue;
      const zellen = [...lignes[i].querySelectorAll(".wm-zelle")];
      const j = zellen.findIndex((z) => !z.classList.contains("wm-leer"));
      if (j !== 0) continue;             // colonne 0 = lundi (en-tete « 02 MO »)
      return { ligne: i, cellule: j };
    }
    return null;
  }, CIBLE);
  if (!trouve) return { ok: false, grund: "ligne de la Baustelle au lundi introuvable" };
  const carte = page.locator(".wm-linie").nth(trouve.ligne).locator('[data-anker="wochenplan.karte"]').first();
  await carte.click({ timeout: 10000 });
  const ouvert = await wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail .k2-name").count()) > 0 }),
    { timeoutMs: 15000, taktMs: 300 });
  return { ok: ouvert.ok, ...trouve };
}

/** L'etat du Kasten : jours, horaire, et pour chaque zeile sa funktion et son gemeldet. */
const lireKasten = (page) => page.evaluate(() => {
  const d = document.querySelector("#k2-detail"); if (!d) return null;
  const funktions = [...d.querySelectorAll('[data-anker="k2-funktion"]')]
    .map((s) => ({ zeile: s.getAttribute("data-zeile"), valeur: s.value || "" }));
  const gemeldets = [...d.querySelectorAll('[data-anker="k2-gemeldet"] [data-anker="k2-gemeldet-feld"]')]
    .map((s) => ({ zeile: s.closest('[data-anker="k2-gemeldet"]')?.getAttribute("data-zeile"),
      kasten: s.closest('[data-anker="k2-gemeldet"]')?.getAttribute("data-kasten"),
      valeur: (s.value || "").trim() }));
  return { nom: d.querySelector(".k2-name")?.value || null,
    jours: [...d.querySelectorAll(".k2-days .daychip.on")].map((x) => x.textContent.trim()),
    uhrzeit: d.querySelector('[data-anker="kasten-uhrzeit"]')?.value || "",
    unvollstaendig: (d.querySelector(".wm-unvollstaendig, [class*=unvollstaendig]")?.getAttribute("title")) || null,
    funktions, gemeldets };
}).catch((e) => ({ erreur: e.message }));

/** La NamensWahl : taper, lire la liste proposee, choisir. Rend AUSSI la liste
 *  complete — c'est la ou un refus de `darfEingeplantWerden` se voit. */
async function namensWahlChoisir(page, { kasten, zeile }, nom) {
  const conteneur = page.locator(`#k2-detail [data-anker="k2-gemeldet"][data-kasten="${kasten}"][data-zeile="${zeile}"]`).first();
  const feld = conteneur.locator('[data-anker="k2-gemeldet-feld"]');
  await feld.waitFor({ state: "visible", timeout: 10000 });
  await feld.click();
  await feld.press("Control+A").catch(() => {});
  await feld.press("Delete").catch(() => {});
  await feld.type(nom, { delay: 45 });
  const liste = conteneur.locator('[data-anker="k2-gemeldet-zeile"]');
  const trouve = await wiederholtPruefen(async () => {
    const n = await liste.count();
    for (let i = 0; i < n; i++) {
      const t = (await liste.nth(i).innerText().catch(() => "")).trim();
      if (t.startsWith(nom)) return { ok: true, i };
    }
    return { ok: false };
  }, { timeoutMs: 8000, taktMs: 200 });
  const texte_liste = await liste.allTextContents().catch(() => []);
  if (!trouve.ok) return { ok: false, grund: `« ${nom} » absent de la liste NamensWahl`, texte_liste };
  await liste.nth(trouve.i).click({ timeout: 10000 });
  await feld.blur().catch(() => {});
  const relu = await feld.inputValue().catch(() => null);
  return { ok: relu === nom, valeur_relue: relu, texte_liste };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand_debut: new Date().toISOString(), compte: COMPTE, cible: CIBLE };
  const dir = dossierPreuve("semis-kw45-FIN-A-M01");
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecr = []; const off = journal(c.context, ecr, supabaseHosts().staging);
  const console_err = [];
  c.page.on("console", (m) => { if (m.type() === "error") console_err.push(m.text().slice(0, 300)); });
  c.page.on("pageerror", (e) => console_err.push(String(e).slice(0, 300)));
  try {
    const page = c.page;
    r.build_debut = await lireBuild(page);
    await navigieren(page, "/plan/kw45-2026");
    await page.waitForTimeout(2500);
    r.semaine = await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 10000 }).catch((e) => ({ ok: false, grund: e.message }));
    await page.waitForTimeout(1500);
    r.wp = await page.locator(".wp").first().innerText().catch(() => null);

    r.ouverture = await ouvrirKasten(page);
    if (!r.ouverture.ok) throw new Error("Kasten non ouvert : " + (r.ouverture.grund || "?"));
    await page.waitForTimeout(1200);
    r.avant = await lireKasten(page);

    const posteCible = (r.avant.funktions || []).find((f) => f.valeur === CIBLE.funktion);
    if (!posteCible) throw new Error(`aucun poste « ${CIBLE.funktion} » dans ce Kasten`);
    const gem = (r.avant.gemeldets || []).find((g) => g.zeile === posteCible.zeile);
    r.poste_vise = { zeile: posteCible.zeile, kasten: gem && gem.kasten, deja: gem && gem.valeur };
    if (gem && gem.valeur) { r.rien_joue = `le poste porte deja « ${gem.valeur} » — je ne l'ecrase pas.`; }
    else {
      const marqueAvant = ecr.length;
      r.geste = await namensWahlChoisir(page, { kasten: gem.kasten, zeile: posteCible.zeile }, CIBLE.nom);
      r.toasts_immediats = await toastsHolen(page).catch(() => []);
      r.refus_immediat = await refusGelesen(page).catch(() => null);
      // ATTENDRE LE FAIT : d'abord que l'app n'ait plus d'ecriture en vol…
      r.en_vol_retombe = await schreibungenAbwarten(page, { timeoutMs: 180000 }).catch((e) => ({ ok: false, grund: e.message }));
      r.ecritures_du_geste = ecr.slice(marqueAvant);
      await page.locator("#k2-detail").first().screenshot({ path: join(dir, "kasten-apres-saisie.png") }).catch(() => {});

      // …puis relire PAR RECHARGEMENT, en boucle, jusqu'a 480 s.
      const t0 = Date.now(); const essais = [];
      let persiste = false;
      while (Date.now() - t0 < BUDGET_PERSISTANCE_MS) {
        await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
        await page.waitForTimeout(4000);
        await navigieren(page, "/plan/kw45-2026").catch(() => {});
        await page.waitForTimeout(2000);
        await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 10000 }).catch(() => {});
        await page.waitForTimeout(1500);
        const o = await ouvrirKasten(page);
        await page.waitForTimeout(1500);
        const etat = await lireKasten(page);
        const v = ((etat && etat.gemeldets) || []).find((g) => g.zeile === posteCible.zeile);
        essais.push({ apres_ms: Date.now() - t0, kasten_ouvert: !!(o && o.ok), valeur: v ? v.valeur : null });
        if (v && v.valeur === CIBLE.nom) { persiste = true; break; }
        await page.waitForTimeout(15000);
      }
      r.relectures = essais;
      r.persiste = persiste;
      r.unvollstaendig_apres = (await lireKasten(page) || {}).unvollstaendig || null;
      await page.locator("#k2-detail").first().screenshot({ path: join(dir, "kasten-apres-rechargement.png") }).catch(() => {});
    }
    r.build_fin = await lireBuild(page);
    r.erreurs_console = console_err.slice(0, 20);
    r.ecritures_totales = ecr.length;
  } catch (e) { r.erreur_fatale = e.message; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }
  r.quand_fin = new Date().toISOString();
  const pfad = join(dir, `geste-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log("persiste =", r.persiste, "| geste =", JSON.stringify(r.geste), "| fatale =", r.erreur_fatale);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
