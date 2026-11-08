// 07.11.2026 · hotfix logo de chargement — la mesure au navigateur.
// Charge index.html SANS ses scripts (l'écran #boot0 reste donc affiché, comme
// pendant le chargement réel) et compte les animations qui s'appliquent au logo
// et à ses tracés (document.getAnimations, cible dans .b0logo).
// Usage : node scripts/hotfix-logo/sonde-boot0.cjs [index.html]   — 0 = statique, 1 = animé.
const { readFileSync } = require("node:fs");
const { chromium } = require("playwright");
(async () => {
  const datei = process.argv[2] || "index.html";
  const html = readFileSync(datei, "utf8").replace(/<script\b[\s\S]*?<\/script>/g, "");
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 412, height: 860 } });
  await p.setContent(html, { waitUntil: "load" });
  await p.waitForTimeout(800);
  const r = await p.evaluate(() => {
    const logo = document.querySelector("#boot0 .b0logo");
    if (!logo) return { fehlt: true };
    const anim = document.getAnimations().filter((a) => a.effect && a.effect.target && logo.contains(a.effect.target));
    const cs = getComputedStyle(logo);
    return { anzahl: anim.length, namen: [...new Set(anim.map((a) => a.animationName || a.transitionProperty || "?"))], transition: cs.transitionDuration };
  });
  await b.close();
  if (r.fehlt) { console.log("logo #boot0 .b0logo introuvable"); process.exit(2); }
  console.log(`animations sur le logo : ${r.anzahl} ${JSON.stringify(r.namen)} · transition-duration ${r.transition}`);
  process.exit(r.anzahl > 0 ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
