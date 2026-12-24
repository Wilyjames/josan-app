// node bank-stimme.mjs <arbre> <dist> <carte.tsv> <wav> <image> [breite] [profil]   — une question DITE au faux micro de Chromium, dans l'app montée
import path from "node:path"; import { pathToFileURL } from "node:url"; import { createRequire } from "node:module";
const [, , ARBRE, DIST, KARTE, WAV, BILD, BREITE = "1440", PROFIL = "chefin"] = process.argv; process.chdir(ARBRE);
const pw = createRequire(path.join(ARBRE, "x.js"))("playwright"); const start = pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch = (o = {}) => start({ ...o, args: [...(o.args || []), "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-audio-capture=${path.resolve(WAV)}%noloop`] });
const { bankStarten } = await import(pathToFileURL(path.join(ARBRE, "scripts/planspiel-abnahme-1222/bank.mjs")).href);
const bank = await bankStarten({ karte: path.resolve(KARTE), dist: path.resolve(DIST), bauen: false, an: ["josan:stimme_geraet_1224", ...String(process.env.AN || "").split(",").filter(Boolean)] });
const s = await bank.sitzung({ drole: PROFIL, breite: Number(BREITE), planspiel: false, ruhig: 300 }); const p = s.page; const dehors = [];
p.on("request", (r) => { const u = r.url(); if (!u.startsWith(bank.APP) && !/supabase|localhost|^data:|^blob:/.test(u)) dehors.push(u.slice(0, 100)); });
const stimmeAnfragen = []; p.on("response", (r) => { if (r.url().includes("/stimme/")) stimmeAnfragen.push(r.status() + " " + r.url().split("/stimme/")[1]); });
try {
  if (PROFIL === "mitarbeiter") await p.waitForTimeout(3000); else { await s.geh("/assistent"); }
  await p.waitForTimeout(1500); await s.ruhig(4000);
  const mikro = p.locator('[data-anker="assistent.mikro"]').first(); console.log("micro visible :", await mikro.count(), await mikro.isVisible().catch(() => false));
  const eingabe = p.locator('[data-anker="assistent.eingabe"]').first();
  await p.evaluate(() => { window.__wort = []; new MutationObserver(() => { const n = [...document.querySelectorAll('.ja-kopf time, .ja-wechsel')].map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 120)); const l = JSON.stringify(n); if (window.__wort.at(-1) !== l) window.__wort.push(l); }).observe(document.body, { childList: true, subtree: true }); });
  // 1er appui : l'accord, puis le chargement du modèle (on arrête dès qu'il écoute)
  await mikro.click(); const ja = p.locator('[data-anker="assistent.zustimmung-ja"]'); if (await ja.count()) { console.log("accord demandé : oui"); await ja.click(); }
  const t0 = Date.now(); const laden = new Set(); let hoert = false;
  for (let i = 0; i < 300 && !hoert; i++) { const v = await eingabe.inputValue().catch(() => ""); if (/geladen/.test(v)) laden.add(v); hoert = (await mikro.getAttribute("aria-label")) === "Aufnahme beenden" && !/geladen/.test(v) && laden.size > 0; await p.waitForTimeout(100); }
  console.log("modèle chargé en", Date.now() - t0, "ms ; étapes :", [...laden].join(" | "), "; demandes :", stimmeAnfragen.length + " fichiers, " + [...new Set(stimmeAnfragen.map((x) => x.split(" ")[0]))].join("/"));
  await p.waitForTimeout(3000); if ((await mikro.getAttribute("aria-label")) === "Aufnahme beenden") await mikro.click(); await p.waitForTimeout(2500);   // arrêter : rien entendu d'utile
  await eingabe.fill(""); const vor = await p.locator('[data-anker="assistent.frage"]').count();
  // 2e appui : la phrase du fichier est dite depuis le début
  const t1 = Date.now(); await mikro.click(); const prov = []; let frage = null;
  for (let i = 0; i < 250; i++) { const v = await eingabe.inputValue().catch(() => ""); if (v && prov[prov.length - 1] !== v) { prov.push(v); if (prov.length === 3 && process.env.BILD_HOERT) await s.bild(process.env.BILD_HOERT); } if (await p.locator('[data-anker="assistent.frage"]').count() > vor) { frage = (await p.locator('[data-anker="assistent.frage"]').last().innerText()).replace(/\s+/g, " "); break; } await p.waitForTimeout(100); }
  console.log("mots pendant qu'on parle :", prov.slice(0, 8).join(" | ")); console.log("question posée après", Date.now() - t1, "ms :", frage);
  await p.waitForTimeout(2500); await s.ruhig(6000);
  // l'offre du second écouteur après une phrase longue ; rien n'est chargé avant l'appui
  const offre = p.locator('[data-anker="assistent.zweit-laden"]'); const zw = () => stimmeAnfragen.filter((x) => x.includes("whisper")).length;
  console.log("offre :", await offre.count(), JSON.stringify(await offre.innerText().catch(() => "")), "· morceaux Whisper chargés avant l'appui :", zw());
  if (await offre.count()) { await offre.scrollIntoViewIfNeeded(); await s.bild(BILD.replace(/\.jpg$/, "-offre.jpg")); const tl = Date.now(); await p.locator('[data-anker="assistent.zweit-laden-knopf"]').click();
    for (let i = 0; i < 1200; i++) { if (!(await offre.count())) break; await p.waitForTimeout(100); } console.log("second écouteur chargé en", Date.now() - tl, "ms ;", zw(), "fichiers ; l'offre reste :", await offre.count()); }
  // 3e appui : la même phrase, cette fois réécoutée
  await eingabe.fill(""); const vor2 = await p.locator('[data-anker="assistent.frage"]').count(); const t2 = Date.now(); await mikro.click(); let genauerMs = null, frage2 = null, feld = "";
  for (let i = 0; i < 300; i++) { if (process.env.SOFORT && genauerMs != null) { await p.locator('[data-anker="assistent.fragen"]').click().catch(() => {}); console.log('Fragen pressé pendant la réécoute'); await p.waitForTimeout(18000); console.log('questions après 18 s :', JSON.stringify(await p.locator('[data-anker="assistent.frage"]').allInnerTexts()), 'champ:', JSON.stringify(await eingabe.inputValue()), 'réponses vues :', JSON.stringify((await p.evaluate(() => window.__wort)).slice(-4)), 'genauer:', await p.locator('[data-anker="assistent.genauer"]').count()); break; }
    if (genauerMs == null && await p.locator('[data-anker="assistent.genauer"]').count()) { genauerMs = Date.now() - t2; feld = await eingabe.inputValue().catch(() => ""); await s.bild(BILD.replace(/\.jpg$/, "-genauer.jpg")); }
    if (await p.locator('[data-anker="assistent.frage"]').count() > vor2) { frage2 = (await p.locator('[data-anker="assistent.frage"]').last().innerText()).replace(/\s+/g, " "); break; } await p.waitForTimeout(100); }
  console.log("3e appui : « genauer » après", genauerMs, "ms, champ pendant l'attente :", JSON.stringify(feld), "; question posée après", Date.now() - t2, "ms :", frage2);
  await p.waitForTimeout(2500); await s.ruhig(6000);
  const antwort = await p.evaluate(() => { const b = [...document.querySelectorAll('[data-anker="assistent.block"],[data-anker="assistent.satz"],.ja-antwort')].filter((e) => e.getClientRects().length); return b.slice(-4).map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 160)); });
  console.log("réponse :", antwort); console.log("demandes hors de la maison :", dehors.length, dehors.slice(0, 3)); console.log("console :", s.konsole.filter((x) => /stimme|vosk|worker|wasm|csp/i.test(x)).slice(0, 5));
  await s.bild(BILD);
} catch (e) { console.log("FEHLER", String(e.stack || e).slice(0, 600)); }
await bank.zu(); process.exit(0);
