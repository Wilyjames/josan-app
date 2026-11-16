#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · M2.p-ma-f · PR-ma-f-03 — SONDE (juge au navigateur).
//  Téléphone 360×740, compte Mitarbeiter. Pour chaque feuille / panneau : venir d'un AUTRE onglet,
//  ouvrir la feuille, faire « Retour » (geste Android / bouton du navigateur).
//  Attendu (LOT N6, lib/navigation/adresse.js : « le geste retour … revienne à l'onglet d'avant au lieu de
//  fermer l'app » — donc jamais contre l'écran en cours) : la feuille se ferme, on RESTE sur l'onglet ;
//  et en aucun cas une feuille ne reste ouverte par-dessus un autre onglet.
//    node scripts/profils-1111/ma-f-03-retour-feuilles.mjs [--dist <dir>] [--json <fichier>]
//  Sortie 0 = vert ; 1 = rouge ; 2 = banc cassé.
// ============================================================
import fs from "node:fs";
import { bancOuvrir, arg } from "./ma-f-banc.mjs";

let banc;
try { banc = await bancOuvrir(); } catch (e) { console.error("BANC CASSÉ : " + e.message); process.exit(2); }
const { page } = await banc.ma({ largeur: 360, hauteur: 740 });
const tab = async (t) => { await page.click(`[data-anker="ma-tab-${t}"]`, { timeout: 6000 }); await page.waitForTimeout(600); };
const texte = async (re) => { await page.getByText(re).first().click({ timeout: 6000 }); await page.waitForTimeout(700); };
const clic = async (sel) => { await page.locator(sel).first().click({ timeout: 6000 }); await page.waitForTimeout(700); };
/** Ce qui est ouvert par-dessus l'écran : feuilles .mx-sheet.on, dialogues, panneau de la cloche. */
const ouvert = () => page.evaluate(() => [...document.querySelectorAll('.mx-sheet.on, [role=dialog], [data-anker="schale-glocke-panel"], .mam-panel, .modal-h')]
  .filter((e) => { const r = e.getBoundingClientRect(); return r.height > 20 && r.top < innerHeight && getComputedStyle(e).visibility !== "hidden"; }).length);
const CAS = [
  ["feuille de Schicht (Plan)", "heute", "plan", () => clic('[data-anker="ma-plan-karte"]')],
  ["menu du profil", "plan", "stunden", () => clic('[data-anker="ma-kopf-menu"]')],
  ["cloche", "plan", "material", () => clic('[data-anker="schale-glocke-knopf"]')],
  ["Suchen", "plan", "stunden", async () => { await clic('[data-anker="ma-kopf-menu"]'); await texte(/^Suchen$/); }],
  ["Abweichung melden (Heute)", "plan", "heute", () => clic('[data-anker="heute.abweichung"]')],
  ["Antrag stellen (Team)", "plan", "chat", () => texte(/^Antrag stellen$/)],
  ["Neue Anfrage (Tank)", "plan", "tank", () => texte(/^Neue Anfrage$/)],
  ["QR-Code scannen (Material)", "plan", "material", () => texte(/QR-Code scannen/)],
];
const lignes = []; let rouges = 0;
for (const [nom, avant, onglet, ouvrir] of CAS) {
  const l = { feuille: nom, onglet };
  try {
    await page.goto(banc.APP + "/ma/plan", { waitUntil: "commit" }); await page.waitForSelector('[data-anker="ma-tab-plan"]', { timeout: 60000 }); await page.waitForTimeout(1500);
    if (avant !== "plan") await tab(avant);
    if (onglet !== avant) await tab(onglet);
    await ouvrir();
    l.ouvertes = await ouvert();
    await page.goBack(); await page.waitForTimeout(900);
    l.cheminApres = await page.evaluate(() => location.pathname);
    l.resteSurOnglet = l.cheminApres === "/ma/" + onglet;
    l.encoreOuvertes = await ouvert();
    l.verdict = l.ouvertes > 0 && l.resteSurOnglet && l.encoreOuvertes === 0 ? "vert" : (l.ouvertes === 0 ? "geste raté" : "ROUGE");
  } catch (e) { l.verdict = "geste raté"; l.erreur = String(e.message).split("\n")[0].slice(0, 120); }
  if (l.verdict !== "vert") rouges++;
  lignes.push(l); console.log(JSON.stringify(l));
}
if (arg("json", null)) fs.writeFileSync(arg("json"), JSON.stringify({ taille: "360x740", cas: lignes, etrangeres: banc.stat.etrangeres }, null, 1));
console.log(rouges ? `ROUGE : ${rouges} feuille(s) sur ${CAS.length}` : "VERT");
await banc.fermer();
process.exit(rouges ? 1 : 0);
