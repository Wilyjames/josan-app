// 09.11.2026 · FIX-TEAM (prod, données réelles) — sonde : un fil Baustelle ouvert de Team (monde démo, PAS la palette,
// ?dev=ma&mid=dorian-hellmann, localStorage ma.team=neu) ; le bas de la saisie (.mx-comp) = le haut de la barre d'onglets
// (± 1 px), aucune bande Josan visible, et des messages dans le fil (le fil ouvert est celui de la ligne).
// node fil-verankert.cjs [port=5173] — sortie 0 si toutes les tailles passent, 1 sinon.
const { chromium } = require("playwright");
const port = process.argv[2] || "5173";
const TAILLES = [[360, 640], [390, 844], [414, 896], [844, 390]];
(async () => {
  const b = await chromium.launch(); let rot = 0;
  for (const [w, h] of TAILLES) {
    const p = await b.newPage({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin" });
    await p.addInitScript(() => { try { localStorage.setItem("ma.team", "neu"); } catch { /* */ } });
    await p.goto(`http://localhost:${port}/?dev=ma&mid=dorian-hellmann`);
    await p.waitForSelector(".maapp", { timeout: 90000 }); await p.waitForTimeout(2500);
    await p.locator(".maapp nav button").filter({ hasText: "Team" }).first().click(); await p.waitForTimeout(2000);
    await p.locator(".mx-trow[data-a=w-open]").first().click(); await p.waitForTimeout(2000);
    const r = await p.evaluate(() => {
      const tb = document.querySelector(".mx-tabbar"), co = document.querySelector(".mx-team-fil .mx-comp"), band = document.querySelector(".jd-band-ende");
      return { tb: tb ? Math.round(tb.getBoundingClientRect().top) : null, co: co ? Math.round(co.getBoundingClientRect().bottom) : null,
        band: !!(band && band.getBoundingClientRect().height > 0), n: document.querySelectorAll(".mx-team-fil .mx-bm").length };
    });
    const ok = r.tb != null && r.co != null && Math.abs(r.tb - r.co) <= 1 && !r.band && r.n > 0;
    if (!ok) rot++;
    console.log(`${w}×${h} saisie ${r.co} barre ${r.tb} bande ${r.band} messages ${r.n} → ${ok ? "OK" : "ROUGE"}`);
    await p.close();
  }
  await b.close(); process.exit(rot ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(2); });
