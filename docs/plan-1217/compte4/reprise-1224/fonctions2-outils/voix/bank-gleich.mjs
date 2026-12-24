// node bank-gleich.mjs <arbre> <dist> <carte> <phrases.json : [{id,text}]> <sortie.json> [clés]  — chaque texte ENVOYÉ dans l'app, et sa réponse notée. BREITE=390 : téléphone.
import path from "node:path"; import fs from "node:fs"; import { pathToFileURL } from "node:url";
const [, , ARBRE, DIST, KARTE, EIN, AUS, AN = ""] = process.argv; const L = JSON.parse(fs.readFileSync(EIN, "utf8")); const aus = path.resolve(AUS); process.chdir(ARBRE);
const { bankStarten } = await import(pathToFileURL(path.join(ARBRE, "scripts/planspiel-abnahme-1222/bank.mjs")).href);
const bank = await bankStarten({ karte: path.resolve(KARTE), dist: path.resolve(DIST), bauen: false, an: ["josan:namen_1224", ...AN.split(",").filter(Boolean)] });
const s = await bank.sitzung({ drole: "chefin", breite: Number(process.env.BREITE || 1440), planspiel: false, ruhig: 300 }); const p = s.page, erg = [];
await p.reload(); await p.waitForTimeout(2500); await s.geh("/assistent"); await p.waitForTimeout(1500); await s.ruhig(4000);
const feld = p.locator('[data-anker="assistent.eingabe"]').first(), fragen = p.locator('[data-anker="assistent.frage"]');
for (const { id, text } of L) {
  try {
    const neu = p.locator('[data-anker="assistent.neu"], [data-anker="assistent.leeren"]').first(); if (await neu.count()) { await neu.click().catch(() => {}); await p.waitForTimeout(150); }
    await feld.fill(text); const t0 = Date.now(); await feld.press("Enter"); 
    let alt = "", ruhe = 0; for (let i = 0; i < 60 && ruhe < 5; i++) { await p.waitForTimeout(120);
      const j = await p.evaluate(() => { const f = [...document.querySelectorAll('[data-anker="assistent.frage"]')].at(-1); if (!f) return ""; let e = f; while (e.parentElement && !e.nextElementSibling) e = e.parentElement; const a = []; let n = f; const box = f.closest('[data-anker="assistent.faden"]') || document.body; const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let k; while ((k = w.nextNode())) if (f.compareDocumentPosition(k) & 4 && !f.contains(k)) a.push(k.textContent); return a.join(" ").replace(/\s+/g, " ").trim(); });
      if (j && j === alt) ruhe++; else ruhe = 0; alt = j; }
    erg.push({ id, text, bulle: (await fragen.last().innerText().catch(() => "")).replace(/\s+/g, " ").replace(/\s*[☆★]\s*$/, ""), antwort: alt.slice(0, 1200), ms: Date.now() - t0 });
  } catch (e) { erg.push({ id, text, fehler: String(e).slice(0, 200) }); }
}
fs.writeFileSync(aus, JSON.stringify(erg, null, 1)); await bank.zu(); process.exit(0);
