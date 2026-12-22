// K1 (compte 4) : essai dans la ville montée, monde inventé. A besoin de bank.mjs et woche.mjs de la branche c2/plan-abnahme-1222 (même dossier).
import { bankStarten } from "./bank.mjs";
const bank = await bankStarten({ karte: process.env.KARTE, an: ["planspiel:ville_module_planung_1222"] });
const eine = async (drole, liste) => { const s = await bank.sitzung({ drole }); if (s.griff) { console.log(drole, s.griff); return; }
  await s.page.waitForTimeout(6000); const p = await s.page.evaluate(() => [...new Set([...document.querySelectorAll(".ps1215 [data-o]")].filter((e) => /wartet|warten|alles frei/.test(e.textContent)).map((e) => e.textContent.replace(/\s+/g, " ").slice(0, 60)))]); console.log(drole, "Schilder", p.join(" / "));
  for (const o of ["prof.einsatzleiter", "prof.mitarbeiter"]) { const r = await s.klick(o); await s.page.waitForSelector("[data-modul]", { timeout: 8000 }).catch(() => {}); await s.page.waitForTimeout(4000);
    console.log(drole, o, r, await s.page.evaluate(() => [...document.querySelectorAll("[data-modul]")].map((e) => e.dataset.modul + ":" + e.dataset.stand + ":" + e.dataset.wartet).join(" ")));
    if (o === "prof.mitarbeiter") break; await s.page.keyboard.press("Escape"); await s.page.waitForTimeout(200); const z = await s.page.$(".pl-innen button:has-text('Stadt')"); if (z) await z.click().catch(() => {}); await s.page.waitForTimeout(300); }
  if (liste) { const id = await s.page.evaluate(() => document.querySelector('[data-modul][data-stand="gelesen"]')?.dataset.modul); if (id) { await s.page.locator(`[data-modul="${id}"] svg.pu-breit [aria-label$="öffnen"]`).click(); await s.page.waitForTimeout(2500); console.log(drole, "Modul öffnen", id, "→", new URL(s.page.url()).pathname, (await s.page.evaluate(() => document.querySelector("h1,h2")?.textContent || "")).slice(0, 60)); } }
  await s.zu(); };
await Promise.all([eine("chefin", 1), eine("verwaltung", 1), eine("projektmanager", 1)].map((p) => p.catch((e) => console.log("FEHLER", String(e.message).slice(0, 200)))));
await bank.zu();
