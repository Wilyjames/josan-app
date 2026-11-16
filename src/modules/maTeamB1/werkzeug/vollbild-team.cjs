#!/usr/bin/env node
// MA-13 · 09.11.2026 — LA SONDE RÉELLE DU PLEIN ÉCRAN DE TEAM MA (le banc vitest n'a pas de DOM).
// Dans l'app locale, au bureau : ouvrir Team, cliquer « ⤢ Vollbild », vérifier que la barre latérale et
// l'en-tête de page s'effacent, que la liste et le fil prennent toute la fenêtre, que « Anträge & Belege »
// et la sortie restent visibles — puis qu'Échap sort, et que la coque revient telle quelle.
// Et au téléphone (412) : aucun bouton, aucun attribut, la coque intacte.
// Usage : node vollbild-team.cjs [port=5291] [mid=dorian-hellmann]
const { chromium } = require("playwright");
const [, , port = "5291", mid = "dorian-hellmann"] = process.argv;
const fehler = [];
const pruefe = (satz, wahr) => { console.log((wahr ? "ok   " : "ROUGE") + " · " + satz); if (!wahr) fehler.push(satz); };
const sicht = (p, s) => p.evaluate((q) => { const e = document.querySelector(q); if (!e) return "fehlt"; const c = getComputedStyle(e); return c.display === "none" || c.visibility === "hidden" ? "weg" : "da"; }, s);

(async () => {
  const b = await chromium.launch();
  for (const w of [1440, 412]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.goto(`http://127.0.0.1:${port}/?dev=ma&mid=${mid}`, { waitUntil: "load" });
    await p.waitForTimeout(16000);
    await p.locator('button:has-text("Team")').first().click();
    await p.waitForTimeout(3000);
    const knopf = p.locator('[data-anker="ma-team-b1.vollbild.an"]').first();
    if (w === 412) {
      pruefe("412 · aucun geste de plein écran", (await knopf.count()) === 0 || (await sicht(p, '[data-anker="ma-team-b1.vollbild.an"]')) === "weg");
      pruefe("412 · aucun attribut posé", !(await p.evaluate(() => document.documentElement.hasAttribute("data-ma-team-voll"))));
      pruefe("412 · la barre du bas reste", (await sicht(p, ".mx-tabbar, .tabbar")) !== "weg");
      await p.close(); continue;
    }
    pruefe("1440 · le geste existe dans la liste", (await knopf.count()) > 0);
    const avant = await p.evaluate(() => { const e = document.querySelector(".mx-tl"); return e ? Math.round(e.getBoundingClientRect().left) : -1; });
    await knopf.click(); await p.waitForTimeout(900);
    pruefe("1440 · l'attribut est posé", await p.evaluate(() => document.documentElement.hasAttribute("data-ma-team-voll")));
    pruefe("1440 · la barre latérale s'efface", (await sicht(p, ".maapp > .mx-side")) === "weg");
    pruefe("1440 · l'en-tête de page s'efface", (await sicht(p, ".maapp > .mx-top")) === "weg");
    // MA-13 · 09.11 : en plein écran les deux panneaux FLOTTENT (coins arrondis, ombre portée) dans une
    // gouttière de --mx-team-rand, 8 à 24 px selon la largeur. La sonde ne jure donc plus sur « 0 », mais
    // sur cette gouttière LUE sur la page : le retour des 232 px de coque la fait rougir tout autant.
    const rand = await p.evaluate(() => Math.round(parseFloat(getComputedStyle(document.querySelector(".maapp")).paddingLeft)));
    pruefe("1440 · la gouttière est celle du plein écran (" + rand + " px), pas la coque", rand > 0 && rand <= 24);
    pruefe("1440 · la liste part du bord gauche", await p.evaluate((r) => Math.abs(document.querySelector(".mx-tl").getBoundingClientRect().left - r) < 2, rand));
    pruefe("1440 · la liste gagnait " + avant + " px de coque", avant > rand);
    pruefe("1440 · le fil occupe le reste jusqu'au bord droit", await p.evaluate((r) => Math.abs(document.querySelector(".mx-tc").getBoundingClientRect().right - (window.innerWidth - r)) < 2, rand));
    pruefe("1440 · la hauteur entière est prise", await p.evaluate((r) => Math.abs(document.querySelector(".mx-team-dk").getBoundingClientRect().height - (window.innerHeight - 2 * r)) < 2, rand));
    pruefe("1440 · « Anträge & Belege » reste visible", (await sicht(p, '[data-anker="ma-team-b1.antraege-voll"]')) === "da");
    pruefe("1440 · la sortie reste visible", (await sicht(p, '[data-anker="ma-team-b1.vollbild.zurueck"]')) === "da");
    // la tête de colonne ne part pas avec le défilement
    await p.evaluate(() => { const e = document.querySelector(".mx-tl"); if (e) e.scrollTop = 400; }); await p.waitForTimeout(400);
    pruefe("1440 · la sortie reste en place quand la liste défile", await p.evaluate(() => { const e = document.querySelector('[data-anker="ma-team-b1.vollbild.zurueck"]'); return !!e && e.getBoundingClientRect().top >= -1 && e.getBoundingClientRect().top < 120; }));
    await p.keyboard.press("Escape"); await p.waitForTimeout(700);
    pruefe("1440 · Échap sort du plein écran", !(await p.evaluate(() => document.documentElement.hasAttribute("data-ma-team-voll"))));
    pruefe("1440 · la coque revient (barre latérale)", (await sicht(p, ".maapp > .mx-side")) === "da");
    pruefe("1440 · la liste retrouve sa place", await p.evaluate((a) => Math.abs(document.querySelector(".mx-tl").getBoundingClientRect().left - a) < 2, avant));
    await p.close();
  }
  await b.close();
  console.log(fehler.length ? "ROUGE : " + fehler.length : "VERT");
  process.exit(fehler.length ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(2); });
