// Z0 · 24.12.2026 — « Heute » de Josan dans l'app montée (base inventée) : la même phrase que la Lage, les gestes, et la carte que chaque geste pose.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [DIST=…] [STUNDE=17] node scripts/smart-profil-1223/josan-heute.mjs <sortie> <largeur> <profil,…>
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus, breite = "390", profile = "chefin"] = process.argv.slice(2), B = +breite, E = process.env;
fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte: E.KARTE, dist: E.DIST, an: ["josan:zwilling_eins_1223"] });
const uhr = E.STUNDE ? new Date(new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) + `T${E.STUNDE.padStart(2, "0")}:10:00+01:00`) : null;
const eins = (s) => (s || "").replace(/\s*\n\s*/g, " | ");
for (const drole of profile.split(",")) {
  const z = { drole };
  try {
    const s = await bank.sitzung({ drole, breite: B, hoehe: B < 600 ? 780 : 900, planspiel: false, uhr }), p = s.page;
    const spa = (ort) => p.evaluate((o) => { history.pushState({ josanOrt: o }, "", o); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: o } })); }, ort);
    await s.geh("/lage"); await s.ruhig(20000, 1200); await p.waitForTimeout(4000);
    z.lage = eins(await p.locator('[data-anker="lage.beidir"]').innerText({ timeout: 15000 }));
    // dans la Lage : la feuille d'une chose porte « Josan: … » ; un toucher et la carte attend chez Josan
    await p.locator('[data-anker="lage.beidir"]').click(); await p.waitForTimeout(500); const reihen = p.locator('[data-anker="lage.liegt"] .zn-zeile-text');
    for (let i = 0; i < Math.min(5, await reihen.count()); i += 1) {
      await reihen.nth(i).click(); const k = p.locator(".zn-blatt .zn-knopf", { hasText: "Josan:" }).first();
      if (await k.count()) { z.blatt = eins(await p.locator(".zn-blatt").innerText()); await k.click(); await p.waitForTimeout(6500); z.ausLage = { ort: new URL(p.url()).pathname, feld: await p.evaluate(() => (document.querySelector(".ja textarea, .ja input") || {}).value || ""), karten: await p.locator('[data-anker="assistent.befehl"]').count(), karte: eins(await p.locator('[data-anker="assistent.befehl"]').last().innerText({ timeout: 1500 }).catch(() => "")).slice(0, 300) }; break; }
      await p.locator('[data-geste="zn-blatt-zu"]').click(); await p.waitForTimeout(200);
    }
    const heute = async () => { await spa("/assistent"); await p.locator('[data-anker="assistent.reiter-heute"]').click({ timeout: 15000 }); await p.waitForSelector('[data-anker="assistent.heute.liste"]', { timeout: 10000 }); await s.ruhig(10000, 900); await p.waitForTimeout(1500); };
    await heute(); z.josan = eins(await p.locator('[data-anker="assistent.heute.stand"]').innerText());
    Object.assign(z, await p.evaluate(() => { const l = document.querySelector('[data-anker="assistent.heute.liste"]'); return { zeilen: [...l.querySelectorAll(".zn-zeile")].map((x) => x.innerText.replace(/\s*\n\s*/g, " | ")), abend: document.querySelector('[data-anker="assistent.heute.abend"]').innerText.replace(/\s*\n\s*/g, " | "), tag: (l.querySelector('[data-anker="profil.tag"]') || { innerText: "" }).innerText.replace(/\s*\n\s*/g, " | ").slice(0, 900), josanTag: [...l.querySelectorAll('[data-anker="profil.tag.josan"]')].map((x) => x.getAttribute("aria-label")), quer: document.documentElement.scrollWidth - innerWidth }; }));
    await p.screenshot({ path: path.join(aus, `${drole}-${B}${E.STUNDE ? "-" + E.STUNDE : ""}.png`), fullPage: true });
    // chaque sorte de geste, une fois : la carte qu'il pose
    const g = await p.evaluate(() => { const n = [...document.querySelectorAll('[data-anker="assistent.heute.liste"] .zn-zeile .zn-knopf,[data-anker="profil.tag.josan"]')], da = new Set(), aus = []; n.forEach((b, i) => { const w = b.innerText.replace(/^Josan: /, "").trim(), j = b.matches(".pt-josan"); if (/^(Öffnen|Ansehen|Prüfen|Besetzen|Abhaken|Nachfassen|Entscheiden|Zur Lage)$/.test(w) || da.has(w)) return; da.add(w); const josan = j || !!b.closest(".zn-zeile"); if (josan) aus.push({ w, j }); }); return aus; });
    z.gesten = []; const alleWorte = await p.evaluate(() => [...document.querySelectorAll('[data-anker="assistent.heute.liste"] .zn-zeile .zn-knopf')].map((b) => b.innerText)); z.worte = alleWorte;
    for (const x of g.slice(0, +(E.GESTEN || 3))) {
      await p.locator(x.j ? '[data-anker="profil.tag.josan"]' : '[data-anker="assistent.heute.liste"] .zn-zeile .zn-knopf', { hasText: x.w }).first().click({ timeout: 8000 }); await p.waitForTimeout(3000);
      z.gesten.push({ wort: x.w, ort: new URL(p.url()).pathname, feld: await p.evaluate(() => (document.querySelector(".ja textarea, .ja input") || {}).value || ""), karte: eins(await p.locator('[data-anker="assistent.befehl"]').last().innerText({ timeout: 1500 }).catch(() => "")).slice(0, 500) });
      if (x === g[0]) await p.screenshot({ path: path.join(aus, `${drole}-${B}-karte.png`) });
      await heute();
    }
    z.konsole = s.konsole.slice(0, 4); z.schreiben = s.rufe.filter(([m, q]) => m !== "GET" && /anforderung|benachricht|senden|setzen/.test(q)).map((r) => r.join(" ")).slice(0, 8);
    await s.zu();
  } catch (e) { z.fehler = String(e).slice(0, 300); }
  fs.writeFileSync(path.join(aus, `${drole}-${B}${E.STUNDE ? "-" + E.STUNDE : ""}.json`), JSON.stringify(z, null, 1)); console.log(JSON.stringify(z));
}
await bank.zu(); process.exit(0);
