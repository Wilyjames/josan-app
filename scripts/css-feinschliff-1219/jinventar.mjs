#!/usr/bin/env node
// K-CSS HOTFIX J (19.12) — inventaire, dans l'app LOCALE (vite dev 127.0.0.1:5199, harnais ?dev=, données démo, tout autre hôte coupé) :
// pour chaque écran du menu (hors paie/projets, jamais ouverts), au téléphone (390 et 620), en tel-premium ET sans :
// le J et la .mobbar coexistent-ils ? elementFromPoint au centre du J = le J ? Aucun texte d'écran n'est écrit : ids de vue seulement.
//   node scripts/css-feinschliff-1219/jinventar.mjs --profil admin|dispo|ma [--fein] [--breiten 390,620]
// ⚠ AVERTISSEMENT (COORD3 20:51Z / 20:56Z, réserve R1 de K-REVUE-2) : ce script pilotait l'app COMPLÈTE sur un serveur vite de dev.
// vite LIT et sert alors les modules de paie que App.jsx importe. paieBouchonVite existe (scripts/paie-garde.vite.mjs, essai), pour vitest seulement. Règle n°52 : aucun serveur de l'app sans bouchon monté + wache + contre-épreuve. Cet outil reste hors service.
// Il est donc HORS SERVICE : il refuse de démarrer. Aucun serveur de l'app (dev, preview, dist servi) n'est permis.
// L'inventaire « J × barre du bas » se fait par la PORTÉE et par le harnais setContent du banc
// src/modules/v2/ansicht/__tests__/feinschliff-portee-1219-chromium.test.js (DOM synthétique, sans serveur, sous la wache).
console.error("jinventar.mjs : HORS SERVICE (serveur de l'app interdit). Voir le banc feinschliff-portee-1219-chromium.test.js.");
process.exit(2);
// (import de playwright retiré : le script ne doit rien charger)
// (import de karte.mjs retiré)
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const FEIN = process.argv.includes("--fein");
const PROFIL = arg("profil", "admin");
const BREITEN = arg("breiten", "390,620").split(",").map(Number);
const BASIS = "http://127.0.0.1:5199/";
const PAIE = /lohn|gehalt|abrechn|abwesen|urlaub|krank|zeitkonto|stunden|minijob|vorschuss|kosten|abschluss|projekt|nachtr|geld/i;
const PROFILE = { admin: ["?dev=dispo", "Administrator"], dispo: ["?dev=dispo", "Einsatzleitung"], ma: ["?dev=ma&mid=enno-sandmark", null] };
const b = await chromium.launch();
async function oeffnen(ctx) {
  const p = await ctx.newPage(); const [q, wahl] = PROFILE[PROFIL];
  await p.goto(BASIS + q, { waitUntil: "networkidle", timeout: 120000 });
  await p.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(k); }, karte({ fein: FEIN }));
  if (wahl) await p.getByText(wahl, { exact: true }).first().click();
  await p.waitForTimeout(3500); return p;
}
const MESS = () => {
  const j = document.querySelector(".jd-knopf"); const mb = [...document.querySelectorAll(".mobbar,.mx-tabbar,.tabbar")].find((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && getComputedStyle(e).position === "fixed"; });
  if (!j) return { j: false, leiste: !!mb };
  const q = j.getBoundingClientRect(); if (!(q.width > 0)) return { j: false, leiste: !!mb };
  const t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
  return { j: true, leiste: !!mb, oben: !!(t && t.closest(".jd-knopf")), deckel: t && !t.closest(".jd-knopf") ? (t.closest(".mobbar") ? "mobbar" : "autre") : "", z: getComputedStyle(j).zIndex, imBalken: mb ? q.bottom > mb.getBoundingClientRect().top : false };
};
const zeilen = [];
for (const breite of BREITEN) {
  const ctx = await b.newContext({ viewport: { width: breite, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.route(/.*/, (r) => (r.request().url().startsWith(BASIS) ? r.continue() : r.abort()));
  let p = await oeffnen(ctx);
  const views = PROFIL === "ma" ? ["-"] : await p.evaluate(() => [...new Set([...document.querySelectorAll("[data-view]")].map((e) => e.getAttribute("data-view")))]);
  await p.close();
  for (const v of views) {
    if (PAIE.test(v)) { zeilen.push(`${PROFIL}·${v}·${breite} : paie/projets, jamais ouvert`); continue; }
    p = await oeffnen(ctx);
    if (v !== "-") { const ok = await p.evaluate((v) => { const e = document.querySelector(`[data-view="${v}"]`); if (!e) return false; e.click(); return true; }, v); if (!ok) { zeilen.push(`${PROFIL}·${v}·${breite} : pas d'entrée`); await p.close(); continue; } await p.waitForTimeout(2500); }
    const erg = [];
    for (const prem of [false, true]) {
      await p.evaluate((prem) => { if (prem) document.documentElement.setAttribute("data-tel-premium", ""); else document.documentElement.removeAttribute("data-tel-premium"); }, prem); await p.waitForTimeout(300);
      const m = await p.evaluate(MESS); erg.push(`${prem ? "premium" : "standard"}:${m.j ? (m.oben ? "J-visible" : "J-COUVERT(" + m.deckel + ")") : "sans-J"}${m.leiste ? "+barre" : ""}${m.imBalken ? "+dans-barre" : ""}·z${m.z || "-"}`);
    }
    zeilen.push(`${PROFIL}·${v}·${breite} ${erg.join(" ")}`); await p.close();
  }
  await ctx.close();
}
await b.close();
for (const z of zeilen) console.log(z);
console.log(zeilen.some((z) => /COUVERT/.test(z)) ? "RÉSULTAT : J couvert sur au moins un écran" : "RÉSULTAT : 0 écran où le J est couvert");
