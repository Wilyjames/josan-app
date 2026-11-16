// ============================================================
//  SIM5-2026-10-21 · DECISION 07h30 (CONSIGNES-SIM5.md §0bis point 2) ·
//  LE CATALOGUE GLOBAL DES FONCTIONS SE REGLE SUR LA FIXTURE.
//
//  paket/03-FIXTURE-5-MA.json#payment_parameters.function_bonus_sources :
//  « global 150 SA +2 EUR et 100 SI +1 EUR ; M05 surcharge individuelle
//  150 SA +3 EUR ». Le train Lohn a lu +1,20 € (150 SA) et +0 € (100 SI) sur
//  le staging — une donnee du monde de jeu, pas un defaut Josan.
//
//  Ecran reel : Stundenlöhne (view="loehne", menu VERWALTUNG), Sec
//  « FUNKTIONSZUSATZ (€/H) — AUSGANGSWERT, KEIN ALLGEMEINER FALL »
//  (App.jsx:14106, composant LohnSaetze). Le barème GLOBAL vit dans
//  `sd.funktionsZusaetze[code]` (code = partie numerique, "150"/"100"),
//  rendu dans la PREMIERE ligne du PREMIER tableau `.tbl.loehne` de l'ecran
//  (colonnes = FUNKTIONEN, th[title="150 SA"] / th[title="100 SI"]). La
//  surcharge INDIVIDUELLE de M05 vit ailleurs (tableau par Mitarbeiter plus
//  bas, `L.zusaetze[code]`) : CE SCRIPT N'Y TOUCHE PAS.
//
//  NOTE AVANT de changer, comme demande : les valeurs lues sont ecrites dans
//  le JSON de sortie (`avant.*`) avant tout `fill()`, pour pouvoir les
//  rendre si besoin.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, schreibungenAbwarten } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const CIBLES = [
  { titre: "150 SA", code: "150", valeur_voulue: "2" },
  { titre: "100 SI", code: "100", valeur_voulue: "1" },
];

async function inputDuCode(page, titre) {
  const table = page.locator(".tbl.loehne").first();
  const th = table.locator(`th[title="${titre}"]`);
  if ((await th.count()) !== 1) return null;
  const idx = await th.evaluate((el) => Array.from(el.parentElement.children).indexOf(el));
  return table.locator("tbody tr").first().locator("td").nth(idx).locator("input");
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("CATALOGUE-FONCTIONS");
  const out = { konto: "p-rolle-master", quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-master", { pfad: "/loehne" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const consoleMsgs = [];
  c.page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") consoleMsgs.push(`${m.type()}: ${m.text()}`); });
  c.page.on("pageerror", (e) => consoleMsgs.push(`pageerror: ${e.message}`));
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
    if (!posee.ok) throw new Error("la maison ne s'est pas posee sur /loehne");
    await navigieren(c.page, "/loehne");
    await c.page.waitForTimeout(1500);
    out.pathname = await c.page.evaluate(() => location.pathname).catch(() => null);
    out.titre_sec_present = await c.page.locator("text=FUNKTIONSZUSATZ").count().catch(() => 0);
    await c.page.screenshot({ path: join(dir, "avant.png"), fullPage: false }).catch(() => {});

    out.resultats = [];
    for (const cible of CIBLES) {
      const r = { ...cible };
      const input = await inputDuCode(c.page, cible.titre);
      if (!input) { r.erreur = `colonne th[title="${cible.titre}"] introuvable (0 ou >1 correspondance)`; out.resultats.push(r); continue; }
      r.avant = await input.inputValue().catch((e) => `(erreur lecture: ${e.message})`);
      await input.click();
      await input.fill(cible.valeur_voulue);
      await input.blur();
      await c.page.waitForTimeout(400);
      r.juste_apres = await input.inputValue().catch(() => null);
      out.resultats.push(r);
    }

    await schreibungenAbwarten(c.page, { timeoutMs: 20000 }).catch(() => {});
    await c.page.waitForTimeout(800);
    out.refus_apres_saisie = await refusGelesen(c.page).catch(() => null);
    out.toast_apres_saisie = await c.page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
    await c.page.screenshot({ path: join(dir, "apres-saisie.png"), fullPage: false }).catch(() => {});

    // Relecture APRES RECHARGEMENT COMPLET — persistance reelle.
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    const posee2 = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(hausInDerSeite);
      return { ok: h.haus, ...h };
    }, { timeoutMs: 90000, taktMs: 500 });
    out.maison_posee_apres_reload = posee2.ok;
    await navigieren(c.page, "/loehne");
    await c.page.waitForTimeout(2000);
    out.relecture_apres_reload = [];
    for (const cible of CIBLES) {
      const input = await inputDuCode(c.page, cible.titre);
      const v = input ? await input.inputValue().catch((e) => `(erreur: ${e.message})`) : "(colonne introuvable)";
      out.relecture_apres_reload.push({ titre: cible.titre, valeur: v });
    }
    // Controle negatif : la surcharge individuelle de M05 (150 SA, tableau
    // par Mitarbeiter plus bas) ne doit PAS avoir bouge — ce script ne l'a
    // jamais touchee, on le confirme a l'ecran plutot que de le supposer.
    out.m05_surcharge_individuelle = await c.page.evaluate(() => {
      const lignes = Array.from(document.querySelectorAll("table.tbl.loehne"));
      // Le tableau par Mitarbeiter est un AUTRE .tbl.loehne (celui des
      // VERTRAGSVOLUMEN n'a pas "M05" en texte de ligne ; celui des Zusätze
      // par Mitarbeiter liste les noms en premiere colonne).
      for (const t of lignes) {
        const texte = t.innerText || "";
        if (texte.includes("M05") || texte.toLowerCase().includes("elena")) return texte.slice(0, 2000);
      }
      return null;
    }).catch((e) => `(erreur: ${e.message})`);
    await c.page.screenshot({ path: join(dir, "apres-reload.png"), fullPage: false }).catch(() => {});

    out.ecritures = ecritures;
    out.console_messages = consoleMsgs;
  } catch (e) {
    out.erreur_en_cours_de_route = e.message;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `CATALOGUE-FONCTIONS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
