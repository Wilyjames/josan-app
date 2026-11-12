#!/usr/bin/env node
// ============================================================
//  R35 · Cockpit « HEUTE IM EINSATZ » — LE BANC DES COLONNES.
//
//  Inhaber (Screenshot Prod 3.4) : « le css est à corriger ». Les colonnes ne
//  fluchtent pas (la pastille d'heure a la largeur de son texte), les longs
//  noms passent sur deux lignes, Sakra et 🚗 changent de place d'une ligne à
//  l'autre.
//
//  Démo locale (?dev=dispo : tout en mémoire, aucune écriture, aucun compte),
//  profil Einsatzleitung, Cockpit. Les lignes de démo reçoivent les cas du
//  screenshot — noms longs, heures de largeur différente, fonctions, marques
//  Sakra / présence / 🚗 / kritisch dans tous les mélanges (noms inventés) — en TEXTE et en
//  pastilles (les classes de l'app), puis on MESURE :
//    · x du nom, de la fonction et de la Baustelle identiques d'une ligne à l'autre (± 1 px),
//      bord droit du groupe des marques identique, marques dans l'ordre Sakra · présence ·
//      🚗 · kritisch, sans trou (écart ≤ 8 px), rien ne déborde de la ligne ;
//    · le nom tient sur UNE ligne, toutes les lignes ont la même hauteur ;
//    · nombre de lignes visuelles : 1 si la carte offre ≥ 700 px, 2 dès 380 px, 3 en dessous
//      (retour coordination 7510e72b4 : à 1280 px, deux lignes et pas trois) ;
//    · aucune marque ni fonction sous le bouton flottant de l'assistant (.jd-knopf).
//  390 / 768 / 1280 / 1700 px, clair et sombre ; captures dans <dossier>.
//
//    node scripts/r35/cockpit-heute/bank.mjs <dossier> [--url http://localhost:5173]
//  Code de sortie 1 si une mesure échoue.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { chromium } from "../../lib/playwright-garde.mjs";

const args = process.argv.slice(2);
const DIR = args.find((a) => !a.startsWith("--")) || "cockpit-heute";
const URL = (args[args.indexOf("--url") + 1] && args.includes("--url")) ? args[args.indexOf("--url") + 1] : "http://localhost:5173";
fs.mkdirSync(DIR, { recursive: true });

const FAELLE = [
  { zeit: "ab 09:00", name: "Lena Brandt", fn: "150 SA", marken: ["sakra", "auto"] },
  { zeit: "06:00 – 18:00", name: "Konstantin Papadopoulos Weber", fn: "375 HIB", marken: ["auto"] },
  { zeit: "07:00 – 17:45", name: "Tom Keller", fn: "100 SI", marken: ["sakra"] },
  { zeit: "22:00 – 06:00", name: "Maximilian Otto Hohenstein-Lang", fn: "150 SA", marken: ["anw", "krit"] },
  { zeit: "06:00 – 16:00", name: "Sara Vogt", fn: "375 HIB", marken: ["sakra", "anw", "auto", "krit"] },
];

async function oeffnen(page, breite) {
  await page.setViewportSize({ width: breite, height: 900 });
  await page.goto(URL + "/?dev=dispo", { waitUntil: "networkidle", timeout: 120000 });
  await page.getByText("Einsatzleitung", { exact: true }).first().click();
  await page.waitForTimeout(2500);
  // L'entrée du menu, cliquée par le DOM : sous 620 px le tiroir est fermé, l'entrée hors de l'écran.
  await page.evaluate(() => { const el = [...document.querySelectorAll("span")].find((x) => x.textContent.trim() === "Cockpit"); el && el.click(); });
  await page.waitForTimeout(2500);
}

async function faelleSetzen(page) {
  return page.evaluate((F) => {
    const zeilen = [...document.querySelectorAll(".cock-cols .sec")].find((s) => /HEUTE IM EINSATZ/.test(s.innerText));
    if (!zeilen) return 0;
    const rows = [...zeilen.querySelectorAll(".drow")];
    rows.forEach((r, i) => {
      const f = F[i % F.length];
      const sp = [...r.children];
      sp[0].textContent = f.zeit; sp[1].textContent = f.name;
      const fn = r.querySelector(".tagfn"); if (fn) fn.textContent = f.fn;
      // les marques : le conteneur de l'app s'il existe, sinon la ligne elle-même (avant le correctif)
      const box = r.querySelector(".heute-marken") || r;
      for (const el of [...r.querySelectorAll(".sakra-chip, .wchip, [title='Fahrzeug']")]) el.remove();
      const mk = (cls, txt, title) => { const s = document.createElement("span"); s.className = cls; s.textContent = txt; if (title) s.title = title; box.appendChild(s); };
      const neu = !!r.querySelector(".heute-marken");
      for (const m of f.marken) {
        if (m === "sakra") mk("sakra-chip", "⭐ Sakra");
        if (m === "anw") mk("wchip green", "🟢 vor Ort");
        if (m === "auto") mk(neu ? "hm-auto" : "", "🚗", "Fahrzeug");
        if (m === "krit") mk("wchip red", "kritisch");
      }
    });
    return rows.length;
  }, FAELLE);
}

function gleich(werte, tol = 1) {
  const v = werte.filter((x) => x != null);
  return v.length < 2 || Math.max(...v) - Math.min(...v) <= tol;
}

async function messen(page, breite) {
  return page.evaluate((breite) => {
    const sec = [...document.querySelectorAll(".cock-cols .sec")].find((s) => /HEUTE IM EINSATZ/.test(s.innerText));
    const rows = [...sec.querySelectorAll(".drow")];
    const rel = (r, el) => { if (!el) return null; const a = r.getBoundingClientRect(), b = el.getBoundingClientRect(); return { l: Math.round(b.left - a.left), r: Math.round(b.right - a.left), h: Math.round(b.height) }; };
    return rows.map((r) => {
      const name = r.children[1];
      const lh = parseFloat(getComputedStyle(name).lineHeight) || 20;
      const marke = (sel) => { const el = r.querySelector(sel); return el ? rel(r, el).r : null; };
      const sichtbar = [...r.querySelectorAll(".time-pill, .w150, .tagfn, .fns, .heute-marken > *")].filter((el) => el.getBoundingClientRect().width > 0);
      const tops = [];
      for (const el of sichtbar) { const t = el.getBoundingClientRect(), m = t.top + t.height / 2; if (!tops.some((x) => Math.abs(x - m) < 8)) tops.push(m); }
      const mk = [...r.querySelectorAll(".heute-marken > *, .sakra-chip, .wchip, [title='Fahrzeug']")].filter((el, i, a) => a.indexOf(el) === i).map((el) => el.getBoundingClientRect());
      const ordnung = ["sakra-chip", "green", "Fahrzeug", "red"];
      const art = (el) => ordnung.findIndex((k) => el.classList.contains(k) || el.title === k);
      const folge = [...r.querySelectorAll(".sakra-chip, .wchip, [title='Fahrzeug']")].sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left).map(art);
      const knopf = document.querySelector(".jd-knopf"); const kr = knopf && getComputedStyle(knopf).display !== "none" ? knopf.getBoundingClientRect() : null;
      const unterKnopf = !!kr && [...mk, ...[r.querySelector(".tagfn")].filter(Boolean).map((e) => e.getBoundingClientRect())].some((b) => b.width > 0 && b.right > kr.left && b.left < kr.right);
      const luecke = mk.length < 2 ? 0 : Math.max(...mk.slice().sort((a, b) => a.left - b.left).map((b, i, a) => (i ? b.left - a[i - 1].right : 0)));
      return {
        sichtzeilen: tops.length, karte_inhalt: Math.round(r.parentElement.clientWidth - parseFloat(getComputedStyle(r.parentElement).paddingLeft) - parseFloat(getComputedStyle(r.parentElement).paddingRight)),
        marken_r: mk.length ? Math.round(Math.max(...mk.map((b) => b.right)) - r.getBoundingClientRect().left) : null,
        marken_folge_ok: folge.every((x, i) => i === 0 || x > folge[i - 1]), luecke: Math.round(luecke), unter_knopf: unterKnopf,
        zeile_h: Math.round(r.getBoundingClientRect().height), zeile_w: Math.round(r.getBoundingClientRect().width),
        name: rel(r, name), name_zeilen: Math.round(name.getBoundingClientRect().height / lh),
        fn: rel(r, r.querySelector(".tagfn")), bst: rel(r, r.querySelector(".fns")),
        sakra: marke(".sakra-chip"), anw: marke(".wchip.green"), auto: marke("[title='Fahrzeug']"), krit: marke(".wchip.red"),
        breite,
      };
    });
  }, breite);
}

const ergebnis = []; let rot = 0;
const browser = await chromium.launch();
for (const breite of [390, 768, 1280, 1700]) for (const thema of ["light", "dark"]) {
  const page = await browser.newPage();
  await oeffnen(page, breite);
  await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, thema);
  const n = await faelleSetzen(page);
  await page.waitForTimeout(300);
  const m = await messen(page, breite);
  // Les mêmes exigences à toutes les largeurs : chaque colonne au même x, chaque marque à sa place.
  const pruef = {
    zeilen: n,
    name_eine_zeile: m.every((z) => z.name_zeilen <= 1),
    zeilenhoehe_gleich: gleich(m.map((z) => z.zeile_h)),
    name_x_gleich: gleich(m.map((z) => z.name && z.name.l)),
    fn_x_gleich: gleich(m.map((z) => z.fn && z.fn.l)),
    bst_x_gleich: gleich(m.map((z) => z.bst && z.bst.l)),
    marken_rechts_gleich: gleich(m.map((z) => z.marken_r)),
    marken_folge: m.every((z) => z.marken_folge_ok), marken_ohne_loch: m.every((z) => z.luecke <= 8),
    zeilen_max: m.every((z) => z.sichtzeilen <= (z.karte_inhalt >= 700 ? 1 : z.karte_inhalt >= 380 ? 2 : 3)),
    nichts_unter_knopf: m.every((z) => !z.unter_knopf),
    nichts_ueberlaeuft: m.every((z) => [z.name, z.fn, z.bst].every((x) => !x || x.r <= z.zeile_w + 1)),
  };
  const ok = n > 0 && Object.entries(pruef).every(([k, v]) => k === "zeilen" || v === true);
  if (!ok) rot++;
  ergebnis.push({ breite, thema, ok, pruef, zeilen: m });
  const sec = page.locator(".cock-cols .sec").filter({ hasText: "HEUTE IM EINSATZ" }).first();
  await sec.screenshot({ path: path.join(DIR, `heute_${breite}_${thema}.png`) });
  console.log(`${ok ? "OK " : "ROT"} ${breite}px ${thema}: ${JSON.stringify(pruef)}`);
  await page.close();
}
await browser.close();
fs.writeFileSync(path.join(DIR, "messung.json"), JSON.stringify(ergebnis, null, 1));
process.exit(rot ? 1 : 0);
