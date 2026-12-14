// ============================================================
//  HOTFIX 14.12 · HF-NAV — captures de la barre verticale, clé nav:ordnung_premium_1214 AN et AUS.
//  Banc local : scripts/zero-pr-1111/gf-l-lib.mjs (build local, PGlite, DONNÉES INVENTÉES).
//  Profils : verwaltung (Büro), chefin, master, teamleiter (mitarbeiter : captures-ma.mjs) · 1440 (barre) et 390 (tiroir) · clair et sombre.
//  Sortie : docs/releves/nav-ordnung-1214/<clé>-<profil>-<largeur>-<thème>.png + liste.json (lignes lues dans la barre).
//  Usage : node scripts/hf-nav-1214/captures.mjs [--dist DIR] [--neu-bauen]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { banc, warten } from "../zero-pr-1111/gf-l-lib.mjs";

const AUS_DIR = path.join(process.cwd(), "docs", "releves", "nav-ordnung-1214");
fs.mkdirSync(AUS_DIR, { recursive: true });
// L'état des clés de la prod pour le Zwilling (capture de la propriétaire), plus la clé du hotfix.
const PROD = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "ui:ressort_zwilling_1205": "an", "zwilling:regler_1213": "an", "ui:zwilling_menue_oben_1206": "an" };
const PROFILE = ["verwaltung", "chefin", "master", "teamleiter"];   // mitarbeiter : captures-ma.mjs (app Mitarbeiter, sans barre Dispo)
const B = await banc();
const liste = [];
async function karte(an) {
  const v = { ...PROD, ...(an ? { "nav:ordnung_premium_1214": "an" } : {}) };
  await B.db.query(`update public.app_config set value = (value - 'nav:ordnung_premium_1214') || $1::jsonb where key = 'read_from'`, [JSON.stringify(v)]);
}
try {
  for (const an of [false, true]) {
    await karte(an);
    for (const p of PROFILE) {
      for (const breite of [1440, 390]) {
        const mobil = breite === 390;
        let s;
        try { s = await B.sitzung(p, { viewport: { width: breite, height: mobil ? 1600 : 1500 }, mobil }); }
        catch (e) { liste.push({ an, p, breite, fehler: String(e).slice(0, 200) }); continue; }
        const { page, ruhe, ctx } = s;
        for (const thema of ["hell", "dunkel"]) {
          await page.evaluate((t) => { document.documentElement.dataset.theme = t === "dunkel" ? "dark" : "light"; }, thema);
          if (mobil) {
            const offen = await page.evaluate(() => !!document.querySelector(".side.open, .side.offen, body.menu-open"));
            if (!offen) await page.evaluate(() => { const b = document.querySelector('[data-anker="menue-oeffnen"]'); if (b) b.click(); });
          }
          await ruhe(8000); await warten(400);
          const zeilen = await page.evaluate(() => [...document.querySelectorAll("nav.side-nav .side-grp-items > button")]
            .filter((b) => b.offsetParent !== null && getComputedStyle(b).display !== "none")
            .map((b) => {
              const t = b.querySelector(".side-zentrale") || [...b.querySelectorAll("span")].find((x) => getComputedStyle(x).display !== "none");
              const r = b.getBoundingClientRect(); const tt = t ? t.getBoundingClientRect() : r;
              return { view: b.dataset.view, text: (t ? t.textContent : b.textContent).trim(), badge: (b.querySelector(".badge") || {}).textContent || "",
                abgeschnitten: !!t && (t.scrollWidth > t.clientWidth + 1), aussen: tt.right > window.innerWidth + 0.5 };
            }));
          const datei = `${an ? "an" : "aus"}-${p}-${breite}-${thema}.png`;
          await page.screenshot({ path: path.join(AUS_DIR, datei), fullPage: false });
          liste.push({ an, p, breite, thema, datei, zeilen });
          console.error(datei, "·", zeilen.map((z) => z.text + (z.badge ? `(${z.badge})` : "")).join(" · "));
        }
        // la page de la Zwilling-Steuerung (chefin, master) et la loupe, une fois par clé, à 1440 clair
        if (!mobil && (p === "chefin" || p === "master")) {
          await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
          if (await s.oeffnen("zwilling_regler")) { await ruhe(8000); await warten(300); await page.screenshot({ path: path.join(AUS_DIR, `${an ? "an" : "aus"}-${p}-1440-regler-seite.png`) }); }
          if (await s.oeffnen("lage")) { await ruhe(8000); await warten(300); await page.screenshot({ path: path.join(AUS_DIR, `${an ? "an" : "aus"}-${p}-1440-cockpit-lage.png`) }); }
        }
        await ctx.close();
      }
    }
  }
} finally {
  fs.writeFileSync(path.join(AUS_DIR, "liste.json"), JSON.stringify(liste, null, 1));
  await B.zu();
}
