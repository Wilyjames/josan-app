#!/usr/bin/env node
// FIX-TEAM (refus de C, inventaire 19/20) · BANC DU COMPOSEUR sur la vraie app (?dev=ma&welt=palette, 390 px), clair ET sombre :
//  le FAB « Neue Nachricht » ouvre le fil Disposition. Exigé : champ ≥ 44 px ; bouton d'envoi ≥ 44 × 44 et ≥ 4,5:1 contre
//  le fond de la barre ; placeholder entier OU coupé en « … » ; barre collée en bas (≤ 8 px au-dessus de la barre d'onglets) ;
//  avatar « DI » sur un disque (fond non transparent).
// Usage : node komponist-team.cjs [port=5173]   → EXIT 0 si tout passe, EXIT 1 sinon.
const { chromium } = require("playwright");
(async () => {
  const port = process.argv[2] || 5173, fehler = [];
  const b = await chromium.launch();
  for (const thema of ["light", "dark"]) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Berlin", colorScheme: thema });
    await p.clock.setFixedTime(new Date("2026-11-09T05:30:00Z"));
    await p.goto(`http://localhost:${port}/ma/team?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
    await p.waitForSelector(".maapp");
    if (thema === "dark") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    await p.waitForTimeout(2500);
    await p.locator('[data-anker="ma-tab-chat"]').first().click();
    await p.waitForSelector(".maapp .macontent .mx-team"); await p.waitForTimeout(3000);
    await p.locator(".mx-team-fab").first().click();
    await p.waitForSelector('[data-anker="ma-team-b1.dispo"] .mx-comp'); await p.waitForTimeout(800);
    const m = await p.evaluate(() => {
      const cv = document.createElement("canvas").getContext("2d");
      const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
      const lum = ([r, g, bl]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bl); };
      const bgOf = (e) => { for (let n = e; n; n = n.parentElement) { const r = rgb(getComputedStyle(n).backgroundColor); if (r[3] > 0.98) return r; } return [255, 255, 255, 1]; };
      const kr = (a, c) => { const x = lum(a), y = lum(c); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      const comp = document.querySelector('[data-anker="ma-team-b1.dispo"] .mx-comp');
      const inp = comp.querySelector("input"), sb = comp.querySelector(".mx-sendb");
      const ri = inp.getBoundingClientRect(), rs = sb.getBoundingClientRect(), rc = comp.getBoundingClientRect();
      const cs = getComputedStyle(inp); cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const platz = inp.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const ph = getComputedStyle(inp, "::placeholder");
      const tab = document.querySelector(".mx-tabbar"), tabTop = tab && getComputedStyle(tab).display !== "none" ? tab.getBoundingClientRect().top : innerHeight;
      const av = document.querySelector('[data-anker="ma-team-b1.dispo"] .mx-cav');
      return { input: ri.height, send: [rs.width, rs.height], kontrast: kr(bgOf(sb.parentElement), rgb(getComputedStyle(sb).backgroundColor)),
        ikon: kr(rgb(getComputedStyle(sb).backgroundColor), rgb(getComputedStyle(sb).color)),
        ph: { breite: cv.measureText(inp.placeholder).width, platz, ellipsis: cs.textOverflow === "ellipsis" || ph.textOverflow === "ellipsis" },
        luecke: tabTop - rc.bottom, avatar: rgb(getComputedStyle(av).backgroundColor)[3] };
    });
    const t = (ok, s) => { if (!ok) fehler.push(`${thema} : ${s}`); };
    console.log(thema, JSON.stringify(m));
    t(m.input >= 44, `champ ${m.input} px < 44`);
    t(m.send[0] >= 44 && m.send[1] >= 44, `envoi ${m.send.join("×")} < 44`);
    t(m.kontrast >= 4.5, `envoi ${m.kontrast.toFixed(2)}:1 contre la barre < 4,5`);
    t(m.ikon >= 4.5, `icône d'envoi ${m.ikon.toFixed(2)}:1 < 4,5`);
    t(m.ph.breite <= m.platz || m.ph.ellipsis, `placeholder coupé sans « … » (${Math.round(m.ph.breite)} pour ${Math.round(m.platz)})`);
    t(m.luecke >= 0 && m.luecke <= 8, `barre de saisie à ${Math.round(m.luecke)} px de la barre d'onglets (≤ 8)`);
    t(m.avatar > 0.98, `avatar « DI » sans disque (alpha ${m.avatar})`);
    await p.close();
  }
  await b.close();
  if (fehler.length) { console.error(fehler.join("\n")); process.exitCode = 1; }
})();
