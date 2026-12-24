// Z0 · 24.12.2026 — die Sätze, die das Konzept V5 wörtlich nennt, in der montierten App (erfundene Welt), jeder unter dem Profil seines Bereichs.
//  Frage : die Antwort. Auftrag : die Karte vor dem « Ja » wird gelesen und verworfen, nie bestätigt. Nichts wird geschrieben.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [DIST=…] node scripts/z0-smart-v5/saetze.mjs <sortie.json> <fichier profil|phrase> [profil,…]
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus, datei, nur = ""] = process.argv.slice(2), je = new Map();
for (const l of fs.readFileSync(datei, "utf8").split("\n")) { const i = l.indexOf("|"), p = l.slice(0, i).trim(), q = l.slice(i + 1).trim(); if (i > 0 && q && (!nur || nur.split(",").includes(p))) je.set(p, [...(je.get(p) || []), q]); }
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: [], ...(process.env.SAAT ? { weltFertig: (db) => db.exec(fs.readFileSync(process.env.SAAT, "utf8")) } : {}) }), bericht = fs.existsSync(aus) ? JSON.parse(fs.readFileSync(aus, "utf8")).filter((x) => !je.has(x.p)) : [];
const FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])', KARTE = '[data-anker="assistent.befehl"]';
for (const [p, saetze] of je) {
  let s; try {
    const ma = p === "ma"; s = await bank.sitzung({ drole: ma ? "mitarbeiter" : p, breite: ma ? 390 : 1440, hoehe: 900, planspiel: false });
    const hin = async () => { if (!ma) await s.geh("/assistent"); else { await s.page.getByText("Heute", { exact: true }).first().click(); await s.ruhig(8000, 600); await s.page.locator('[data-anker="heute.josan"]').first().click(); } await s.ruhig(15000, 900); };
    await hin(); const ort = () => new URL(s.page.url()).pathname, daheim = ort();
    const bild = () => s.page.evaluate((K) => { const a = [...document.querySelectorAll(".ja-antwort")], k = [...document.querySelectorAll(K)], t = (n) => (n ? n.innerText.replace(/\s+/g, " ").slice(0, 1600) : ""); return { n: a.length, a: t(a[a.length - 1]), kn: k.length, k: t(k[k.length - 1]) }; }, KARTE);
    for (const q of saetze) {
      const z = { p, q }; try {
        if (ort() !== daheim || !(await s.page.locator(FELD).count())) await hin();
        const vor = await bild(), feld = s.page.locator(FELD).first(); await feld.fill(q); await feld.press("Enter"); const t0 = Date.now(); let b;
        do { await s.page.waitForTimeout(150); b = ort() === daheim ? await bild() : null; }
        while (b && b.kn === vor.kn && (b.n === vor.n && b.a === vor.a || /wird gelesen|Ich schaue in den Zwilling|noch nicht gelesen. Kommt/.test(b.a) || !b.a) && Date.now() - t0 < 12000);
        z.ms = Date.now() - t0;
        if (!b) { z.art = "schirm"; z.r = ort(); await s.page.waitForTimeout(600); z.r = ort(); }
        else if (b.kn > vor.kn) { z.art = "karte"; z.r = b.k; const nein = s.page.locator('[data-anker="assistent.befehl.nein"]').last(); if (await nein.count()) await nein.click().catch(() => {}); await s.page.waitForTimeout(250); }
        else if (b.n === vor.n && b.a === vor.a) { z.art = "nichts"; z.r = await s.page.evaluate(() => (document.querySelector('[data-anker="assistent.faden"], .ja-faden') || document.body).innerText.replace(/\s+/g, " ").slice(-400)); }
        else { z.art = "antwort"; z.r = b.a; }
      } catch (e) { z.art = "fehler"; z.r = String(e && e.message).slice(0, 200); }
      bericht.push(z); fs.writeFileSync(aus, JSON.stringify(bericht));
    }
    z_schreiben(s, p);
  } catch (e) { bericht.push({ p, art: "fehler", r: String(e && e.message).slice(0, 300) }); }
  try { await s?.zu?.(); } catch { /* rien */ }
  fs.writeFileSync(aus, JSON.stringify(bericht));
}
function z_schreiben(s, p) { const w = (s.schreiben || []).filter((x) => !/zwilling_fakten_melden|messung|puls|gedaechtnis|verlauf|eventlog|app:ui|josan/i.test(JSON.stringify(x))); if (w.length) bericht.push({ p, art: "geschrieben", r: JSON.stringify(w).slice(0, 600) }); }
await bank.zu?.(); process.exit(0);
