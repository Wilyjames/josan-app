// URGENCE (28.08) : le finally de r08-a6-repetition-probe.mjs a cherche
// sa page via nav.pages() (le contexte PAR DEFAUT), alors que la session
// vivait dans un contexte ISOLE cree par nav.createBrowserContext() —
// jamais liste par nav.pages(). Le nettoyage n'a donc RIEN nettoye : la
// Baustelle P-R08-A6 (et son eventuelle carte fantome n400, l'ordre
// nom-puis-jour ayant ete rejoue par erreur) restait en PRODUCTION.
// Ce script se connecte a nouveau (contexte isole, meme role) et
// supprime TOUTES les cartes portant ce nom, en boucle, jusqu'a zero.
//
// ADAPTATION 03.09.2026 (nuit, tick oeil-45). L'outil d'urgence portait
// lui-meme quatre defauts d'INSTRUMENT, du meme genre que les 245
// releves ce soir (K-1452..K-1524) : il pouvait rendre « sol rendu »
// sans avoir rien lu.
//  1) TEMOIN AVEUGLE — planLesen() faisait `rec.value.weeks`, alors que
//     app_state.value est du TEXTE (les migrations le castent en
//     `value::jsonb`, cf 20260828070000 et 20260902140000). `weeks` etait
//     donc TOUJOURS undefined et `treffer` TOUJOURS vide : le rapport
//     jurait que state:wa etait propre sans jamais l'avoir ouvert. On
//     parse maintenant, en tolerant les deux formes.
//  2) PAS D'ECLUSE — le script lancait un Chrome sans prendre le jeton de
//     scripts/v10/moteur/schleuse.mjs (regle du 29.08 : un seul Chrome
//     vit a la fois, la machine a 7,2 Go). Il pouvait donc ecraser la
//     mesure d'un autre. Jeton pris, rendu dans le finally.
//  3) CHEMINS RELATIFS — rapport et capture s'ecrivaient sous
//     process.cwd() ; lance d'ailleurs que la racine du depot, ce
//     nettoyage semait des dossiers ailleurs (meme famille que K-0997 :
//     R08/ et UserswilfrJosanV10profil/ nes de chemins relatifs). Tout
//     est ancre sur le depot par import.meta.url.
//  4) VERDICT MENTEUR — `ok: !rapport.ERREUR` disait vrai meme quand des
//     cartes restaient, et le processus sortait en 0. Le verdict compte
//     desormais les cartes ET le plan, et pose process.exitCode.
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { writeFileSync } from "node:fs";
import { chromePfad } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

// L'ECLUSE DU NAVIGATEUR (29.08) : nom unique par processus, jeton rendu
// meme si le nettoyage meurt mal.
const MOI_CHROME = `r08-a6-urgence-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM = "P-R08-A6";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  // 03.09 (oeil-45) : un coffre vide rendait "" et la sonde allait taper
  // un mot de passe vide, puis mourir sur « connexion impossible » — un
  // faux diagnostic. On nomme la vraie cause tout de suite.
  if (!pw) throw new Error("coffre des comptes de role vide (" + COFFRE + ")");
  return pw;
}
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const bild = (p, d) => p.screenshot({ path: d, type: "jpeg", quality: 80 });
async function stabil(p) {
  await warten(700);
  let avant = -1, calme = 0;
  for (let i = 0; i < 25 && calme < 2; i++) {
    const n = await p.evaluate(() => document.body.innerText.length).catch(() => -1);
    calme = (n === avant && n > 0) ? calme + 1 : 0;
    avant = n;
    if (calme < 2) await warten(700);
  }
}
async function klickTexte(p, txt) {
  const ok = await p.evaluate((txt) => {
    const els = [...document.querySelectorAll("button, a, [role=button], [role=tab], li, div[onclick], summary, label")]
      .filter((e) => (e.innerText || "").trim().includes(txt)).sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    if (!els[0]) return false;
    els[0].scrollIntoView({ block: "center" }); els[0].click(); return true;
  }, txt);
  if (ok) await stabil(p);
  return ok;
}
async function chercher(page, valeur) {
  return page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", valeur);
}
// 03.09 (oeil-45) : `app_state.value` est du TEXTE (les migrations le
// castent en `value::jsonb`). L'ancienne version lisait `rec.value.weeks`
// sur une CHAINE : weeks etait toujours undefined, treffer toujours vide,
// et le nettoyage se declarait termine sans avoir ouvert le plan. On
// parse, et on dit franchement quand on n'y arrive pas.
async function planLesen(p, nom) {
  return p.evaluate(async (nom) => {
    if (!window.storage) return { fehler: "window.storage absent — mode Lokal ?" };
    const rec = await window.storage.get("state:wa");
    if (!rec) return { version: null, treffer: [], leer: true };
    let wa = rec.value;
    if (typeof wa === "string") {
      try { wa = JSON.parse(wa); }
      catch (e) { return { fehler: "state:wa illisible : " + String(e).slice(0, 120), version: rec.version }; }
    }
    const weeks = (wa && wa.weeks) || [];
    if (!Array.isArray(weeks)) return { fehler: "state:wa sans weeks[]", version: rec.version };
    const treffer = [];
    weeks.forEach((w, wi) => ((w && w.blocks) || []).forEach((b, bi) => {
      if (((b && b.titles) || []).some((t) => String(t || "").includes(nom))) treffer.push({ weekTag: w.tag, wi, bi, titles: b.titles });
    }));
    return { version: rec.version, wochen_gelesen: weeks.length, treffer };
  }, nom);
}

const pw = geheimnis();
{
  const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!j.genommen) {
    throw new Error("PAS PU OUVRIR LE NAVIGATEUR : l'ecluse est tenue depuis "
      + `${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"}`
      + ", et 20 min d'attente n'ont pas suffi. Le sol reste sale et on le DIT, "
      + "plutot que d'ouvrir un second Chrome sur une machine de 7,2 Go.");
  }
}
const nav = await puppeteer.launch({ executablePath: chromePfad(), headless: "new", args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 } });
const rapport = { am: new Date().toISOString(), passes: [] };
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") (rapport.erreurs_console ||= []).push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => (rapport.erreurs_console ||= []).push("PAGEERROR " + String(e).slice(0, 300)));

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 40 && !dedans; i++) { await warten(1000); dedans = await page.evaluate(() => document.body.innerText.includes("Mein Konto")); }
  if (!dedans) throw new Error("connexion impossible");

  // 03.09 (oeil-45) : ces quatre gestes rendaient un booleen que personne
  // ne lisait. Un « Wochenplan » manque, et la boucle ci-dessous comptait
  // zero carte sur un ecran qui n'etait pas le bon — « sol rendu », a
  // tort. Chaque geste est desormais consigne, et l'absence du champ de
  // recherche leve.
  rapport.navigation = {
    planung: await klickTexte(page, "PLANUNG"),
    wochenplan: await klickTexte(page, "Wochenplan"),
  };
  await stabil(page);
  rapport.navigation.recherche = await chercher(page, NOM);
  if (!rapport.navigation.wochenplan) throw new Error("l'onglet Wochenplan ne s'ouvre pas — rien n'est nettoye");
  if (!rapport.navigation.recherche) throw new Error("champ « Suchen — Baustelle » introuvable — le filtre n'est pas pose");
  await stabil(page);

  for (let tour = 0; tour < 10; tour++) {
    const cartes = await page.evaluate((nom) => [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom)).length, NOM);
    rapport.passes.push({ tour, cartes_avant: cartes });
    if (!cartes) break;
    const okCroix = await page.evaluate((nom) => {
      const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
      const x = carte && carte.querySelector(".wm-del");
      if (!x) return false;
      x.scrollIntoView({ block: "center" }); x.click(); return true;
    }, NOM);
    await warten(500);
    if (!okCroix) { rapport.passes[rapport.passes.length - 1].croix_introuvable = true; break; }
    const boite = await page.evaluate(() => {
      const m = document.querySelector(".modal-bg .modal");
      return m ? { texte: (m.innerText || "").slice(0, 200), exige_un_mot: !!m.querySelector("input[placeholder]") } : null;
    });
    rapport.passes[rapport.passes.length - 1].boite = boite;
    if (boite && boite.exige_un_mot) {
      await page.evaluate(() => {
        const inp = document.querySelector(".modal-bg .modal input[placeholder]");
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, "LÖSCHEN"); inp.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await warten(400);
    }
    // 03.09 (oeil-45) : ce clic etait muet — `if (b) b.click()` sans
    // retour. Une modale qui ne porte pas de bouton actif faisait tourner
    // les dix tours a vide, sans que le rapport dise pourquoi.
    const confirme = await page.evaluate(() => {
      const m = document.querySelector(".modal-bg .modal");
      if (!m) return { modale: false };
      const b = [...m.querySelectorAll("button")].find((x) => /löschen|OK/i.test(x.innerText || "") && !x.disabled);
      if (!b) return { modale: true, bouton: false };
      b.click();
      return { modale: true, bouton: true };
    });
    rapport.passes[rapport.passes.length - 1].confirme = confirme;
    await stabil(page);
    if (confirme.modale && !confirme.bouton) break; // rien a gagner a insister
  }

  await bild(page, join(repo, "docs", "AUTOPILOT", "V10", "r08-a6-URGENCE-apres-nettoyage.jpeg"));
  let reste = null;
  for (let i = 0; i < 15; i++) {
    reste = await planLesen(page, NOM);
    if (reste.treffer && !reste.treffer.length) break;
    await warten(1000);
  }
  rapport.sol_rendu_state_wa = reste;
  rapport.sol_rendu_mosaik = await page.evaluate((nom) => [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom)).length, NOM);
} catch (e) {
  rapport.ERREUR = String((e && e.stack) || e);
} finally {
  try { await nav.close(); } catch { /* navigateur deja mort */ }
  gib("CHROME", MOI_CHROME);
}
// LE VERDICT COMPTE, il ne se contente plus de l'absence d'exception
// (03.09, oeil-45) : le sol n'est rendu que si la mosaique ne porte plus
// AUCUNE carte du nom ET que state:wa, LU et parse, n'en porte plus non
// plus. Un plan illisible (champ `fehler`) n'est pas un plan propre.
const planLu = rapport.sol_rendu_state_wa || null;
const planPropre = !!planLu && !planLu.fehler && Array.isArray(planLu.treffer) && planLu.treffer.length === 0;
const mosaikPropre = rapport.sol_rendu_mosaik === 0;
rapport.verdict = { ok: !rapport.ERREUR && planPropre && mosaikPropre, plan_propre: planPropre, mosaik_propre: mosaikPropre };
writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "R08-A6-NETTOYAGE-URGENCE.json"), JSON.stringify(rapport, null, 2), "utf8");
if (!rapport.verdict.ok) process.exitCode = 1;
console.log(JSON.stringify({ ok: rapport.verdict.ok, ERREUR: rapport.ERREUR || null,
  sol_rendu_mosaik: rapport.sol_rendu_mosaik, sol_rendu_state_wa: rapport.sol_rendu_state_wa }, null, 2));
