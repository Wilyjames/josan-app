// ============================================================
//  SIM5-2026-10-21 · S4 · X17, SUITE — TOUS LES ONGLETS DE L'ÉCRAN MATERIAL,
//  APRÈS LA BASCULE DU LOT « Lager et unités » (clause 555, index-DDW1eYaE.js).
//
//  CE QUE LA PREMIÈRE SONDE (sonde-export.mjs) NOTAIT COMME NON ACQUIS :
//  « la vue Material a au moins quatre onglets et je n'ai inventorié que celui
//  ouvert par défaut ». Ce banc corrige ce point précis : il clique CHAQUE
//  onglet data-anker="mat-volet-*" de l'écran Material (woche, bestand,
//  verbrauch, lage, et le nouvel onglet "abgleich" posé par la clause 555),
//  attend la disparition de « Wird geladen » avant de lire quoi que ce soit
//  (le piège que les consignes nomment), puis inventorie les commandes qui
//  ressemblent à un export — toujours sans en cliquer aucune.
//
//  CE QUE CE BANC N'EST TOUJOURS PAS : X17 lui-même (télécharger PUIS ouvrir
//  et analyser un fichier réel). Les données du jeu n'existent toujours pas
//  (WELT-SIM5.json) : rien à exporter de réel pour l'instant.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, nouveauGeste, abandonsDuGeste, resoudreCheminChromium, STAGING } from "../../scripts/sim5/comptes.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const ICI = new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:");

const MOTS = /export|ausfuhr|herunterladen|download|csv|xlsx|excel|pdf|drucken|imprimer|télécharger|exporter|indir|pobierz|descărca/i;

async function attendreChargementParti(page, { max = 20000 } = {}) {
  const fin = Date.now() + max;
  while (Date.now() < fin) {
    const encore = await page.evaluate(() => /wird geladen|chargement|loading|yükleniyor|ładowanie|se încarcă/i
      .test(document.body.innerText.slice(0, 2000))).catch(() => false);
    if (!encore) return true;
    await page.waitForTimeout(500);
  }
  return false;
}

async function inventaire(page) {
  return page.evaluate((src) => {
    const re = new RegExp(src, "i");
    const out = [];
    const sel = "button, a, [role=button], [download], input[type=button], input[type=submit]";
    for (const el of document.querySelectorAll(sel)) {
      const txt = (el.innerText || el.value || "").trim().slice(0, 80);
      const aria = (el.getAttribute("aria-label") || "").slice(0, 80);
      const titre = (el.getAttribute("title") || "").slice(0, 80);
      const dl = el.hasAttribute("download");
      const href = (el.getAttribute("href") || "").slice(0, 120);
      const test = [txt, aria, titre, href].join(" ");
      if (dl || re.test(test)) {
        const r = el.getBoundingClientRect();
        out.push({
          balise: el.tagName.toLowerCase(), texte: txt, aria, titre,
          attribut_download: dl, href: href || null,
          visible: r.width > 0 && r.height > 0,
          desactive: el.disabled === true || el.getAttribute("aria-disabled") === "true",
        });
      }
    }
    return out;
  }, MOTS.source);
}

const KONTO = "p-rolle-material";
// Poste de Wilfrid (pas le cloud K9) : resoudreCheminChromium() ne trouve rien
// (il ne connaît que la mise en page linux64) et rend undefined à bon droit —
// on retombe alors sur le vrai Chrome installé (channel: "chrome"), comme
// fumee.mjs le fait déjà.
const cheminChromium = resoudreCheminChromium();
const browser = await chromium.launch(cheminChromium ? { headless: true, executablePath: cheminChromium } : { headless: true, channel: "chrome" });
const rapport = {
  quand: new Date().toISOString(),
  nature: "SONDE DE PRÉSENCE, SUITE (tous les onglets mat-volet-*), PAS X17",
  konto: KONTO,
  onglets: [],
};

nouveauGeste(`x17-sonde-onglets:${KONTO}`);
let c;
try {
  c = await ouvrirCompte(browser, KONTO);
  const a = await ankommen(c.page, STAGING, "/");
  rapport.maison_posee = a.ok;
  if (!a.ok) {
    rapport.erreur = `la maison ne s'est pas posée : ${a.grund}`;
  } else {
    rapport.build_servi = await c.page.evaluate(() => {
      const s = [...document.scripts].map((x) => x.src).find((u) => /\/assets\/index-.*\.js$/.test(u));
      return s ? s.split("/").pop() : null;
    }).catch(() => null);
    const vue = c.page.locator('[data-view="material"]').first();
    if (await vue.count()) {
      await vue.click({ timeout: 10000 });
      await c.page.waitForTimeout(1500);
    } else {
      rapport.erreur = 'ancre [data-view="material"] absente de ce profil';
    }
    const ongletsVus = await c.page.evaluate(() =>
      [...new Set(Array.from(document.querySelectorAll('[data-anker^="mat-volet-"]')).map((e) => e.getAttribute("data-anker")))]);
    rapport.onglets_annonces_par_la_page = ongletsVus;
    for (const anker of ongletsVus) {
      const bloc = { anker };
      try {
        const bouton = c.page.locator(`[data-anker="${anker}"]`).first();
        await bouton.click({ timeout: 10000 });
        const parti = await attendreChargementParti(c.page, { max: 20000 });
        bloc.chargement_parti = parti;
        await c.page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
        await c.page.waitForTimeout(800);
        const commandes = await inventaire(c.page);
        bloc.commandes_export = commandes;
        bloc.nombre = commandes.length;
        const safe = anker.replace(/[^a-z0-9-]/gi, "_");
        bloc.capture = `${KONTO}-material-${safe}.png`;
        await c.page.screenshot({ path: join(ICI, bloc.capture), clip: { x: 0, y: 0, width: 900, height: 480 } }).catch(() => {});
      } catch (e) {
        bloc.erreur = e.message.split("\n")[0];
      }
      rapport.onglets.push(bloc);
    }
  }
} catch (e) {
  rapport.erreur_connexion = e.message.split("\n")[0];
} finally {
  rapport.abandons_garde = abandonsDuGeste();
  if (c) await fermerCompte(c).catch(() => {});
}
await browser.close();

mkdirSync(ICI, { recursive: true });
writeFileSync(join(ICI, "presence-export-onglets.json"), JSON.stringify(rapport, null, 2));

console.log(`=== ${KONTO} — build_servi lu : ${rapport.build_servi || "?"} ===`);
console.log("onglets annoncés par la page :", rapport.onglets_annonces_par_la_page || []);
for (const o of rapport.onglets) {
  if (o.erreur) { console.log(`  ${o.anker} : ERREUR — ${o.erreur}`); continue; }
  console.log(`  ${o.anker} : chargement parti=${o.chargement_parti} — ${o.nombre} commande(s) d'export apparente(s)`);
  for (const k of o.commandes_export) console.log(`      <${k.balise}> "${k.texte || k.aria || k.titre}"${k.attribut_download ? " [download]" : ""}${k.desactive ? " (désactivé)" : ""}${k.visible ? "" : " (invisible)"}`);
}
console.log("abandons de la garde :", rapport.abandons_garde.length);
console.log("\nRapport : " + join(ICI, "presence-export-onglets.json"));
