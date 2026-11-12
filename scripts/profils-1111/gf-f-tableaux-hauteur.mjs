// ============================================================
//  PROFILS 1111 · M2.p-gf-f · MESURE : les tableaux de données restent-ils à hauteur bornée quand les données grandissent ?
//  Wortlaut l.187 : « tout les tableau de l application doivent avoir a partir d un certain moment une taille fixe meme si
//  les donnee grandisse..ainsi on pourra scroller pour tout voir […] immagine on planifie 40 mitarbeiter ».
//  Monde de banc avec --ma N Mitarbeiter inventés (défaut 60). Pour chaque écran : chaque <table> visible plus haute que
//  1,5 × l'écran dont AUCUN ancêtre (sous <main>) ne défile verticalement dans une boîte bornée.
//    node scripts/profils-1111/gf-f-tableaux-hauteur.mjs [--ma 60] [--rolle chefin] [--taille 1440] [--nur stamm,loehne] [--aus f.json]
//  Code 0 = aucune table sans borne · 1 = au moins une · 2 = harnais cassé.
// ============================================================
import fs from "node:fs";
import { starten, warten } from "./gf-f-lib.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const rolle = arg("rolle", "chefin"); const taille = Number(arg("taille", "1440")); const ma = Number(arg("ma", "60")); const nur = arg("nur", "") ? arg("nur", "").split(",") : null;
let h; try { h = await starten({ welt: { ma } }); } catch (e) { console.error("BANK KAPUTT", e); process.exit(2); }
const c = await h.kontext(taille); const page = await c.newPage(); await h.anmelden(page, rolle);
const views = await page.evaluate(() => [...new Set([...document.querySelectorAll("nav.side-nav [data-view]")].map((e) => e.getAttribute("data-view")))]);
const aus = { rolle, taille, ma, ecrans: {} }; let rot = 0;
for (const v of views) { if (nur && !nur.includes(v)) continue;
  await h.menue(page, v); await warten(2200);
  const r = await page.evaluate(() => { const vh = innerHeight; const haupt = document.querySelector("main") || document.body; const out = [];
    for (const t of haupt.querySelectorAll("table")) { const r = t.getBoundingClientRect(); if (r.width < 2 || r.height < vh * 1.5) continue;
      let borne = null; for (let p = t.parentElement; p && p !== haupt.parentElement; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowY) && p.clientHeight < r.height - 4 && p.clientHeight <= vh * 1.2) { borne = Math.round(p.clientHeight); break; } }
      out.push({ k: "table." + String(t.className).trim().split(/\s+/).slice(0, 2).join("."), anker: (t.closest("[data-anker]") || { getAttribute: () => "" }).getAttribute("data-anker"), lignes: t.rows.length, h: Math.round(r.height), vh, borne }); }
    return out; });
  const frei = r.filter((x) => !x.borne); if (r.length) aus.ecrans[v] = r; rot += frei.length;
  if (r.length) console.log(`${frei.length ? "ROUGE" : "VERT "} ${v.padEnd(16)} ${r.map((x) => `${x.k} ${x.lignes} lignes, ${x.h} px ${x.borne ? `dans un cadre de ${x.borne} px` : "SANS borne (écran " + x.vh + " px)"}`).join(" · ")}`);
}
const datei = arg("aus", ""); if (datei) fs.writeFileSync(datei, JSON.stringify(aus));
await h.schluss(); console.log(rot ? `ROUGE : ${rot} tableaux sans hauteur bornée` : "VERT : chaque grand tableau défile dans son cadre"); process.exit(rot ? 1 : 0);
