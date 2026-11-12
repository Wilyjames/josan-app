// ROUGE VOULU : PR-gf-f-01 — au téléphone (390 px), des champs de saisie ont une police calculée < 16 px :
// iOS zoome la page au focus (la maison le dit elle-même, src/styles.js:4386 « iOS ZOOME tout champ sous 16px au focus — on l'en empêche »).
// À verdir par A.u-styles (voir docs/PROFILS-1111/gf-f.md, PR-gf-f-01).
// ============================================================
//  Build de prod local, monde de banc PGlite, Chromium, réseau coupé hors 127.0.0.1 (gf-f-lib.mjs).
//  Compte Geschäftsführung (chefin), 390×844 tactile. Chaque écran du menu est ouvert ; on relève TOUS les
//  input / select / textarea visibles (hors case, radio, curseur, fichier) et leur font-size calculé.
//  En même temps (même passage, relevé seulement) : les cibles tactiles sous 44 px, classées selon la clause (185).
//    node scripts/profils-1111/gf-f-01-champs-16px.rouge.mjs [--rolle chefin|master] [--taille 390] [--nur stamm,loehne] [--aus fichier.json]
//  Code 0 = VERT (aucun champ < 16 px) · 1 = ROUGE (attendu aujourd'hui) · 2 = banc cassé.
// ============================================================
import fs from "node:fs";
import { starten, warten } from "./gf-f-lib.mjs";

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const rolle = arg("rolle", "chefin"); const taille = Number(arg("taille", "390")); const nur = arg("nur", "") ? arg("nur", "").split(",") : null;
let h; try { h = await starten(); } catch (e) { console.error("BANK KAPUTT", e); return __fin(2); }
const c = await h.kontext(taille); const page = await c.newPage();
try { await h.anmelden(page, rolle); } catch (e) { console.error("BANK KAPUTT (anmelden)", e.message); return __fin(2); }
const views = await page.evaluate(() => [...new Set([...document.querySelectorAll("nav.side-nav [data-view]")].map((e) => e.getAttribute("data-view")))]);
function relever() {
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === "none" || s.visibility === "hidden") return false; } return true; };
  const klasse = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 4).join(".") : "");
  const felder = [...document.querySelectorAll("input,select,textarea")].filter(sichtbar).filter((e) => !/^(checkbox|radio|range|file|hidden|color|button|submit)$/.test(e.type || ""));
  const klein = felder.map((e) => ({ k: klasse(e), px: parseFloat(getComputedStyle(e).fontSize), n: (e.getAttribute("aria-label") || e.placeholder || e.getAttribute("data-anker") || "").slice(0, 30), zelle: !!e.closest("td,th") })).filter((x) => x.px < 16);
  // cibles : clause (185) — tout ce qui COMMANDE doit 44 px ; la cellule d'un tableau de saisie dense doit 24 px
  const haupt = document.querySelector("main") || document.body;
  const ziele = [...haupt.querySelectorAll("button,[role=button],[role=tab],summary,select,input[type=checkbox],input[type=radio],a[href]")].filter(sichtbar);
  const eng = [];
  for (const e of ziele) { let r = e.getBoundingClientRect(); // une case dans un <label> : la cible est le label
    const lab = /^(checkbox|radio)$/.test(e.type || "") ? e.closest("label") : null; if (lab) r = lab.getBoundingClientRect();
    const zelle = !!e.closest("td,th"); const inline = e.tagName === "A" && getComputedStyle(e).display === "inline";
    const w = Math.round(r.width), hh = Math.round(r.height); if (inline) continue;
    if (zelle ? (w < 24 || hh < 24) : (w < 44 || hh < 44)) eng.push({ k: klasse(e), t: (e.innerText || e.getAttribute("aria-label") || e.title || "").trim().replace(/\s+/g, " ").slice(0, 18), w, h: hh, zelle }); }
  return { nFelder: felder.length, klein, nZiele: ziele.length, eng };
}
const aus = { faute: "PR-gf-f-01", rolle, taille, ecrans: {} }; let total = 0, felder = 0;
for (const v of views) { if (nur && !nur.includes(v)) continue;
  await h.menue(page, v); await warten(1700);
  const r = await page.evaluate(relever); aus.ecrans[v] = r; total += r.klein.length; felder += r.nFelder;
  if (r.klein.length) console.log(`ROUGE ${v.padEnd(16)} ${r.klein.length}/${r.nFelder} champs < 16 px : ${[...new Set(r.klein.map((x) => `${x.k} ${x.px}px`))].slice(0, 4).join(" · ")}`);
}
const datei = arg("aus", ""); if (datei) fs.writeFileSync(datei, JSON.stringify(aus));
await h.schluss();
console.log(`${total ? "ROUGE" : "VERT "} PR-gf-f-01 — ${rolle} ${taille} px : ${total} champs < 16 px sur ${felder} (${Object.values(aus.ecrans).filter((e) => e.klein.length).length} écrans sur ${Object.keys(aus.ecrans).length})`);
return __fin(total ? 1 : 0);
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
