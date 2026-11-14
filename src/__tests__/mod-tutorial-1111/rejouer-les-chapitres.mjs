// ============================================================
//  mod-tutorial-1111 · L'OUTIL DE MESURE : REJOUER CHAQUE CHAPITRE À L'ÉCRAN.
//
//  Ce n'est PAS un banc vitest (il lui faut un navigateur et le serveur de
//  dev) : c'est l'outil qui a produit HORS-PERIMETRE-1111.md. Le banc
//  « tutorial-moteur-monde-chapitres » vérifie qu'une ancre existe dans la
//  SOURCE ; il ne voit pas qu'elle n'est plus sur l'ÉCRAN du chapitre (écran
//  refait, bloc replié, autre onglet, donnée absente du monde d'exercice).
//  Cet outil ouvre le monde d'exercice comme l'app le fait (ordre de mission
//  dans le sessionStorage, harnais local `?dev=dispo`), laisse l'hôte ouvrir
//  la vue, puis avance étape par étape avec « Weiter » et note, pour chaque
//  étape, si le lecteur a trouvé l'élément (halo) ou s'il a dit « Dieses
//  Element ist gerade nicht auf dem Bildschirm ».
//
//    npx vite --port 5199 --strictPort            (dans un autre terminal)
//    node src/__tests__/mod-tutorial-1111/rejouer-les-chapitres.mjs [profils ou chapitres, séparés par des virgules]
//    MOBIL=1 node …                                (360 × 740)
//    OUT=fichier.json node …                       (le relevé complet)
//
//  Local seulement : aucune base, aucun réseau au-delà de localhost. Sortie 1
//  s'il reste une étape sans élément.
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { chromium } from "playwright";
import { alleKapitel } from "../../lib/tutorial/kapitel/index.js";

const BASE = process.env.JOSAN_URL || "http://localhost:5199/?dev=dispo";
const nur = process.argv.length > 2 ? process.argv.slice(2).join(",").split(",").filter(Boolean) : null;   // virgules OU espaces
const mobil = process.env.MOBIL === "1";
const kap = alleKapitel().filter((k) => !nur || nur.includes(k.profil) || nur.includes(k.id));
const browser = await chromium.launch();
const out = [];
let ix = 0;

async function arbeiter() {
  while (ix < kap.length) {
    const k = kap[ix++];
    const ctx = await browser.newContext({ viewport: mobil ? { width: 360, height: 740 } : { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
    const page = await ctx.newPage();
    const fehler = [];
    page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 200)));
    await page.addInitScript((a) => {
      try { window.sessionStorage.setItem("josan_demo", "1"); window.sessionStorage.setItem("josan_tutorial", JSON.stringify(a)); } catch { /* rien */ }
    }, { profil: k.profil, kapitel: k.id, von: "demo" });
    const rec = { id: k.id, profil: k.profil, sicht: k.sicht, schritte: [], fehler };
    try {
      await page.goto(BASE, { waitUntil: "domcontentloaded" });
      await page.waitForSelector('[data-anker="tutorial.karte"],[data-anker="tutorial.start"],[data-anker="tutorial.fehler"]', { timeout: 30000 });
      if (!(await page.$('[data-anker="tutorial.karte"]'))) { rec.start = "KEIN_SPIELER"; out.push(rec); await ctx.close(); continue; }
      for (let i = 0; i < k.schritte.length; i++) {
        const s = k.schritte[i];
        let zustand = "ohne_anker";
        if (s.anker) {
          zustand = (await Promise.race([
            page.waitForSelector('[data-anker="tutorial.halo"]', { timeout: 8000 }).then(() => "da").catch(() => null),
            page.waitForSelector('[data-anker="tutorial.fehlt"]', { timeout: 8000 }).then(() => "FEHLT").catch(() => null),
          ])) || "WEDER_NOCH";
        }
        let imDom = null;
        if (zustand !== "da" && zustand !== "ohne_anker") imDom = await page.evaluate((a) => document.querySelectorAll('[data-anker="' + a + '"]').length, s.anker);
        rec.schritte.push({ i: i + 1, id: s.id, anker: s.anker, geste: s.geste || "lesen", zustand, imDom });
        await page.click('[data-anker="tutorial.weiter"]');
        const soll = i + 2 <= k.schritte.length ? (i + 2) + " / " + k.schritte.length : null;
        await page.waitForFunction((soll) => {
          if (document.querySelector('[data-anker="tutorial.ende"]')) return true;
          const el = document.querySelector('[data-anker="tutorial.stand"]');
          return !!soll && el && el.textContent.trim() === soll;
        }, soll, { timeout: 15000 }).catch(() => { rec.schritte[rec.schritte.length - 1].zustand += "+HAENGT"; });
      }
      rec.ende = !!(await page.$('[data-anker="tutorial.ende"]'));
    } catch (e) { rec.ausnahme = String(e.message).slice(0, 300); }
    out.push(rec);
    await ctx.close();
  }
}
await Promise.all(Array.from({ length: 3 }, arbeiter));
await browser.close();
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(out, null, 1));
let schlecht = 0;
for (const r of out.sort((a, b) => a.id.localeCompare(b.id))) {
  const b = r.schritte.filter((s) => !/^(da|ohne_anker)$/.test(s.zustand));
  if (!b.length && r.ende && !r.fehler.length && !r.ausnahme && !r.start) continue;
  schlecht += 1;
  console.log(r.id, "[" + r.profil + "/" + r.sicht + "]", r.start || "", r.ende ? "" : "KEIN_ENDE", r.ausnahme || "", r.fehler.join(" | "));
  for (const s of b) console.log("   ", s.i, s.id, s.anker, s.geste, s.zustand, s.imDom ? "(im DOM, unsichtbar)" : "");
}
console.log("Kapitel:", out.length, "mit Befund:", schlecht);
process.exit(schlecht ? 1 : 0);
