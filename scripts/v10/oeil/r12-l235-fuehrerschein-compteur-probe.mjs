// ============================================================
//  V10 · R12 · RETEST-QUEUE l.235 — DEUXIEME PASSAGE POST-CORRECTIF (n333).
//
//  L'en-tete « FÜHRERSCHEIN-DATENBANK (X/Y) » (ZuordnungTab, Auto ↔
//  Mitarbeiter) affichait X = Object.keys(fuehrerscheine).length : 5
//  clefs au magasin pour un seul Mitarbeiter couvert (22.08, n333).
//  Le correctif (fuehrerscheinBestand, logic.js) compte desormais sur
//  le MEME ensemble que le tableau — les entrees orphelines sont dites
//  (chip "n Eintraege ohne Mitarbeiter"), jamais melangees au numerateur.
//
//  Deja reconfirme UNE fois en production le 28.08 (commit 9f43f948,
//  K-0132 : "2/75, pas de drift"). Ce script est le DEUXIEME passage
//  (SEC = deux passages sans defaut neuf) : il relit l'en-tete ET
//  recompte le tableau ligne par ligne pour verifier qu'ils parlent
//  toujours du meme ensemble, sans rien ecrire.
//
//  Usage : node scripts/v10/oeil/r12-l235-fuehrerschein-compteur-probe.mjs
// ============================================================
import { join } from "node:path";
import { writeFileSync } from "node:fs";
import { ecran, klick, bild, fehler, schliessen } from "../fahrer.mjs";

const repo = join(process.cwd());
const rapport = { am: new Date().toISOString() };

try {
  const page = await ecran();
  await klick("Auto ↔ Mitarbeiter");

  const lu = await page.evaluate(() => {
    const panel = [...document.querySelectorAll("section.sec")]
      .find((s) => (s.querySelector(".sec-t")?.innerText || "").includes("FÜHRERSCHEIN-DATENBANK"));
    if (!panel) return { panelTrouve: false };
    const enTete = panel.querySelector(".sec-t").innerText;
    const chips = [...panel.querySelectorAll(".kf-lt-akt .kf-chip")].map((c) => c.textContent.trim());
    const lignes = [...panel.querySelectorAll("table.tbl tbody tr")].map((tr) => {
      const tds = [...tr.querySelectorAll("td")];
      return { nom: tds[0]?.innerText.trim(), statut: tds[4]?.innerText.trim() };
    });
    return { panelTrouve: true, enTete, chips, nbLignes: lignes.length,
      nbFehlt: lignes.filter((l) => /fehlt/i.test(l.statut)).length,
      nbCouvert: lignes.filter((l) => !/fehlt/i.test(l.statut)).length };
  });
  rapport.lu = lu;
  await bild(join(repo, "r12-l235-fuehrerschein-datenbank.jpeg"), page);

  if (!lu.panelTrouve) throw new Error("panneau FÜHRERSCHEIN-DATENBANK introuvable sur Auto ↔ Mitarbeiter");

  const m = /\((\d+)\/(\d+)\)/.exec(lu.enTete);
  rapport.xEnTete = m ? Number(m[1]) : null;
  rapport.yEnTete = m ? Number(m[2]) : null;

  rapport.yCoherent = rapport.yEnTete === lu.nbLignes;
  rapport.xCoherent = rapport.xEnTete === lu.nbCouvert;
  rapport.fehltCoherent = lu.nbFehlt === lu.nbLignes - lu.nbCouvert;

  rapport.verdict = (rapport.yCoherent && rapport.xCoherent && rapport.fehltCoherent)
    ? "PAS DE DEFAUT — l'en-tete (X/Y) et le tableau parlent du meme ensemble, deuxieme passage confirme."
    : "DEFAUT : l'en-tete et le tableau divergent de nouveau (voir lu.*).";
} catch (e) {
  rapport.fehlerCatch = String((e && e.message) || e);
  rapport.verdict = "ERREUR : " + rapport.fehlerCatch;
} finally {
  rapport.fehlerConsole = fehler.slice();
  await schliessen();
}

console.log(JSON.stringify(rapport, null, 1));
writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "R12-L235-FUEHRERSCHEIN-COMPTEUR-PROBE.json"), JSON.stringify(rapport, null, 1), "utf8");
