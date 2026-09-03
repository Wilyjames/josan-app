// ============================================================
//  V10 · R08 / n439 — « Kollision: state:lohn » EST-ELLE UNE COLLISION ?
//
//  Sonde de MESURE, entierement en LECTURE, gardee pour qui reparera le
//  defaut n439 : la cascade de suppression d'une Baustelle echoue pour le
//  role einsatzleiter en annoncant une collision que personne n'a causee.
//
//  LE RAISONNEMENT, pour qu'il ne se reperde pas. Une collision, c'est
//  quelqu'un d'autre qui a ecrit entre notre lecture et notre ecriture :
//  l'UPDATE porte la version lue et le serveur le refuse (src/supabase.js
//  l.116-123). Elle laisse donc une trace inevitable — LA VERSION DU
//  SERVEUR A CHANGE. Cette sonde lit la version de state:lohn, joue la
//  cascade qui echoue, relit la version. Si elle n'a pas bouge, personne
//  n'a ecrit, et le mot est faux. Mesure du 03.09 : 32 avant, 32 apres,
//  pendant que state:material passait de 235 a 236 et state:eventlog de
//  2214 a 2215 — la cascade est PARTIELLE.
//
//  ELLE N'ECRIT RIEN SUR state:lohn, ET NE DOIT JAMAIS LE FAIRE : c'est le
//  blob de la paie, et l'argent ne se touche pas depuis une sonde.
//
//  PREREQUIS : une Baustelle jetable nommee ci-dessous doit exister au
//  Wochenplan (la sonde de l'entree 28, r08-clause28-ok-weg-probe.mjs, en
//  seme une). La sonde ne seme pas : elle mesure un geste qui echoue.
//  Le contre-essai qui tranche la cause (le meme geste par le profil
//  maitre, tuile « Administrator », qui REUSSIT) vit dans le rapport
//  docs/AUTOPILOT/V10/R08-C77-MASTER-SOL.json.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad, warten, wartenAufMenue, klickText } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// 03.09.2026 — L ECLUSE DU NAVIGATEUR (banc v10.ecluse-navigateur ①) : un seul
// Chrome a la fois dans la maison ; le jeton part aussi si la sonde meurt mal.
const MOI_CHROME = "r08-probe-" + process.pid;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM = "P-K28-OK-WEG";
const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
  $c = Import-Clixml '${COFFRE}'
  $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
  try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();

async function stabil(p, { maxS = 30, minMs = 700 } = {}) {
  await warten(minMs);
  let avant = -1, calme = 0;
  for (let i = 0; i < maxS && calme < 2; i++) {
    let n = -1;
    try { n = await p.evaluate(() => document.body.innerText.length); } catch { /* muette */ }
    calme = (n === avant && n > 0) ? calme + 1 : 0; avant = n;
    if (calme < 2) await warten(700);
  }
}
/** LECTURE SEULE de l'etat d'une clef : sa version, sa taille, jamais son
 *  contenu (state:lohn porte de la paie nominative). */
const version = (p, key) => p.evaluate(async (k) => {
  if (!window.storage || !window.storage.get) return { erreur: "window.storage absent" };
  try {
    const r = await window.storage.get(k, true);
    return r ? { da: true, version: r.version ?? null, octets: (r.value || "").length } : { da: false };
  } catch (e) { return { erreur: String((e && e.message) || e).slice(0, 160) }; }
}, key);

const j = { am: new Date().toISOString(), console: [], reseau_echecs: [] };
{
  const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!j.genommen) throw new Error("PAS PU OUVRIR LE NAVIGATEUR : l ecluse est tenue depuis "
    + (j.alterMin ?? "?") + " min par " + (j.wer ?? "un autre mesureur"));
}
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") j.console.push(m.text().slice(0, 250)); });
  page.on("pageerror", (e) => j.console.push("PAGEERROR " + String(e).slice(0, 250)));
  page.on("response", async (r) => {
    if (r.status() >= 400) {
      let c = ""; try { c = (await r.text()).slice(0, 250); } catch { c = "(illisible)"; }
      j.reseau_echecs.push({ statut: r.status(), url: r.url().slice(0, 170), corps: c });
    }
  });
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]"); await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]"); await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  if (!await wartenAufMenue(page, 45)) throw new Error("connexion impossible");
  await klickText(page, "PLANUNG"); await warten(600);
  await klickText(page, "Wochenplan"); await stabil(page);

  // ── LES VERSIONS AVANT LE GESTE ──────────────────────────────────────
  j.avant = {};
  for (const k of ["state:lohn", "state:material", "state:eventlog"]) j.avant[k] = await version(page, k);

  // ── LA CASCADE, JOUEE JUSQU'AU BOUT ──────────────────────────────────
  await page.evaluate((nom) => {
    const c = [...document.querySelectorAll(".wm-card")].find((x) => (x.innerText || "").includes(nom));
    const d = c && c.querySelector(".wm-del");
    if (d) { d.scrollIntoView({ block: "center" }); d.click(); }
  }, NOM);
  await stabil(page, { minMs: 700 });
  await page.evaluate(() => {
    const i = document.querySelector(".modal-bg .modal input[placeholder]");
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(i, ""); i.dispatchEvent(new Event("input", { bubbles: true })); i.focus();
  });
  await page.keyboard.type("LÖSCHEN", { delay: 45 });
  for (let i = 0; i < 30; i++) {
    const actif = await page.evaluate(() => {
      const m = document.querySelector(".modal-bg .modal");
      const b = m && [...m.querySelectorAll("button")]
        .find((x) => /löschen/i.test(x.innerText || "") && !/abbrechen/i.test(x.innerText || ""));
      return !!(b && !b.disabled);
    });
    if (actif) break;
    await warten(500);
  }
  j.clique = await page.evaluate(() => {
    const m = document.querySelector(".modal-bg .modal");
    const b = m && [...m.querySelectorAll("button")]
      .find((x) => /löschen/i.test(x.innerText || "") && !/abbrechen/i.test(x.innerText || "") && !x.disabled);
    if (!b) return null; b.click(); return (b.innerText || "").trim();
  });
  j.toasts = [];
  for (let i = 0; i < 40; i++) {
    const t = await page.evaluate(() => [...document.querySelectorAll(".toast, [class*='toast']")]
      .map((x) => ({ cls: x.className, txt: (x.innerText || "").replace(/\s+/g, " ").trim() })).filter((x) => x.txt));
    for (const x of t) if (!j.toasts.some((y) => y.txt === x.txt)) j.toasts.push(x);
    await warten(500);
  }
  await stabil(page);

  // ── LES VERSIONS APRES : c'est ici que le mot « collision » se juge ───
  j.apres = {};
  for (const k of ["state:lohn", "state:material", "state:eventlog"]) j.apres[k] = await version(page, k);
  j.carte_survit = await page.evaluate((nom) => [...document.querySelectorAll(".wm-card")]
    .filter((c) => (c.innerText || "").includes(nom)).length, NOM);

  const bouge = (k) => (j.avant[k] || {}).version !== (j.apres[k] || {}).version;
  j.verdict = {
    lohn_version_avant: (j.avant["state:lohn"] || {}).version,
    lohn_version_apres: (j.apres["state:lohn"] || {}).version,
    lohn_a_bouge: bouge("state:lohn"),
    material_a_bouge: bouge("state:material"),
    eventlog_a_bouge: bouge("state:eventlog"),
    baustelle_survit: j.carte_survit > 0,
  };
  await page.screenshot({ path: "docs/AUTOPILOT/V10/v10-r08-c77-kollision-ou-refus.jpeg", type: "jpeg", quality: 80 });
} catch (err) {
  j.ERREUR = String((err && err.stack) || err);
  process.exitCode = 1;
} finally { await nav.close(); }
writeFileSync("docs/AUTOPILOT/V10/R08-C77-KOLLISION-ODER-REFUS.json", JSON.stringify(j, null, 2), "utf8");
console.log(JSON.stringify(j, null, 2));
