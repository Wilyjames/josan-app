// ============================================================
//  T15 · RELEVÉ D'ÉCRAN PAR LE MENU RÉEL.
//  Mesure seule : on clique un libellé du menu (ce qu'un utilisateur fait),
//  on relève l'adresse atteinte et le CONTENU PRINCIPAL (main.main),
//  jamais la barre de menu. Aucune écriture, aucun objet créé.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "../sim5/comptes.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const arg = (n, d = null) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const KONTO = arg("konto", "p-rolle-master");
const LABELS = (arg("menu", "") || "").split("|").map((s) => s.trim()).filter(Boolean);
const NOM = arg("nom", "ecrans");

const SORTIE = join(import.meta.dirname, "..", "..", "evidence", "t15-ecrans");
mkdirSync(SORTIE, { recursive: true });

/** Le contenu PRINCIPAL seul (jamais la barre de menu). */
export const contenuPrincipal = () => {
  const m = document.querySelector("main.main") || document.querySelector("main");
  const txt = m ? (m.innerText || "") : "(aucun main)";
  const tableaux = Array.from(document.querySelectorAll("main table")).map((t) => ({
    entetes: Array.from(t.querySelectorAll("thead th")).map((x) => (x.innerText || "").trim()),
    lignes: Array.from(t.querySelectorAll("tbody tr")).slice(0, 40).map((tr) =>
      Array.from(tr.querySelectorAll("td,th")).map((td) => (td.innerText || "").trim())),
    total_lignes: t.querySelectorAll("tbody tr").length,
  }));
  return {
    pfad: location.pathname,
    titre: (m?.querySelector("h1,h2,h3")?.innerText || "").trim().slice(0, 150),
    texte: txt.replace(/\s+/g, " ").trim().slice(0, 3000),
    tableaux,
    refus: Array.from(document.querySelectorAll(".jg-err,[role=alert]")).map((x) => (x.innerText || "").trim()).filter(Boolean).slice(0, 5),
    vide: /Keine|keine|leer|Nichts|0 /.test(txt.slice(0, 400)),
  };
};

const releve = { konto: KONTO, staging: STAGING, horodatage: new Date().toISOString(), build: null, ecrans: [] };
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
let c = null;
try {
  c = await ouvrirCompte(browser, KONTO);
  const { page } = c;
  releve.arrivee = await ankommen(page, STAGING, "/");
  releve.build = await page.evaluate(() => (Array.from(document.querySelectorAll("script[src]")).map((x) => x.src).find((u) => /index-[\w-]+\.js/.test(u)) || "").match(/index-[\w-]+\.js/)?.[0] || null);
  console.log("build servi :", releve.build, "| arrivée :", releve.arrivee.ok ? "ok" : releve.arrivee.grund);

  for (const label of LABELS) {
    const ligne = { menu: label };
    try {
      // On clique le libellé EXACT du menu, jamais une position.
      const loc = page.locator("nav.side-nav button, nav.side-nav a").filter({ hasText: new RegExp(`^\\s*${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`) }).first();
      await loc.waitFor({ state: "visible", timeout: 8000 });
      await loc.click();
      await page.waitForTimeout(2500);
      ligne.etat = await page.evaluate(contenuPrincipal);
      console.log(`ok    « ${label} » -> ${ligne.etat.pfad} | ${ligne.etat.tableaux.reduce((a, t) => a + t.total_lignes, 0)} ligne(s) de tableau | ${ligne.etat.titre.slice(0, 60)}`);
    } catch (e) {
      ligne.erreur = e.message.slice(0, 200);
      ligne.etat = await page.evaluate(contenuPrincipal).catch(() => null);
      console.log(`ÉCHEC « ${label} » : ${ligne.erreur.slice(0, 120)}`);
    }
    releve.ecrans.push(ligne);
  }
} catch (e) { releve.erreur = e.message; console.error("ERREUR :", e.message); }
finally { if (c) await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }

const f = join(SORTIE, `${NOM}-${KONTO}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
writeFileSync(f, JSON.stringify(releve, null, 1));
console.log("relevé écrit :", f);
