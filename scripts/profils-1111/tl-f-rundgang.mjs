#!/usr/bin/env node
// =============================================================================
// PROFILS 1111 · Teamleiter · axe F — LE TOUR DE TOUS LES ÉCRANS, 3 TAILLES.
//
// Pour chaque taille (390×844, 820×1180, 1440×900) : connexion du compte
// p-rolle-teamleiter@bank.test, relevé du menu, ouverture de CHAQUE point de menu,
// mesure CSS (débordement horizontal, champs < 16 px, cibles < 44 px, contrastes
// < 4,5:1, tableaux hors conteneur, textes coupés, barres fixées en bas), erreurs
// de console, réponses ≥ 400, requêtes étrangères (il en faut 0).
//
//   TZ=UTC node scripts/profils-1111/tl-f-rundgang.mjs --dist <dir> --json <fichier> [--groesse 390] [--ansichten <regex>]
//
// Code de sortie : 0 = tour fait (les fautes se lisent dans le JSON) ; 2 = l'app n'a pas démarré.
// =============================================================================
import fs from "node:fs";
import { starten, cssMessen, GROESSEN } from "./tl-f-harnais.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const h = await starten({ dist: arg("dist"), log: (s) => console.error("[welt] " + s) });
const nur = arg("groesse") ? GROESSEN.filter((g) => String(g.breite) === arg("groesse")) : GROESSEN;
const filter = arg("ansichten") ? new RegExp(arg("ansichten"), "i") : null;
const bericht = { tete: arg("tete", ""), datum: new Date().toISOString(), konto: "p-rolle-teamleiter@bank.test", groessen: [] };
let code = 0;
for (const g of nur) {
  let s;
  try { s = await h.sitzung(g); } catch (e) { console.error("Start gescheitert: " + e.message); code = 2; break; }
  const { page } = s;
  // 390 : le menu est derrière un bouton — on l'ouvre pour lire les points.
  const menueAuf = async () => { const n = await s.navPunkte(); if (n.length) return n; await page.evaluate(() => { const b = document.querySelector(".menu-btn, .hamburger, button[aria-label*='Menü'], button[aria-label*='menu' i]"); if (b) b.click(); }); await page.waitForTimeout(300); return s.navPunkte(); };
  const punkte = await menueAuf();
  const eintrag = { breite: g.breite, hoehe: g.hoehe, menue: punkte.map((p) => p.t), start: await page.evaluate(cssMessen, {}), ansichten: [] };
  console.error(`[${g.breite}] Menü: ${punkte.length} Punkte`);
  for (const p of punkte) {
    if (/›$|^▾$|^☑/.test(p.t)) continue;   // têtes de groupe et réglage du menu : pas des écrans
    if (filter && !filter.test(p.t)) continue;
    const r0 = s.reqs.length, k0 = s.konsole.length;
    await menueAuf();
    const ok = await s.oeffnen(p.t);
    const m = await page.evaluate(cssMessen, {}).catch((e) => ({ fehler: String(e.message) }));
    const kopf = await page.evaluate(() => { const hh = document.querySelector("main h1, main h2, .page-title, h1, h2"); return { titel: hh ? hh.innerText.trim().slice(0, 60) : "", knoten: document.getElementsByTagName("*").length, text: (document.querySelector("main") || document.body).innerText.length }; }).catch(() => ({}));
    const neu = s.reqs.slice(r0);
    eintrag.ansichten.push({ punkt: p.t, geoeffnet: ok, ...kopf, req: neu.length, fehler: neu.filter((x) => x.st >= 400).map((x) => `${x.st} ${x.m} ${x.k} ${x.fehler || ""}`.slice(0, 200)).slice(0, 6), konsole: s.konsole.slice(k0).slice(0, 4), css: m });
    console.error(`[${g.breite}] ${p.t}: überlauf=${m.ueberlauf} raus=${m.raus_n} felder<16=${m.felder_klein_n} ziele<44=${m.ziele_klein_n} kontrast=${m.kontrast_n} 4xx=${neu.filter((x) => x.st >= 400).length} konsole=${s.konsole.length - k0}`);
  }
  eintrag.fremd = s.fremd.length; eintrag.fremd_bsp = s.fremd.slice(0, 5); eintrag.double_fehlt = s.rest.fremd.slice(0, 10);
  bericht.groessen.push(eintrag);
  await s.zu();
}
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(bericht, null, 1));
await h.schluss();
process.exit(code);
