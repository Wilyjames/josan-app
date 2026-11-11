#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · M2.p-ma-f · SONDE TEAM (hotfix Team, côté Mitarbeiter) — 360×740 et 390×844.
//  Chaque sous-écran de Team : liste Chats, Für dich, Archiviert, recherche saisie, fil Disposition,
//  fil d'Abteilung, Alle Mitarbeiter, Antrag wartet, feuille « Anträge & Belege », bouton « nouveau chat ».
//  Relève : débordement, champs < 16 px, cibles < 44 px (zone de frappe agrandie comprise), contraste,
//  textes coupés, recouvrement par la barre du bas, champ de saisie du fil visible au-dessus de la barre.
//    node scripts/profils-1111/ma-f-team.mjs [--dist <dir>] [--json <dossier>] [--tailles 360x740,390x844]
//  Sortie 0 = aucune faute dure ; 1 = au moins une ; 2 = banc cassé. Aucun texte relevé (classes et chiffres).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { bancOuvrir, mesureCss, arg } from "./ma-f-banc.mjs";

const tailles = (arg("tailles", "360x740,390x844")).split(",").map((t) => t.split("x").map(Number));
const JSON_DIR = arg("json", null);
const clic = async (p, sel) => { await p.locator(sel).first().click({ timeout: 6000 }); await p.waitForTimeout(800); };
const texte = async (p, re) => { await p.getByText(re).first().click({ timeout: 6000 }); await p.waitForTimeout(800); };
export const TEAM = [
  ["chats", async () => {}],
  ["fuer-dich", (p) => clic(p, '.mx-tseg button:nth-child(2), button:has-text("Für dich")')],
  ["archiviert", (p) => texte(p, /^Archiviert$/)],
  ["suche-getippt", async (p) => { await p.fill('[data-anker="ma-team-b1.suche"] input', "Karls"); await p.waitForTimeout(600); }],
  ["fil-disposition", (p) => texte(p, /Einsatzplan, Schichten/)],
  ["fil-fuhrpark", async (p) => { await p.getByText(/^Fuhrpark$/).last().click({ timeout: 6000 }); await p.waitForTimeout(800); }],
  ["alle-mitarbeiter", (p) => texte(p, /^Alle Mitarbeiter$/)],
  ["antrag-wartet", (p) => texte(p, /Antrag wartet auf Antwort/)],
  ["antraege-belege", (p) => clic(p, '[data-anker="ma-team-b1.antraege"]')],
  ["neuer-chat", (p) => clic(p, '.chat-fab, [aria-label*="Neue"], [aria-label*="neu"]')],
];
/** Fil ouvert : le champ de saisie et le bouton d'envoi sont-ils au-dessus de la barre du bas et dans la fenêtre ? */
const saisie = () => {
  const bar = document.querySelector('[data-anker="ma-tabbar"]'); const b = bar ? bar.getBoundingClientRect() : null;
  const champ = [...document.querySelectorAll("textarea, input[type=text], [contenteditable=true]")].find((e) => e.getBoundingClientRect().height > 0 && e.closest(".mx-comp, .mx-wa, .mx-ch, form"));
  if (!champ) return null; const r = champ.getBoundingClientRect();
  const barSichtbar = b && b.height > 0 && getComputedStyle(bar).visibility !== "hidden" && b.top < innerHeight;
  return { champHaut: Math.round(r.top), champBas: Math.round(r.bottom), barreHaut: barSichtbar ? Math.round(b.top) : null, fenetre: innerHeight, recouvert: !!(barSichtbar && r.bottom > b.top + 1), horsFenetre: r.bottom > innerHeight + 1 };
};

if (import.meta.url === `file://${process.argv[1]}`) {
  let banc;
  try { banc = await bancOuvrir(); } catch (e) { console.error("BANC CASSÉ : " + e.message); process.exit(2); }
  let dures = 0; const resume = [];
  for (const [w, h] of tailles) {
    const { page, ctx } = await banc.ma({ largeur: w, hauteur: h });
    const releve = { taille: `${w}x${h}`, ecrans: {} };
    for (const [nom, geste] of TEAM) {
      let m;
      try {
        await page.goto(banc.APP + "/ma/plan", { waitUntil: "commit" });   // un lien /ma/chat au démarrage devient /ma/plan (lib/maStartPlan.js, voulu)
        await page.waitForSelector('[data-anker="ma-tab-chat"]', { timeout: 60000 }); await page.waitForTimeout(800);
        await page.click('[data-anker="ma-tab-chat"]');
        await page.waitForSelector('[data-anker="ma-team-b1.suche"]', { timeout: 20000 }); await page.waitForTimeout(800);
        await geste(page); await page.waitForTimeout(500);
        m = await page.evaluate(mesureCss); m.saisie = await page.evaluate(saisie); m.chemin = await page.evaluate(() => location.pathname);
      } catch (e) { m = { rate: String(e.message || e).split("\n")[0].slice(0, 140) }; }
      releve.ecrans[nom] = m;
      if (!m.rate) { if (m.debordePage > 1) dures++; dures += m.champsPetits; if (m.saisie && (m.saisie.recouvert || m.saisie.horsFenetre)) dures++; }
      console.error(nom + (m.rate ? " raté" : " ok"));
      resume.push(`${w}x${h} ${nom.padEnd(18)} ${m.rate ? "GESTE RATÉ : " + m.rate : `déborde ${m.debordePage} · hors ${m.nHors} · champs<16 ${m.champsPetits}/${m.champs.length} · cibles<44 ${m.nCibles} · contraste ${m.nContrastes} · coupés ${m.nCoupes}${m.saisie ? ` · saisie ${m.saisie.champHaut}-${m.saisie.champBas} barre ${m.saisie.barreHaut}${m.saisie.recouvert ? " RECOUVERTE" : ""}${m.saisie.horsFenetre ? " HORS FENÊTRE" : ""}` : ""}`}`);
    }
    if (JSON_DIR) { fs.mkdirSync(JSON_DIR, { recursive: true }); fs.writeFileSync(path.join(JSON_DIR, `ma-f-team-${w}x${h}.json`), JSON.stringify(releve, null, 1)); }
    await ctx.close();
  }
  console.log(resume.join("\n"));
  console.log(JSON.stringify({ etrangeres: banc.stat.etrangeres, erreursPage: [...new Set(banc.stat.erreursPage)].slice(0, 5), dures }));
  await banc.fermer();
  process.exit(dures ? 1 : 0);
}
