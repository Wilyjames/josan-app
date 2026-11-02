// ============================================================
//  SIM5 · S4 · SONDE DE PRÉSENCE X17 — « la fonction d'export existe-t-elle ? »
//
//  CE QUE CETTE SONDE N'EST PAS : elle n'est PAS X17. X17 exige de télécharger
//  un fichier, de l'OUVRIR et d'en analyser le contenu (identité, période,
//  lignes, montants, version, périmètre), sur les données du jeu — lesquelles
//  n'existent pas encore (WELT-SIM5.json : « AUCUN OBJET DE JEU CREE »).
//
//  CE QU'ELLE EST : un relevé de PRÉSENCE, sous mes deux seuls comptes, qui
//  sépare deux blancs très différents et qu'on confondrait sinon :
//    · « la fonction est là, il manque les données »  → blanc de prérequis ;
//    · « la fonction n'est pas là du tout »           → NON-IMPLÉMENTATION,
//      à nommer tout de suite (ordre du jour : le blanc se traite avec l'écart).
//
//  ELLE N'ÉCRIT RIEN et NE CLIQUE AUCUN BOUTON D'EXPORT : elle navigue par le
//  menu et inventorie les commandes. Toute écriture serait de toute façon
//  arrêtée et notée par la garde réseau.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, nouveauGeste, abandonsDuGeste, resoudreCheminChromium, STAGING } from "../../scripts/sim5/comptes.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const ICI = new URL(".", import.meta.url).pathname;
// Les écrans se désignent par l'ancre de la maison (`data-view`), pas par leur
// libellé : les cinq salariés jouent en cinq langues, et un libellé porte son
// badge de comptage (« Material 1 »), ce qui fait rater toute égalité de texte.
const CIBLES = [
  { konto: "p-rolle-material", vues: ["material", "matverfolgung", "datencenter"] },
  { konto: "p-rolle-fuhrpark", vues: ["fzliste", "fzkosten", "fzfahrten", "datencenter"] },
];

// Ce qui ressemble à un export, en six langues et par l'intention, pas par un mot.
const MOTS = /export|ausfuhr|herunterladen|download|csv|xlsx|excel|pdf|drucken|imprimer|télécharger|exporter|indir|pobierz|descărca/i;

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

async function allerAu(page, vue) {
  const cible = page.locator(`[data-view="${vue}"]`).first();
  if (!(await cible.count())) return { ok: false, grund: `ancre [data-view="${vue}"] absente de ce profil` };
  try {
    await cible.click({ timeout: 10000 });
    await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(2000);
    return { ok: true };
  } catch (e) { return { ok: false, grund: `clic sur [data-view="${vue}"] refusé : ${e.message.split("\n")[0]}` }; }
}

const browser = await chromium.launch({ headless: true, executablePath: resoudreCheminChromium() });
const rapport = { quand: new Date().toISOString(), nature: "SONDE DE PRÉSENCE, PAS X17", comptes: [] };

for (const { konto, vues } of CIBLES) {
  nouveauGeste(`x17-sonde:${konto}`);
  const bloc = { konto, ecrans: [], abandons_garde: [] };
  let c;
  try { c = await ouvrirCompte(browser, konto); }
  catch (e) { bloc.erreur = `connexion : ${e.message.split("\n")[0]}`; rapport.comptes.push(bloc); continue; }
  try {
    const a = await ankommen(c.page, STAGING, "/");
    bloc.maison_posee = a.ok;
    if (!a.ok) { bloc.erreur = `la maison ne s'est pas posée : ${a.grund}`; continue; }
    bloc.vues_du_profil = await c.page.evaluate(() =>
      [...new Set(Array.from(document.querySelectorAll("[data-view]")).map((e) => e.getAttribute("data-view")))]);
    for (const m of vues) {
      const nav = await allerAu(c.page, m);
      if (!nav.ok) { bloc.ecrans.push({ vue: m, atteint: false, grund: nav.grund }); continue; }
      const trouve = await inventaire(c.page);
      bloc.ecrans.push({ vue: m, atteint: true, url: c.page.url(), commandes_export: trouve, nombre: trouve.length });
      try {
        await c.page.screenshot({ path: join(ICI, `${konto}-${m}.png`), clip: { x: 0, y: 0, width: 900, height: 420 } });
      } catch { /* capture facultative */ }
    }
  } finally {
    bloc.abandons_garde = abandonsDuGeste();
    await fermerCompte(c).catch(() => {});
  }
  rapport.comptes.push(bloc);
}
await browser.close();

mkdirSync(ICI, { recursive: true });
writeFileSync(join(ICI, "presence-export.json"), JSON.stringify(rapport, null, 2));
for (const b of rapport.comptes) {
  console.log(`\n=== ${b.konto} ===${b.erreur ? " ERREUR : " + b.erreur : ""}`);
  for (const e of b.ecrans) {
    if (!e.atteint) { console.log(`  ${e.vue} : NON ATTEINT — ${e.grund}`); continue; }
    console.log(`  ${e.vue} : ${e.nombre} commande(s) d'export apparente(s)`);
    for (const k of e.commandes_export) console.log(`      <${k.balise}> "${k.texte || k.aria || k.titre}"${k.attribut_download ? " [download]" : ""}${k.desactive ? " (désactivé)" : ""}${k.visible ? "" : " (invisible)"}`);
  }
  console.log(`  abandons de la garde : ${b.abandons_garde.length}`);
}
console.log("\nRapport : " + join(ICI, "presence-export.json"));
