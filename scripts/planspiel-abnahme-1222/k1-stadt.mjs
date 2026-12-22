// K1 (compte 4) : essai dans la ville montée, monde inventé. A besoin de bank.mjs et woche.mjs de la branche c2/plan-abnahme-1222 (même dossier).
// WER=profil:largeur,… ; argv : dossier, lieux. Un vrai clic par lieu, un cas ouvert, un groupe ouvert, une photo de la rue entière.
import { bankStarten } from "./bank.mjs";
const [, , ziel, orte] = process.argv;
const an = (process.env.AN ?? "planspiel:ville_module_planung_1222").split(",").filter(Boolean);
const bank = await bankStarten({ karte: process.env.KARTE, an });
const zurueck = async (s) => { await s.page.keyboard.press("Escape"); await s.page.waitForTimeout(80); const z = await s.page.$(".pli button:has-text('Stadt'), .pl-innen button:has-text('Stadt')"); if (z) { await z.click({ timeout: 2000 }).catch(() => {}); await s.page.waitForTimeout(250); } };
const eine = async (drole, breite) => {
  const s = await bank.sitzung({ drole, breite }); const vp = s.page.viewportSize();
  const lauf = { wer: `${drole}:${breite}`, griff: s.griff, orte: {} };
  await s.page.waitForFunction(() => /wartet|warten|alles frei/.test(document.querySelector(".ps1215")?.textContent || ""), { timeout: 25000 }).catch(() => { lauf.karte = "kein Schild"; });
  await s.bild(`${ziel}/${drole}-${breite}-stadt.jpg`);
  for (const o of orte.split(",")) {
    try {
      const r = await s.klick(o); if (r !== true) { lauf.orte[o] = "KLICK " + r; continue; }
      await s.page.waitForSelector('[data-pied="ville-module"]', { timeout: 8000 });
      await s.page.waitForFunction(() => ![...document.querySelectorAll("[data-modul]")].some((e) => e.dataset.stand === "laedt"), null, { timeout: 8000 }).catch(() => {});
      const z = { module: await s.page.evaluate(() => [...document.querySelectorAll("[data-modul]")].map((e) => [e.dataset.modul, e.dataset.stand, e.dataset.wartet, e.querySelector(".vm-satz")?.textContent].join("|"))) };
      await s.page.setViewportSize({ width: vp.width, height: 6000 }); await s.page.waitForTimeout(300);
      const svg = breite <= 414 ? "svg.pu-schmal" : "svg.pu-breit";
      const g = s.page.locator(`[data-pied="ville-module"] ${svg} [aria-label$="weitere zeigen"]`).first(); if (await g.count()) { await g.click({ timeout: 3000 }); z.gruppe = "offen"; }
      const h = s.page.locator(`[data-pied="ville-module"] ${svg} [role=button]:not([aria-label$="öffnen"]):not([aria-label$="zeigen"])`).first();
      if (await h.count()) { await h.click({ timeout: 3000 }); z.fall = await s.page.locator(".vm-fall").first().innerText({ timeout: 2000 }).catch(() => "keine Fiche"); }
      z.breit = await s.page.evaluate(() => { const p = document.querySelector('[data-pied="ville-module"]'); const W = p.getBoundingClientRect(); return [p.scrollWidth - p.clientWidth, ...[...p.querySelectorAll("text,p,h3")].filter((t) => { const r = t.getBoundingClientRect(); return r.width && (r.right > W.right + 1 || r.left < W.left - 1); }).map((t) => t.textContent.slice(0, 40))]; });
      if (breite <= 414) await (await s.page.$('[data-pied="ville-module"]')).screenshot({ path: `${ziel}/${drole}-${breite}-${o}.jpg`, type: "jpeg", quality: 75 });
      await s.page.setViewportSize(vp);
      if (breite > 414) for (const [i, e] of (await s.page.$$("[data-modul]")).entries()) { await e.evaluate((x) => x.scrollIntoView({ block: "center", behavior: "instant" })); await s.page.waitForTimeout(80); await e.screenshot({ path: `${process.env.TEILE}/${drole}-${breite}-${o}-${String(i).padStart(2, "0")}.png` }); } lauf.orte[o] = z;
    } catch (e) { lauf.orte[o] = "FEHLER " + String(e.message).slice(0, 200); await s.page.setViewportSize(vp); await s.bild(`${ziel}/${drole}-${breite}-${o}-fehler.jpg`); }
    await zurueck(s);
  }
  lauf.konsole = [...new Set(s.konsole)].filter((x) => /pageerror|villeModul|module/i.test(x)).slice(0, 6);
  lauf.schreiben = Object.entries(s.schreiben.reduce((a, x) => { const k = x.methode + " " + x.pfad; a[k] = (a[k] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 14).map((x) => x.join(" x"));
  console.log(JSON.stringify(lauf, null, 1)); await s.zu();
};
await Promise.all((process.env.WER || "chefin:1440").split(",").map((w) => { const [d, b] = w.split(":"); return eine(d, +b); }));
await bank.zu();
