// S3-PROFILE · 23.12.2026 — « Dein Tag » dans l'app montée (base inventée, clés de la prod) : la carte de chaque profil, à une heure donnée.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [STUNDE=17] [DUNKEL=1] [CPU=4] [AUS=1] node scripts/smart-profil-1223/mass.mjs <sortie> <largeur> <profil,…>
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus, breite = "360", profile = "chefin"] = process.argv.slice(2), B = +breite, E = process.env;
fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte: E.KARTE, an: E.AUS ? [] : ["josan:zwilling_eins_1223"] });
const uhr = E.STUNDE ? new Date(new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) + `T${E.STUNDE.padStart(2, "0")}:10:00+01:00`) : null;
const name = (d) => `${d}-${B}${E.STUNDE ? "-" + E.STUNDE : ""}${E.DUNKEL ? "-dunkel" : ""}${E.CPU ? "-cpu" + E.CPU : ""}${E.AUS ? "-aus" : ""}`;
for (const drole of profile.split(",")) {
  const z = { drole };
  try {
    const s = await bank.sitzung({ drole, breite: B, hoehe: B === 360 ? 780 : 900, planspiel: false, uhr, dunkel: !!E.DUNKEL });
    const sel = drole === "mitarbeiter" ? '[data-anker^="profil.ma"]' : '[data-anker="profil.tag"]';
    if (drole === "mitarbeiter") await s.geh(E.ORT || "/ma/start");
    if (drole !== "mitarbeiter") {
      await s.geh("/konto");
      if (E.CPU) await (await s.ctx.newCDPSession(s.page)).send("Emulation.setCPUThrottlingRate", { rate: +E.CPU });
      await s.page.evaluate(() => { window.__lang = []; new PerformanceObserver((l) => window.__lang.push(...l.getEntries().map((e) => Math.round(e.duration)))).observe({ entryTypes: ["longtask"] }); });
      const vor = s.rufe.length, t = Date.now();
      await s.page.evaluate(() => { history.pushState({ josanOrt: "/lage" }, "", "/lage"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/lage" } })); });
      await s.page.waitForSelector(sel, { timeout: 20000 }).catch(() => {});
      z.karte_ms = Date.now() - t; await s.ruhig(15000, 900); z.rufe = s.rufe.slice(vor).map(([, p]) => p.replace("/rest/v1/", "").replace("rpc/", ""));
    }
    await s.page.waitForTimeout(500); await s.ruhig(15000, 900);
    Object.assign(z, await s.page.evaluate((q) => { const l = [...document.querySelectorAll(q)], e = l[0]; return { lang: (window.__lang || []).sort((a, b) => b - a).slice(0, 5), ort: location.pathname, karten: l.length,
      text: l.map((x) => x.innerText.replace(/\s*\n\s*/g, " | ")).join(" || ").slice(0, 1500), oben: e ? Math.round(e.getBoundingClientRect().top + scrollY) : null, hoch: e ? Math.round(e.getBoundingClientRect().height) : null,
      quer: document.documentElement.scrollWidth - innerWidth, morgenAbend: !!document.querySelector('[data-anker="lage.morgen"]') }; }, sel));
    if (E.DUNKEL) await s.page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));   // le thème de l'app, pas celui du système
    if (z.karten) { await s.page.locator(sel).first().scrollIntoViewIfNeeded(); await s.page.locator(sel).first().screenshot({ path: path.join(aus, name(drole) + ".jpg"), type: "jpeg", quality: 75 }); }
    z.konsole = s.konsole.slice(0, 4); z.http4 = s.http4.slice(0, 4);
    await s.zu();
  } catch (e) { z.fehler = String(e).slice(0, 300); }
  fs.writeFileSync(path.join(aus, name(drole) + ".json"), JSON.stringify(z, null, 1)); console.log(JSON.stringify(z));
}
await bank.zu();
