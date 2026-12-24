// node bank-saetze.mjs <arbre> <dist> <carte.tsv> <dossier wav> <liste de fichiers, virgules> <sortie.json> [clés en plus]
// Les phrases DITES dans l'app montée : le son d'un fichier entre par le micro de la page (toujours le même son), passe par la dictée de l'app,
// et on note ce que Vosk a écrit, ce que le second écouteur a rendu, la question posée et le temps.
import path from "node:path"; import fs from "node:fs"; import { pathToFileURL } from "node:url";
const [, , ARBRE, DIST, KARTE, WAV, LISTE, AUS, AN = ""] = process.argv; process.chdir(ARBRE);
const { bankStarten } = await import(pathToFileURL(path.join(ARBRE, "scripts/planspiel-abnahme-1222/bank.mjs")).href);
const bank = await bankStarten({ karte: path.resolve(KARTE), dist: path.resolve(DIST), bauen: false, an: ["josan:stimme_geraet_1224", ...AN.split(",").filter(Boolean)] });
const s = await bank.sitzung({ drole: "chefin", breite: 1440, planspiel: false, ruhig: 300 }); const p = s.page; const dehors = [], erg = [];
p.on("request", (r) => { const u = r.url(); if (!u.startsWith(bank.APP) && !/supabase|localhost|^data:|^blob:/.test(u)) dehors.push(u.slice(0, 100)); });
await p.route("**/__wav/*", (r) => r.fulfill({ path: path.join(WAV, r.request().url().split("/__wav/")[1]), contentType: "audio/wav" }));
await p.addInitScript(() => { window.__wav = null; navigator.mediaDevices.getUserMedia = async () => { try { if (window.__ctx) await window.__ctx.close(); } catch { /* déjà fermé */ } const ctx = window.__ctx = new AudioContext(); const dst = ctx.createMediaStreamDestination(); { const r = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = r.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() - 0.5) * 0.0006; const q = ctx.createBufferSource(); q.buffer = r; q.loop = true; q.connect(dst); q.start(); }   // le souffle d'une pièce calme : le flux vit, la fin de phrase se reconnaît
  if (window.__wav) { const buf = await ctx.decodeAudioData(await (await fetch("/__wav/" + window.__wav)).arrayBuffer()); const q = ctx.createBufferSource(); q.buffer = buf; q.connect(dst); setTimeout(() => q.start(), 400); } return dst.stream; }; });
try {
  await p.reload(); await p.waitForTimeout(2500); await s.geh("/assistent"); await p.waitForTimeout(1500); await s.ruhig(4000);
  const mikro = p.locator('[data-anker="assistent.mikro"]').first(), eingabe = p.locator('[data-anker="assistent.eingabe"]').first(), fragen = p.locator('[data-anker="assistent.frage"]');
  const still = async () => { for (let i = 0; i < 40; i++) { if ((await mikro.getAttribute("aria-label")) === "Aufnahme beenden") { await mikro.click().catch(() => {}); await p.waitForTimeout(300); } else break; } await p.evaluate(() => { try { speechSynthesis.cancel(); } catch { /* rien */ } }); };
  // accord + modèle de l'écoute ; puis, si la clé du second écouteur est allumée, son chargement par le bouton
  await mikro.click(); const ja = p.locator('[data-anker="assistent.zustimmung-ja"]'); if (await ja.count()) await ja.click();
  for (let i = 0; i < 300; i++) { const v = await eingabe.inputValue().catch(() => ""); if ((await mikro.getAttribute("aria-label")) === "Aufnahme beenden" && !/geladen/.test(v)) break; await p.waitForTimeout(100); } await p.waitForTimeout(500); await still();
  let nr = 0;
  for (const datei of LISTE.split(",")) {
    if (nr++ && nr % 15 === 1) { await still(); const neu = p.locator('[data-anker="assistent.neu"], [data-anker="assistent.leeren"]').first(); if (await neu.count()) { await neu.click().catch(() => {}); await p.waitForTimeout(800); } }
    await still(); await eingabe.fill(""); const vor = await fragen.count(), vorText = vor ? await fragen.last().innerText() : "", vorZeit = await p.locator('[data-anker="assistent.frage"] ~ *, .ja-zeit').count().catch(() => 0); void vorZeit; await p.evaluate((d) => { window.__wav = d; }, datei); const t0 = Date.now(); await mikro.click();
    let vosk = null, genauerMs = null, frage = null, letzte = "";
    for (let i = 0; i < 1500; i++) { const v = await eingabe.inputValue().catch(() => ""); if (v) letzte = v;
      if (genauerMs == null && await p.locator('[data-anker="assistent.genauer"]').count()) { genauerMs = Date.now() - t0; vosk = v || letzte; }
      if (await fragen.count() > vor || (vor && (await fragen.last().innerText()) !== vorText)) { frage = (await fragen.last().innerText()).replace(/\s+/g, " ").replace(/\s*[☆★]\s*$/, ""); break; } await p.waitForTimeout(100); }
    const alleFragen = (await fragen.allInnerTexts()).slice(vor).map((x) => x.replace(/\s+/g, " ")); if (process.env.ALLE) console.log("ALLE", JSON.stringify(alleFragen)); const offre = await p.locator('[data-anker="assistent.zweit-laden-knopf"]').count();
    if (offre) { await p.locator('[data-anker="assistent.zweit-laden-knopf"]').click(); for (let i = 0; i < 1200; i++) { if (!(await p.locator('[data-anker="assistent.zweit-laden"]').count())) break; await p.waitForTimeout(100); } }
    if (process.env.BILD) { await s.bild(process.env.BILD); console.log("fragen:", await fragen.count(), "vor:", vor, "label:", await mikro.getAttribute("aria-label"), "feld:", await eingabe.inputValue(), "alert:", await p.locator(`[data-anker="assistent.stimme-fehlt"]`).innerText().catch(() => "")); }
    erg.push({ datei, ms: Date.now() - t0, genauerMs, vosk: vosk == null ? frage : vosk, frage, zweit: genauerMs != null, offre: !!offre }); console.log(JSON.stringify(erg.at(-1)));
    await p.waitForTimeout(1200); await s.ruhig(5000);
  }
} catch (e) { console.log("FEHLER", String(e.stack || e).slice(0, 600)); }
fs.writeFileSync(AUS, JSON.stringify({ an: AN, dehors, erg }, null, 1)); console.log("hors de la maison :", dehors.length); await bank.zu(); process.exit(0);
