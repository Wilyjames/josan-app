// ============================================================
//  SIM5-2026-10-21 · REMESURE-25-10 · KW45 · lot sim5-kw45-deblocage
//
//  CE QUE CE SCRIPT FAIT, ET CE QU'IL NE FAIT PAS.
//
//  Le semis de qualifications a ete ARRETE au temps ② (voir
//  REMESURE-25-10/KW45/02-SEMIS-ARRET.md) : la source ne prescrit aucune
//  qualification a semer. Ce script ne seme donc RIEN. Il ne clique aucun
//  Speichern, n'ouvre aucun formulaire de creation, ne force aucune
//  affectation. Il MESURE l'etat reel, et c'est tout.
//
//  Trois mesures :
//   A · Verwaltung (p-rolle-verwaltung), /dokumente, LECTURE SEULE :
//       pour M01-M05, combien de documents typees le dossier porte-t-il
//       reellement ? S1 a INFERE une table entierement vide a partir de
//       l'alerte de M02 ; ici on la LIT directement. Infirmer serait aussi
//       utile que confirmer.
//   B · Einsatzleitung (p-rolle-einsatzleiter), /plan, KW45 : la tentative
//       d'affectation M03 (Cem, site B, 150 SA) que S1 a laissee NON
//       CONCLUANTE (bug de ciblage de carte dans son script). Le geste
//       s'arrete a la lecture du refus : rien n'est valide, rien n'est
//       force.
//   C · Le build servi, pour horodater la mesure.
//
//  GARDES : un compte a la fois (les deux sessions sont SEQUENTIELLES,
//  jamais simultanees) ; staging uniquement (basisPruefen refuse tout le
//  reste) ; le mot de passe ne transite que par la porte de la maison
//  (anmeldenVt2609ImFenster), jamais ici, jamais dans un page.evaluate.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const MA = [
  { id: "M01", nom: "Alice Muster", site: "A", fonction: "150 SA" },
  { id: "M02", nom: "Benoit Muster", site: "A", fonction: "100 SI" },
  { id: "M03", nom: "Cem Muster", site: "B", fonction: "150 SA" },
  { id: "M04", nom: "Daria Muster", site: "B", fonction: "100 SI" },
  { id: "M05", nom: "Elena Beispiel", site: "C", fonction: "150 SA" },
];

function lireBuild(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src") || "");
    const i = s.find((x) => /index-.*\.js/.test(x));
    return i ? i.split("/").pop() : null;
  }).catch(() => null);
}
async function attendre(page, sel, timeoutMs = 45000) {
  return wiederholtPruefen(async () => ({ ok: (await page.locator(sel).count()) > 0 }), { timeoutMs, taktMs: 1200 });
}

// ---------- A · la table de qualifications, en LECTURE SEULE ----------
async function mesureA(page, dir) {
  const out = { geste: "lecture seule — aucun clic d'ecriture", par_salarie: [] };
  await navigieren(page, "/dokumente");
  await attendre(page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
  for (const ma of MA) {
    const p = { id: ma.id, nom: ma.nom };
    try {
      const sel = await waehlen(page, "verwaltung.ma-wahl", ma.nom, { timeoutMs: 12000 });
      p.selection = sel && sel.ok ? "ok" : `echec : ${(sel && sel.grund) || "?"}`;
      await page.waitForTimeout(900);
      const kasten = page.locator('[data-anker="verwaltung.unterlagenkasten"]');
      p.kasten_present = (await kasten.count()) > 0;
      const lignes = kasten.locator('[data-anker="verwaltung.dokument"]');
      p.nb_documents = await lignes.count().catch(() => -1);
      p.documents = [];
      for (let i = 0; i < Math.min(p.nb_documents, 25); i++) {
        const t = await lignes.nth(i).innerText().catch(() => null);
        if (t) p.documents.push(t.replace(/\s+/g, " ").slice(0, 180));
      }
      p.texte_kasten = (await kasten.innerText().catch(() => null) || "").replace(/\s+/g, " ").slice(0, 400);
      await page.screenshot({ path: join(dir, `A-dokumente-${ma.id}.png`), fullPage: true }).catch(() => {});
    } catch (e) { p.erreur = e.message; }
    out.par_salarie.push(p);
  }
  out.total_documents = out.par_salarie.reduce((n, p) => n + (p.nb_documents > 0 ? p.nb_documents : 0), 0);
  return out;
}

// ---------- B · M03 a KW45 : le geste que S1 n'a pas conclu ----------
async function selectionnerKW45(page) {
  const wahl = page.getByLabel(/Woche wählen/i).first();
  await wahl.click({ timeout: 12000 });
  await page.waitForTimeout(500);
  await page.getByRole("option", { name: /KW\s*45/i }).first().click({ timeout: 12000 });
  await page.waitForTimeout(2800);
}

async function mesureB(page, dir) {
  const out = { sujet: "M03 Cem Muster (site B, 150 SA)", geste: "tentative reelle, arretee a la lecture du refus" };
  await navigieren(page, "/plan");
  await page.waitForTimeout(2000);
  await selectionnerKW45(page);
  await page.screenshot({ path: join(dir, "B-plan-kw45.png"), fullPage: true }).catch(() => {});

  // S1 ciblait la carte par position Y (fragile). Ici : on parcourt TOUTES
  // les cartes et on retient celle dont le texte porte le chantier B.
  const cartes = page.locator('[data-anker="wochenplan.karte"]');
  out.nb_cartes = await cartes.count().catch(() => -1);
  out.cartes_texte = [];
  let cible = null;
  for (let i = 0; i < out.nb_cartes; i++) {
    const t = (await cartes.nth(i).innerText().catch(() => "") || "").replace(/\s+/g, " ").slice(0, 160);
    out.cartes_texte.push(`[${i}] ${t}`);
    if (cible === null && /\bB\b/.test(t)) cible = i;
  }
  out.carte_cible = cible;
  if (cible === null) { out.resultat = "SANS MESURE — aucune carte du chantier B retrouvee a KW45"; return out; }

  try {
    await cartes.nth(cible).click({ timeout: 10000 });
    await page.waitForTimeout(1800);
    const champs = page.locator('[data-anker="k2-gemeldet-feld"]');
    out.nb_champs = await champs.count().catch(() => -1);
    if (out.nb_champs <= 0) { out.resultat = "SANS MESURE — le Kasten ne s'est pas ouvert (aucun champ k2-gemeldet-feld)"; return out; }
    const champ = champs.first();
    out.avant = await champ.inputValue().catch(() => null);
    await champ.click({ timeout: 6000 });
    await champ.fill("Cem");
    await page.waitForTimeout(1000);
    const option = page.getByRole("option", { name: /Cem Muster/i }).first();
    out.option_visible = await option.isVisible().catch(() => false);
    if (out.option_visible) { await option.click({ timeout: 6000 }); await page.waitForTimeout(1800); }
    out.apres_choix = await champ.inputValue().catch(() => null);
    out.alerte_blocage = await page.evaluate(() => {
      const el = Array.from(document.querySelectorAll("*")).find(
        (e) => e.children.length === 0 && /kann nicht eingeplant werden|fehlt/i.test(e.textContent || "")
      );
      return el ? (el.closest("div")?.innerText?.slice(0, 900) || el.textContent) : null;
    }).catch((e) => `ERREUR: ${e.message}`);
    await page.screenshot({ path: join(dir, "B-m03-apres-choix.png"), fullPage: true }).catch(() => {});
    out.resultat = out.alerte_blocage ? "REFUS LU" : "pas d'alerte lue";
  } catch (e) { out.erreur = e.message; out.resultat = `SANS MESURE — ${e.message}`; }
  return out;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("remesure-25-10-kw45");
  mkdirSync(dir, { recursive: true });
  const sortie = { quand: new Date().toISOString(), staging: STAGING, semis: "AUCUN — arrete au temps ②" };

  // --- session 1 : Verwaltung (fermee avant d'ouvrir la suivante) ---
  let c = null;
  try {
    c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/dokumente" });
    sortie.build_servi = await lireBuild(c.page);
    sortie.A_table_qualifications = await mesureA(c.page, dir);
  } catch (e) {
    sortie.A_table_qualifications = { resultat: `SANS MESURE — ${e.message}` };
  } finally { if (c) await fermerCompte(c).catch(() => {}); }

  // --- session 2 : Einsatzleitung (un compte a la fois) ---
  let d = null;
  try {
    d = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
    sortie.build_servi_einsatz = await lireBuild(d.page);
    sortie.B_m03_kw45 = await mesureB(d.page, dir);
  } catch (e) {
    sortie.B_m03_kw45 = { resultat: `SANS MESURE — ${e.message}` };
  } finally { if (d) await fermerCompte(d).catch(() => {}); }

  await browser.close().catch(() => {});
  sortie.preuves = dir;
  const cible = join(dir, "mesure.json");
  writeFileSync(cible, JSON.stringify(sortie, null, 2), "utf8");
  console.log(JSON.stringify(sortie, null, 2));
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
