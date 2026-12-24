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
  const antwort = await p.evaluate(() => { const b = [...document.querySelectorAll('[data-anker="assistent.block"],[data-anker="assistent.satz"],.ja-antwort')].filter((e) => e.getClientRects().length); return b.slice(-4).map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 160)); });
  console.log("réponse :", antwort); console.log("demandes hors de la maison :", dehors.length, dehors.slice(0, 3)); console.log("console :", s.konsole.filter((x) => /stimme|vosk|worker|wasm|csp/i.test(x)).slice(0, 5));
  await s.bild(BILD);
} catch (e) { console.log("FEHLER", String(e.stack || e).slice(0, 600)); }
await bank.zu(); process.exit(0);
