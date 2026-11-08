// ============================================================
//  T15 · SONDE GÉNÉRIQUE — relevé d'un écran, par le menu ou par l'adresse.
//  Mesure seule : aucun clic d'écriture, aucun objet créé ou modifié.
//  --menu "Libellé|Libellé"   : clic sur le libellé EXACT du menu
//  --pfad "/plan/kw45-2026,…" : arrivée par l'adresse
//  --cherche "SIM-A,Alice"    : mots à chercher dans le contenu principal
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "../sim5/comptes.mjs";
import { ankommen, navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const arg = (n, d = null) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const KONTO = arg("konto", "p-rolle-master");
const NOM = arg("nom", "sonde");
const LABELS = (arg("menu", "") || "").split("|").map((s) => s.trim()).filter(Boolean);
const PFADE = (arg("pfad", "") || "").split(",").map((s) => s.trim()).filter(Boolean);
const CHERCHE = (arg("cherche", "") || "").split(",").map((s) => s.trim()).filter(Boolean);
const SORTIE = join(import.meta.dirname, "..", "..", "evidence", `t15-${NOM}`);
mkdirSync(SORTIE, { recursive: true });

const contenu = (mots) => {
  const m = document.querySelector("main.main") || document.querySelector("main");
  const txt = (m?.innerText || "");
  return {
    pfad: location.pathname,
    titre: (m?.querySelector("h1,h2,h3")?.innerText || "").trim().slice(0, 150),
    texte: txt.replace(/\s+/g, " ").trim().slice(0, 4000),
    trouve: Object.fromEntries((mots || []).map((w) => [w, txt.includes(w)])),
    refus: Array.from(document.querySelectorAll(".jg-err,[role=alert]")).map((x) => (x.innerText || "").trim()).filter(Boolean).slice(0, 6),
    tableaux: Array.from(document.querySelectorAll("main table")).map((t) => ({
      entetes: Array.from(t.querySelectorAll("thead th")).map((x) => (x.innerText || "").trim()),
      total_lignes: t.querySelectorAll("tbody tr").length,
      lignes: Array.from(t.querySelectorAll("tbody tr")).slice(0, 60).map((tr) => Array.from(tr.querySelectorAll("td,th")).map((td) => (td.innerText || "").trim())),
    })),
    onglets: Array.from(document.querySelectorAll("main [role=tab], main .tabs button, main nav button")).map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 25),
  };
};

const releve = { konto: KONTO, staging: STAGING, horodatage: new Date().toISOString(), build: null, cherche: CHERCHE, ecrans: [] };
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
let c = null;
try {
  c = await ouvrirCompte(browser, KONTO);
  const { page } = c;
  releve.arrivee = await ankommen(page, STAGING, "/");
  releve.build = await page.evaluate(() => (Array.from(document.querySelectorAll("script[src]")).map((x) => x.src).find((u) => /index-[\w-]+\.js/.test(u)) || "").match(/index-[\w-]+\.js/)?.[0] || null);
  console.log("build servi :", releve.build, "| compte :", KONTO);

  for (const label of LABELS) {
    const l = { voie: "menu", cible: label };
    try {
      // Un libellé suivi de « ~ » se cherche en CONTENU (le menu colle un
      // badge chiffré à certains noms : « Anträge\n15 »), sinon à l'identique.
      const loose = label.endsWith("~");
      const base = (loose ? label.slice(0, -1) : label).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = loose ? new RegExp(base) : new RegExp(`^\\s*${base}\\s*$`);
      const loc = page.locator("nav.side-nav button, nav.side-nav a").filter({ hasText: re }).first();
      await loc.waitFor({ state: "visible", timeout: 8000 });
      await loc.click(); await page.waitForTimeout(2800);
      l.etat = await page.evaluate(contenu, CHERCHE);
      console.log(`ok    menu « ${label} » -> ${l.etat.pfad} | ${l.etat.tableaux.reduce((a, t) => a + t.total_lignes, 0)} ligne(s) | trouvé: ${JSON.stringify(l.etat.trouve)}`);
    } catch (e) { l.erreur = e.message.slice(0, 200); l.etat = await page.evaluate(contenu, CHERCHE).catch(() => null); console.log(`ÉCHEC menu « ${label} » : ${l.erreur.slice(0, 110)}`); }
    releve.ecrans.push(l);
  }
  for (const pfad of PFADE) {
    const l = { voie: "adresse", cible: pfad };
    try {
      l.navigation = await navigieren(page, pfad);
      await page.waitForTimeout(2000);
      l.etat = await page.evaluate(contenu, CHERCHE);
      console.log(`${l.navigation.ok ? "ok   " : "REFUS"} ${pfad} -> ${l.etat.pfad} | ${l.etat.tableaux.reduce((a, t) => a + t.total_lignes, 0)} ligne(s) | trouvé: ${JSON.stringify(l.etat.trouve)}`);
      if (!l.navigation.ok) console.log(`      motif : ${l.navigation.grund}`);
    } catch (e) { l.erreur = e.message.slice(0, 200); console.log(`ÉCHEC ${pfad} : ${l.erreur.slice(0, 110)}`); }
    releve.ecrans.push(l);
  }
} catch (e) { releve.erreur = e.message; console.error("ERREUR :", e.message); }
finally { if (c) await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }

const f = join(SORTIE, `${NOM}-${KONTO}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
writeFileSync(f, JSON.stringify(releve, null, 1));
console.log("relevé écrit :", f);
