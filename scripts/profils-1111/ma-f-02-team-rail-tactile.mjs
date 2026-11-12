#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · M2.p-ma-f · PR-ma-f-02 — SONDE (juge au navigateur).
//  Tablette tactile en paysage 1180×820 (hover: none, pointer: coarse), compte Mitarbeiter :
//  Plan → Team. Attendu : un onglet (« Plan ») reste atteignable au doigt depuis Team.
//  Obtenu sur la candidate du train 30 : le menu est à x = −228…4, le tap sur le liseré ne l'ouvre pas.
//    node scripts/profils-1111/ma-f-02-team-rail-tactile.mjs [--dist <dir>]
//  Sortie 0 = vert ; 1 = rouge ; 2 = banc cassé.
// ============================================================
import { bancOuvrir } from "./ma-f-banc.mjs";

let banc;
try { banc = await bancOuvrir(); } catch (e) { console.error("BANC CASSÉ : " + e.message); process.exit(2); }
const { page } = await banc.ma({ largeur: 1180, hauteur: 820, mobile: true });
const etat = () => page.evaluate(() => {
  const s = document.querySelector('[data-anker="ma-tabbar"]').getBoundingClientRect();
  const p = document.querySelector('[data-anker="ma-tab-plan"]').getBoundingClientRect();
  const dessus = document.elementFromPoint(Math.max(1, p.left + 5), p.top + 5);
  return { chemin: location.pathname, survol: matchMedia("(hover:hover)").matches, menu: [Math.round(s.left), Math.round(s.right)], planAtteignable: !!(dessus && dessus.closest('[data-anker="ma-tab-plan"]')) };
});
const avant = await etat();
await page.tap('[data-anker="ma-tab-chat"]'); await page.waitForTimeout(1500);
const team = await etat();
await page.touchscreen.tap(2, 400); await page.waitForTimeout(900);
const apresTap = await etat();
console.log(JSON.stringify({ avant, team, apresTapSurLeLisere: apresTap, etrangeres: banc.stat.etrangeres }, null, 1));
const vert = team.chemin === "/ma/chat" && (team.planAtteignable || apresTap.planAtteignable);
console.log(vert ? "VERT : un onglet reste atteignable au doigt depuis Team" : "ROUGE : depuis Team, aucun onglet n'est atteignable au doigt (menu retiré, pas de survol)");
await banc.fermer();
process.exit(vert ? 0 : 1);
