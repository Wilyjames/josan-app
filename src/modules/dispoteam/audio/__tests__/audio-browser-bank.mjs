// ============================================================
//  06.11.2026 · BANC NAVIGATEUR — Sprachnachrichten (M3c, M3d).
//  Node n'a pas de DOM (ni jsdom ni happy-dom dans le dépôt) : les effets
//  React d'AudioBlase et d'AudioAufnahme ne tournent qu'ici (et la vraie file
//  des événements « play » : deux play() dans la même tâche), dans le
//  Chromium de Playwright, servi par Vite. Code de sortie : 0 = vert.
//  Lancer depuis la racine : node src/modules/dispoteam/audio/__tests__/audio-browser-bank.mjs
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";

const server = await createServer({ server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen();
const port = server.httpServer.address().port;
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
let ok = false, schritt = "laden";
const r = { fehler: [] };
// play() natif, comme les commandes du navigateur ; on attend sa promesse.
const nativ = (page, sel) => page.evaluate(async (q) => { try { await document.querySelector(q).play(); } catch { /* le banc lira paused */ } }, sel);
const spielt = (sel) => `!document.querySelector("${sel}").paused`;
// L'événement « play » est mis en file (tâche du navigateur) : on laisse passer ces tâches avant le geste
// suivant, comme le fait un humain. Deux play() dans la MÊME tâche ne sont pas un geste réel.
const ruhe = (page) => page.evaluate(() => new Promise((r) => setTimeout(r, 300)));
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => r.fehler.push(String(e)));
  await page.goto(`http://127.0.0.1:${port}/src/modules/dispoteam/audio/__tests__/browser/bank.html`);
  await page.waitForFunction(() => document.querySelectorAll("#b1 audio, #b2 audio").length === 2, null, { timeout: 15000 });
  // M3c : deux bulles — lancer la 2e met la 1re en pause (les deux sont inscrites par l'effet du composant).
  schritt = "blase1"; await page.click('#b1 button[aria-label="Abspielen"]'); await page.waitForFunction(spielt("#b1 audio"), null, { timeout: 5000 }); await ruhe(page);
  schritt = "blase2"; await page.click('#b2 button[aria-label="Abspielen"]'); await page.waitForFunction(spielt("#b2 audio"), null, { timeout: 5000 }); await ruhe(page);
  r.blaseEinzeln = await page.evaluate(() => document.querySelector("#b1 audio").paused);
  // par les commandes NATIVES : b1.play() direct met b2 en pause (écouteur « play » posé par l'effet)
  schritt = "nativ"; await nativ(page, "#b1 audio"); await page.waitForFunction(spielt("#b1 audio"), null, { timeout: 5000 }); await ruhe(page);
  r.blaseNativ = await page.evaluate(() => document.querySelector("#b2 audio").paused);
  // M3d : la réécoute — elle aussi inscrite.
  schritt = "aufnahme"; await page.click('#auf button[aria-label="Sprachnachricht aufnehmen"]');
  await page.waitForSelector('#auf button[aria-label="Stopp und anhören"]', { timeout: 5000 });
  await page.click('#auf button[aria-label="Stopp und anhören"]');
  await page.waitForSelector("#auf audio.dta-vorhoeren", { timeout: 5000 });
  schritt = "vorhoer"; await nativ(page, "#auf audio"); await page.waitForFunction(spielt("#auf audio"), null, { timeout: 5000 }); await ruhe(page);
  r.vorhoerPausiertBlase = await page.evaluate(() => document.querySelector("#b1 audio").paused);
  schritt = "blase-nach-vorhoer"; await nativ(page, "#b2 audio"); await page.waitForFunction(spielt("#b2 audio"), null, { timeout: 5000 }); await ruhe(page);
  r.blasePausiertVorhoer = await page.evaluate(() => document.querySelector("#auf audio").paused);
  // Course réelle (« corrige », 06.11) : deux départs dans la MÊME tâche, événements « play » en file.
  // Avant : les deux finissaient en pause. Maintenant : le dernier lancé gagne, un seul joue.
  const allesStill = () => page.evaluate(() => document.querySelectorAll("audio").forEach((a) => a.pause())).then(() => ruhe(page));
  const stand = () => page.evaluate(() => ["#b1", "#b2", "#auf"].map((x) => document.querySelector(x + " audio").paused));
  schritt = "gleiche-aufgabe-12"; await allesStill();
  await page.evaluate(() => { const q = (x) => document.querySelector(x + " audio"); q("#b1").play().catch(() => {}); q("#b2").play().catch(() => {}); });
  await ruhe(page); r.nativ12 = await stand();
  schritt = "gleiche-aufgabe-21";
  await page.evaluate(() => { const q = (x) => document.querySelector(x + " audio"); q("#b2").play().catch(() => {}); q("#b1").play().catch(() => {}); });
  await ruhe(page); r.nativ21 = await stand();
  schritt = "klick-dann-nativ"; await allesStill();
  await page.evaluate(() => { document.querySelector('#b1 button[aria-label="Abspielen"]').click(); document.querySelector("#b2 audio").play().catch(() => {}); });
  await ruhe(page); r.klickNativ = await stand();
  const gleich = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  // Chemins Senden du COMPOSANT (tour 4, N17/N18) — enregistreur à arrêt asynchrone, envoi lent.
  const envois = () => page.evaluate(() => window.__envois.length);
  const auf2 = (label) => `#auf2 button[aria-label="${label}"]`;
  // N18 : Senden cliqué pendant « stoppt » → part UNE fois l'arrêt fini (pas ignoré)
  schritt = "senden-waehrend-stoppt";
  await page.click(auf2("Sprachnachricht aufnehmen")); await page.waitForSelector(auf2("Stopp und anhören"), { timeout: 5000 });
  await page.click(auf2("Stopp und anhören")); await page.waitForSelector("#auf2 .dta-status", { timeout: 5000 });
  await page.click(auf2("Senden"));
  await page.waitForFunction(() => window.__envois.length >= 1, null, { timeout: 5000 }).catch(() => {});
  r.sendenWaehrendStoppt = await envois();
  await page.waitForSelector(auf2("Sprachnachricht aufnehmen"), { timeout: 5000 });   // retour à « bereit » après l'envoi
  // N17 : double clic sur Senden (même tâche) pendant la réécoute → UN seul envoi
  schritt = "doppelklick-senden";
  await page.click(auf2("Sprachnachricht aufnehmen")); await page.waitForSelector(auf2("Stopp und anhören"), { timeout: 5000 });
  await page.click(auf2("Stopp und anhören")); await page.waitForSelector("#auf2 audio.dta-vorhoeren", { timeout: 5000 });
  await page.evaluate((sel) => { const k = document.querySelector(sel); k.click(); k.click(); }, auf2("Senden"));
  await page.waitForSelector(auf2("Sprachnachricht aufnehmen"), { timeout: 5000 });
  r.doppelklickEnvois = (await envois()) - r.sendenWaehrendStoppt;
  r.sendenOk = r.sendenWaehrendStoppt === 1 && r.doppelklickEnvois === 1;
  r.rennenOk = gleich(r.nativ12, [true, false, true]) && gleich(r.nativ21, [false, true, true]) && gleich(r.klickNativ, [true, false, true]);
  ok = r.blaseEinzeln && r.blaseNativ && r.vorhoerPausiertBlase && r.blasePausiertVorhoer && r.rennenOk && r.sendenOk && !r.fehler.length;
} catch (e) { r.abbruch = schritt + " : " + String(e).slice(0, 160); }
finally { await browser.close(); await server.close(); }
console.log(JSON.stringify(r));
console.log(ok ? "BROWSER-BANK VERT" : "BROWSER-BANK ROUGE");
process.exit(ok ? 0 : 1);
