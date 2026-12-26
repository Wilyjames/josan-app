// K7 · 26.12.2026 — VIELE FRAGEN SCHNELL GEHÖRT : nur die Antwort, nichts wird bestätigt. Eine Basis, mehrere Fenster nebeneinander ; liest auch die neue Seite von Wily (josan:wily_plattform_1224).
//   BANK_TMP=<d> node scripts/wily-fehlt-1225/hoeren.mjs --karte <CLES.tsv> --dist <d> --saetze <n ⇥ profil ⇥ satz> [--nur 1,4] [--fenster 6]
import fs from "node:fs"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, nur = arg("nur") ? arg("nur").split(",") : null, warte = (ms) => new Promise((r) => setTimeout(r, ms));
const L = fs.readFileSync(arg("saetze"), "utf8").split("\n").filter(Boolean).map((z) => z.split("\t")).filter(([n]) => !nur || nur.includes(n)), aus = new Map();
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), an: ["josan:zwilling_eins_1223"] });
const je = new Map(); for (const z of L) { if (!je.has(z[1])) je.set(z[1], []); je.get(z[1]).push(z); }
const teile = Math.max(1, Math.floor(Number(arg("fenster", "6")) / je.size)), koerbe = [...je.values()].flatMap((l) => Array.from({ length: Math.min(teile, l.length) }, (_, i) => l.filter((__, k) => k % teile === i)));
await Promise.all(koerbe.map(async (korb) => {
  let s = null; for (const [n, drole, satz] of korb) try {
    s ||= await bank.sitzung({ drole, breite: 1440, planspiel: false }); const p = s.page; await s.geh("/"); await s.geh("/assistent"); await s.ruhig(12000, 700);
    const lies = () => p.evaluate((q) => { const w = [...document.querySelectorAll(".ja-wechsel")].filter((x) => { const f = x.querySelector(".ja-frage-t"); return f && f.textContent.trim() === q; }).pop() || [...document.querySelectorAll(".ja-wechsel")].pop(); return w ? [...w.querySelectorAll("[data-anker='assistent.antwort'],.ja-antwort,[data-anker='assistent.befehl']")].filter((x, i, a) => x.getClientRects().length && !a.some((y) => y !== x && y.contains(x))).map((x) => x.innerText.replace(/\s+/g, " ").trim()).join(" || ") || w.innerText.replace(/\s+/g, " ").trim().slice(q.length).trim() : ""; }, satz);
    const e = p.locator("#assistent-eingabe").filter({ visible: true }).first(); await e.fill(satz); await e.press("Enter");
    let r = "", gleich = 0; for (let i = 0; i < 80 && gleich < 5; i++) { await warte(250); const x = await lies(); if (x && x === r && !/wird gelesen|wird geladen|liest|einen Moment/i.test(x)) gleich++; else gleich = 0; r = x; }
    aus.set(n, r || "(keine Antwort gelesen)");
  } catch (e) { aus.set(n, "PANNE DU BANC : " + String(e.message || e).slice(0, 200)); }
}));
for (const [n, d, q] of L) console.log(`${n} · ${d} · « ${q} »\n   ${aus.get(n)}`); process.exit(0);
