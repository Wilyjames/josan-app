#!/usr/bin/env node
// ============================================================
//  A.prod (campagne 1111) — FUMÉE LOCALE DES ÉCRANS PRINCIPAUX.
//
//  Local seulement : le serveur Vite de l'arbre donné, sur 127.0.0.1, et la
//  connexion de démo locale (`?dev=dispo`, `?dev=ma` : lib/dev-harnisch.js,
//  verrouillée derrière import.meta.env.DEV). Aucune session, aucun staging,
//  aucune prod : toute requête hors 127.0.0.1 est COUPÉE et comptée.
//
//  Pour chaque taille (390, 820, 1440) et chaque profil (les 15 profils du
//  cockpit + l'app Mitarbeiter) :
//    · démarrage : l'écran « Profil wählen » arrive, le profil s'ouvre ;
//    · chaque entrée du menu du profil est ouverte (navigation dans la page) ;
//    · un écran est ROUGE s'il : lève une erreur (pageerror), écrit une
//      erreur en console, montre la barrière « Dieser Bereich konnte nicht
//      geladen werden », ou reste blanc (pas de contenu, texte < 40 signes).
//
//    node outils/fumee-prod.mjs --arbre <dossier> [--port 5311] [--tailles 390,820,1440]
//         [--profils master,lohn,ma] [--json <fichier>] [--attente 900]
//    node outils/fumee-prod.mjs --comparer <reference.json> <candidate.json>
//  Sortie 0 = vert, 1 = rouge (ou différences), 2 = banc cassé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawn } from "node:child_process";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };

// --- comparaison de deux relevés ---
if (process.argv.includes("--comparer")) {
  const i = process.argv.indexOf("--comparer");
  const [a, b] = [process.argv[i + 1], process.argv[i + 2]].map((f) => JSON.parse(fs.readFileSync(f, "utf8")));
  const cle = (e) => `${e.profil} · ${e.taille} · ${e.vue}`;
  const A = new Map(a.ecrans.map((e) => [cle(e), e])), B = new Map(b.ecrans.map((e) => [cle(e), e]));
  const lignes = [];
  for (const [k, e] of B) {
    const r = A.get(k);
    if (!r) { lignes.push(`NOUVEAU   ${k} : ${e.ok ? "vert" : "ROUGE " + e.fautes.join(" | ")}`); continue; }
    const neuves = e.fautes.filter((f) => !r.fautes.includes(f));
    if (neuves.length) lignes.push(`CASSÉ     ${k} : ${neuves.join(" | ")}`);
    else if (r.fautes.length && !e.fautes.length) lignes.push(`RÉPARÉ    ${k} : ${r.fautes.join(" | ")}`);
    if (!neuves.length && r.texte >= 200 && e.texte < r.texte * 0.3) lignes.push(`APPAUVRI  ${k} : texte ${r.texte} → ${e.texte} signes`);
  }
  for (const [k] of A) if (!B.has(k)) lignes.push(`DISPARU   ${k}`);
  const avis = (x) => { const m = new Map(); for (const e of x.ecrans) for (const t of e.avis || []) m.set(t, (m.get(t) || 0) + 1); return m; };
  const aa = avis(a), ab = avis(b);
  for (const [t, n] of ab) if (!aa.has(t)) lignes.push(`AVIS NEUF (toast, ${n} relevés) : ${t}`);
  for (const [t, n] of aa) if (!ab.has(t)) lignes.push(`AVIS PARTI (toast, ${n} relevés) : ${t}`);
  console.log(`référence ${a.tete} : ${a.ecrans.length} écrans, ${a.ecrans.filter((e) => !e.ok).length} rouges`);
  console.log(`candidate ${b.tete} : ${b.ecrans.length} écrans, ${b.ecrans.filter((e) => !e.ok).length} rouges`);
  console.log(lignes.length ? lignes.join("\n") : "aucune différence");
  process.exit(lignes.some((l) => /^(CASSÉ|DISPARU|APPAUVRI)/.test(l) || /ROUGE/.test(l)) ? 1 : 0);
}

const { chromium } = await import("playwright");
const ARBRE = path.resolve(arg("arbre", process.cwd()));
const PORT = Number(arg("port", 5311));
const BASE = `http://127.0.0.1:${PORT}`;
const TAILLES = String(arg("tailles", "390,820,1440")).split(",").map(Number);
const HAUTEUR = { 390: 844, 820: 1180, 1440: 900 };
const ATTENTE = Number(arg("attente", 900));
const JSON_OUT = arg("json", "");
// Profil → début du libellé de sa tuile sur « Profil wählen ».
const TUILES = { master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter", einsatzleiter: "Einsatzleitung", unterkunft: "Unterkunft",
  fahrgemeinschaft: "Fahrgemeinschaft", lohn: "Lohnbuchhaltung", verwaltung: "Verwaltung", lnb: "LN-Management", statistiker: "Statistiker",
  projektmanager: "Projektmanager", kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", material: "Materialwirtschaft", qm: "Qualitätsmanagement" };
const PROFILS = String(arg("profils", [...Object.keys(TUILES), "ma"].join(","))).split(",").filter(Boolean);
// La barrière d'erreur (components/FaulerBildschirm.jsx) : un bloc .hint avec la phrase ET le bouton « Neu laden ».
// La même phrase sert aussi à des messages ordinaires (toast des comptes sans serveur, Diagnose) : ceux-là ne comptent pas.
const BARRIERE = /Dieser Bereich konnte nicht geladen werden|dieser Bereich muss neu geladen werden/;

const { execSync } = await import("node:child_process");
const TETE = execSync("git rev-parse --short=10 HEAD", { cwd: ARBRE }).toString().trim();

console.error(`vite dev (${ARBRE} @${TETE}) → ${BASE}`);
const vite = spawn("npx", ["vite", "--port", String(PORT), "--strictPort", "--host", "127.0.0.1"], { cwd: ARBRE, stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, TZ: "Europe/Berlin" }, detached: true });
const fin = (code) => { try { process.kill(-vite.pid, "SIGTERM"); } catch { /* déjà parti */ } process.exit(code); };
process.on("SIGINT", () => fin(2)); process.on("SIGTERM", () => fin(2));
{
  const t0 = Date.now(); let pret = false;
  while (Date.now() - t0 < 120000) { try { const r = await fetch(BASE + "/"); if (r.ok) { pret = true; break; } } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }
  if (!pret) { console.error("BANC CASSÉ : vite ne répond pas"); fin(2); }
}

const ecrans = [];        // { profil, taille, vue, ok, fautes[], texte }
const coupes = new Set(); // hôtes hors 127.0.0.1 que l'app a voulu joindre (coupés)
const net = (s) => String(s).replace(/http:\/\/127\.0\.0\.1:\d+/g, "").replace(/\?v=[0-9a-f]+|\?t=\d+/g, "").replace(/\s+/g, " ").trim().slice(0, 260);

async function contexte(browser, w, mobile) {
  const ctx = await browser.newContext({ viewport: { width: w, height: HAUTEUR[w] || 900 }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1, ...(mobile ? { hasTouch: true, isMobile: true } : {}) });
  await ctx.route("**/*", (r) => { const u = new URL(r.request().url());
    if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue();
    coupes.add(u.host); return r.abort(); });
  const page = await ctx.newPage();
  const erreurs = [];
  page.on("pageerror", (e) => erreurs.push("pageerror : " + net(e && e.message || e)));
  page.on("console", (m) => { if (m.type() === "error") erreurs.push("console : " + net(m.text())); });
  return { ctx, page, erreurs };
}
async function calme(page) { await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(ATTENTE); }
async function releve(page, erreurs, profil, taille, vue, contenu) {
  const m = await page.evaluate((sel) => { const e = document.querySelector(sel);
    const barrieres = [...document.querySelectorAll("#root .hint")].filter((h) => !h.closest(".toasts") && h.querySelector("button.btn-prim")).map((h) => h.innerText.replace(/\s+/g, " ").trim());
    const toasts = [...document.querySelectorAll("#root .toasts .toast.warn, #root .toasts .toast.err, #root .toasts .toast.error")].map((t) => t.innerText.replace(/\s+/g, " ").trim().slice(0, 160));
    return { la: !!e, texte: e ? e.innerText.replace(/\s+/g, " ").trim().length : 0, tout: barrieres.join(" ¦ "), toasts }; }, contenu).catch((e) => ({ la: false, texte: 0, tout: "", casse: String(e).slice(0, 120) }));
  const fautes = [...new Set(erreurs.splice(0))];
  if (m.casse) fautes.push("page morte : " + m.casse);
  if (BARRIERE.test(m.tout)) fautes.push("barrière : " + m.tout.slice(0, 220));
  if (!m.la || m.texte < 40) fautes.push(`écran blanc : ${m.la ? "texte " + m.texte + " signes" : "pas de " + contenu}`);
  ecrans.push({ profil, taille, vue, ok: fautes.length === 0, fautes, texte: m.texte, avis: m.toasts || [] });   // avis = toasts d'avertissement vus (notés, pas rouges)
  if (fautes.length) console.error(`ROUGE ${profil} · ${taille} · ${vue} : ${fautes.join(" | ")}`);
}

async function dispo(browser, profil, w) {
  const { ctx, page, erreurs } = await contexte(browser, w, false);
  try {
    await page.goto(`${BASE}/?dev=dispo`, { waitUntil: "domcontentloaded" });
    const tuile = page.getByRole("button").filter({ hasText: new RegExp("^\\s*" + TUILES[profil]) }).first();
    await tuile.waitFor({ state: "visible", timeout: 90000 });
    await releve(page, erreurs, profil, w, "@profil-waehlen", "#root");
    await tuile.click();
    await page.locator('[data-anker^="menue-eintrag-"]').first().waitFor({ state: "attached", timeout: 60000 });
    await calme(page);
    await releve(page, erreurs, profil, w, "@accueil", "main");
    const vues = await page.$$eval('[data-anker^="menue-eintrag-"]', (e) => [...new Set(e.map((x) => x.getAttribute("data-anker").slice(14)))]);
    for (const v of vues) {
      await page.evaluate((v) => { history.pushState({}, "", "/" + v + "?dev=dispo"); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); }, v);
      await calme(page);
      await releve(page, erreurs, profil, w, v, "main");
    }
  } catch (e) { ecrans.push({ profil, taille: w, vue: "@démarrage", ok: false, fautes: ["démarrage : " + net(e.message), ...new Set(erreurs)], texte: 0 }); console.error(`ROUGE ${profil} · ${w} · @démarrage : ${net(e.message)}`); }
  await ctx.close();
}
async function ma(browser, w) {
  const { ctx, page, erreurs } = await contexte(browser, w, w < 1000);
  try {
    // L'accueil de l'app Mitarbeiter ; rejoué avant un onglet que l'écran précédent a caché
    // (Team prend tout l'écran en large : la barre latérale n'est plus là — voulu, pas une faute).
    const accueil = async (long) => {
      await page.goto(`${BASE}/?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" });
      await page.locator(".maapp").first().waitFor({ timeout: 90000 });
      const spaeter = page.getByText("Später einrichten", { exact: false }).first();
      await spaeter.waitFor({ timeout: long }).catch(() => {});
      if (await spaeter.isVisible().catch(() => false)) { await spaeter.click(); }
      await calme(page);
    };
    await accueil(8000);
    await releve(page, erreurs, "ma", w, "@accueil", ".macontent");
    const onglets = await page.$$eval('[data-anker^="ma-tab-"]', (e) => [...new Set(e.map((x) => x.getAttribute("data-anker")))]);
    for (const o of onglets) {
      const b = page.locator(`[data-anker="${o}"]`).first();
      const clic = () => b.click({ timeout: 2500 }).then(() => true, () => false);
      if (!(await clic())) { await accueil(2500); if (!(await clic())) erreurs.push("clic impossible sur l'onglet " + o); }
      await calme(page);
      await releve(page, erreurs, "ma", w, o, ".macontent");
    }
  } catch (e) { ecrans.push({ profil: "ma", taille: w, vue: "@démarrage", ok: false, fautes: ["démarrage : " + net(e.message), ...new Set(erreurs)], texte: 0 }); console.error(`ROUGE ma · ${w} · @démarrage : ${net(e.message)}`); }
  await ctx.close();
}

const t0 = Date.now();
const browser = await chromium.launch();
try {
  // Les tailles en parallèle, les profils l'un après l'autre dans chaque taille.
  await Promise.all(TAILLES.map(async (w) => { for (const p of PROFILS) { if (p === "ma") await ma(browser, w); else if (TUILES[p]) await dispo(browser, p, w); else console.error("profil inconnu : " + p); } }));
} catch (e) { console.error("BANC CASSÉ : " + e.message); await browser.close(); fin(2); }
await browser.close();

const rouges = ecrans.filter((e) => !e.ok);
const res = { tete: TETE, arbre: ARBRE, quand: new Date().toISOString(), tailles: TAILLES, profils: PROFILS, duree_s: Math.round((Date.now() - t0) / 1000),
  total: ecrans.length, rouges: rouges.length, hotes_coupes: [...coupes].sort(), ecrans };
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(res, null, 1));
console.log(`fumée @${TETE} : ${ecrans.length} écrans (${PROFILS.length} profils × ${TAILLES.join("/")}), ${rouges.length} rouges, ${res.duree_s} s, hôtes coupés : ${res.hotes_coupes.join(", ") || "aucun"}`);
for (const e of rouges) console.log(`ROUGE ${e.profil} · ${e.taille} · ${e.vue} : ${e.fautes.join(" | ")}`);
fin(rouges.length ? 1 : 0);
