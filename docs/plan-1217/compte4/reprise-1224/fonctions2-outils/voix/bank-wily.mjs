// node bank-wily.mjs <arbre> <dist> <carte.tsv> <sortie.pcm> <image> [breite]   — Wily lit une réponse avec sa propre voix, dans l'app montée
import path from "node:path"; import fs from "node:fs"; import { pathToFileURL } from "node:url";
const [, , ARBRE, DIST, KARTE, PCM, BILD, BREITE = "1440", FARBE = "light"] = process.argv; process.chdir(ARBRE);
const { bankStarten } = await import(pathToFileURL(path.join(ARBRE, "scripts/planspiel-abnahme-1222/bank.mjs")).href);
const bank = await bankStarten({ karte: path.resolve(KARTE), dist: path.resolve(DIST), bauen: false, an: ["josan:wily_stimme_1224", "josan:stimme_geraet_1224", "josan:namen_1224"] });
const s = await bank.sitzung({ drole: "chefin", breite: Number(BREITE), planspiel: false, ruhig: 300 }); const p = s.page; await p.emulateMedia({ colorScheme: FARBE }); const dehors = [], stimme = [];
p.on("request", (r) => { const u = r.url(); if (!u.startsWith(bank.APP) && !/supabase|localhost|^data:|^blob:/.test(u)) dehors.push(u.slice(0, 100)); });
p.on("response", (r) => { if (r.url().includes("/stimme/")) stimme.push(r.status() + " " + r.url().split("/stimme/")[1].split("/")[0]); });
try {
  await p.evaluate(() => { window.__ton = []; window.__klick = 0; const alt = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (wann) { window.__ton.push({ ms: Math.round(performance.now() - window.__klick), wann, takt: this.buffer.sampleRate, daten: Array.from(this.buffer.getChannelData(0), (x) => Math.round(Math.max(-1, Math.min(1, x)) * 32767)) }); return alt.apply(this, arguments); }; });
  await s.geh("/assistent"); await p.waitForTimeout(1500); await s.ruhig(4000);
  await p.locator('[data-anker="assistent.eingabe"]').fill("Wer arbeitet morgen in Musterstadt Gbf?"); await p.locator('[data-anker="assistent.fragen"]').click(); await p.waitForTimeout(2500); await s.ruhig(6000);
  const knopf = p.locator('[data-anker="assistent.vorlesen"]').last(); console.log("bouton Vorlesen :", await knopf.count());
  const t0 = Date.now(); await knopf.click();   // 1er appui : la voix n'est pas encore sur l'appareil → elle se charge
  let n = 0; for (let i = 0; i < 600; i++) { n = await p.evaluate(async () => (await (await caches.open("josan-stimme-wily")).keys()).length); if (n >= 17) break; await p.waitForTimeout(100); }
  console.log("voix gardée sur l'appareil :", n, "fichiers en", Date.now() - t0, "ms ; annonce à l'écran :", await p.evaluate(() => (document.body.innerText.match(/keine Männerstimme[^\n]*/) || [""])[0]));
  await knopf.click(); await p.waitForTimeout(300);   // la voix de l'appareil se tait
  await p.locator('[data-anker="assistent.eingabe"]').fill("Wer arbeitet morgen in Musterstadt Gbf?"); await p.locator('[data-anker="assistent.fragen"]').click(); await p.waitForTimeout(2500); await s.ruhig(6000);   // nouvelle question : la voix se prépare
  await p.evaluate(() => { window.__ton = []; window.__klick = performance.now(); }); await p.locator('[data-anker="assistent.vorlesen"]').last().click();   // Wily parle
  for (let i = 0; i < 300; i++) { if (await p.evaluate(() => window.__ton.length) >= 2) break; await p.waitForTimeout(100); } await p.waitForTimeout(2500);
  const ton = await p.evaluate(() => window.__ton); console.log("nouvelle question puis Vorlesen (voix préparée au départ de la question) : premier son après", ton[0] && ton[0].ms, "ms ;", ton.length, "phrases,", ton.reduce((x, t) => x + t.daten.length / t.takt, 0).toFixed(1), "s de parole");
  await p.evaluate(() => { window.__ton = []; window.__klick = performance.now(); }); const k2 = p.locator('[data-anker="assistent.vorlesen"]').last(); await k2.click(); await p.waitForTimeout(2500); await p.evaluate(() => { window.__ton = []; window.__klick = performance.now(); }); await k2.click();   // arrêter, puis relire : moteur chaud
  for (let i = 0; i < 300; i++) { if (await p.evaluate(() => window.__ton.length) >= 2) break; await p.waitForTimeout(100); } await p.waitForTimeout(2500);
  console.log("morceaux (s) :", ton.map((t) => (t.daten.length / t.takt).toFixed(1) + "@" + t.ms).join(" "), "· texte lu :", await p.evaluate(() => { const b = document.querySelectorAll("[data-anker=\"assistent.vorlesen\"]"); const k = b[b.length - 1]; let e = k; for (let i = 0; i < 4 && e.parentElement; i++) e = e.parentElement; return e.innerText.slice(0, 500); })); const ton2 = await p.evaluate(() => window.__ton); console.log("appui suivant (moteur chaud) : premier son après", ton2[0] && ton2[0].ms, "ms");
  const alle = (ton.length ? ton : ton2).flatMap((t) => [...t.daten, ...new Array(Math.round(t.takt * 0.18)).fill(0)]); fs.writeFileSync(PCM, Buffer.from(Int16Array.from(alle).buffer));
  console.log("demandes /stimme/ :", Object.entries(stimme.reduce((a, x) => { a[x] = (a[x] || 0) + 1; return a; }, {})).map(([k, v]) => k + " ×" + v).join(", "));
  console.log("demandes hors de la maison :", dehors.length, dehors.slice(0, 3)); console.log("console :", s.konsole.filter((x) => /stimme|worker|wasm|csp|onnx|espeak/i.test(x)).slice(0, 5));
  await p.locator('[data-anker="assistent.vorlesen"]').last().click(); await p.waitForTimeout(1200); await s.bild(BILD);
} catch (e) { console.log("FEHLER", String(e.stack || e).slice(0, 700)); }
await bank.zu(); process.exit(0);
