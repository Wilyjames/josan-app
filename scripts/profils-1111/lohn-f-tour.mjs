// PROFIL LOHN / BÜRO — axe F : tour CSS de chaque écran du profil, dans une taille (TOUR_GROESSE = 390 | 820 | 1440).
// TZ=UTC TOUR_GROESSE=390 node scripts/profils-1111/lohn-f-sonde.mjs scripts/profils-1111/lohn-f-tour.mjs --rolle lohn --groesse 390
import fs from "node:fs";
import { PRUEFER, geheZu } from "./lohn-f-pruefer.mjs";
export const ANSICHTEN = ["lage", "assistent", "monat", "plan", "quartal", "bilanz", "postfach", "datencenter", "fuel", "showroom", "unbest", "durchfuehrung", "antr", "abwesenheiten", "todos", "urlaubverw", "lohnauto", "lohn", "lohnmonat", "loehne", "abweichungen", "dokumentation", "konto"];
export const LOHN_SEGMENTE = ["Lohn-Monat", "Mitarbeiter-Verlauf", "Nachweis", "Büro", "Abzüge", "Klärung", "Konditionen", "AZK-Einstellungen"];
export default async (w) => {
  const groesse = Number(process.env.TOUR_GROESSE || (w.page ? w.page.viewportSize().width : 1440));
  const page = w.page || (await w.sitzung("lohn", groesse)).page;
  const mobil = groesse < 1000;
  const aus = { groesse, ansichten: {} };
  const messen = async (name) => { const m = await page.evaluate(PRUEFER, { mobil }); m.pfad = new URL(page.url()).pathname; m.kopf = await page.evaluate(() => { const h = document.querySelector("main h1, main h2, .page-title, h1, h2"); return h ? h.innerText.replace(/\s+/g, " ").slice(0, 50) : ""; }); aus.ansichten[name] = m; };
  for (const v of ANSICHTEN) {
    const da = await geheZu(page, v, 3000);
    if (!da) { aus.ansichten[v] = { fehlt: true }; continue; }
    if (v === "lohnauto") {
      for (const s of LOHN_SEGMENTE) {
        const ok = await page.evaluate((t) => { const b = [...document.querySelectorAll(".lohn-bar .seg2 button")].find((x) => x.innerText.trim() === t); if (!b) return false; b.click(); return true; }, s);
        await page.waitForTimeout(2500);
        if (ok) await messen("lohnauto/" + s); else aus.ansichten["lohnauto/" + s] = { fehlt: true };
      }
    } else await messen(v);
  }
  if (process.env.TOUR_AUS) fs.writeFileSync(process.env.TOUR_AUS, JSON.stringify(aus, null, 1));
  return { groesse, n: Object.keys(aus.ansichten).length, aus };
};
