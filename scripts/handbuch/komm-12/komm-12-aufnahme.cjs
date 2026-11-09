// Capture de l'écran Team (Dispo) en local. node komm.cjs <dossier> [port] [etiquette]
const { chromium } = require("playwright");
const fs = require("fs"); const path = require("path");
const OUT = process.argv[2]; const PORT = process.argv[3] || "5231"; const TAG = process.argv[4] || "";
const VUES = (process.env.VUES||'1920x1080,1440x900,1280x800,412x915').split(',').map(v=>v.split('x').map(Number));
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const br = await chromium.launch();
  const rapport = {};
  for (const [w, h] of VUES) {
    const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const errs = []; p.on("pageerror", (e) => errs.push(e.message.slice(0, 200)));
    await p.goto(`http://localhost:${PORT}/?dev=dispo&welt=komm`);
    await p.waitForTimeout(8000);
    try { await p.getByText("Geschäftsführung", { exact: true }).first().click(); } catch { console.log("pas de choix de profil", w); }
    await p.waitForTimeout(6000);
    const ok = await p.evaluate(() => { const el = document.querySelector('.side [data-view="showroom"]'); if (!el) return false; el.click(); return true; });
    if (!ok) { console.log("pas de vue msgs", w); }
    await p.waitForTimeout(4000);
    if (w < 600) await p.evaluate(() => { document.querySelector(".side")?.classList.remove("open"); document.body.classList.remove("nav-open"); });
    await p.waitForTimeout(600);
    // la LISTE (vue mobile) avant d'ouvrir un fil
    for (const th of ["light", "dark"]) {
      await p.evaluate((t) => { if (t === "dark") document.documentElement.setAttribute("data-theme", "dark"); else document.documentElement.removeAttribute("data-theme"); }, th);
      await p.waitForTimeout(400);
      await p.screenshot({ path: path.join(OUT, `${TAG}liste-${w}-${th}.png`) });
    }
    await p.evaluate(() => document.documentElement.removeAttribute("data-theme"));
    // rubrique Chats, puis ouvrir un fil
    console.log('rail?', await p.evaluate(() => !!document.querySelector('#rail .rb[data-anker="team.rail.chats"]')));
    await p.evaluate(() => { const b = document.querySelector('#rail .rb[data-anker="team.rail.chats"]'); if (b) b.click(); });
    await p.waitForTimeout(1500);
    await p.evaluate(() => {
      const rows = [...document.querySelectorAll('#clist .row')];
      const t = rows.find((r) => /Thierry/.test(r.textContent)) || rows[0];
      if (t) t.click();
    });
    await p.waitForTimeout(2500);
    console.log('chead?', await p.evaluate(() => document.querySelector('#chead')?.textContent.trim().slice(0,40) || 'ABSENT'));
    for (const th of ["light", "dark"]) {
      await p.evaluate((t) => { if (t === "dark") document.documentElement.setAttribute("data-theme", "dark"); else document.documentElement.removeAttribute("data-theme"); }, th);
      await p.waitForTimeout(500);
      await p.screenshot({ path: path.join(OUT, `${TAG}team-${w}-${th}.png`) });
    }
    await p.evaluate(() => document.documentElement.removeAttribute("data-theme"));
    rapport[w] = await p.evaluate(() => {
      const r = { voll: document.documentElement.hasAttribute("data-komm-voll"), fehler: [], debord: [] };
      const q = (s) => document.querySelector(s);
      const box = (s) => { const e = q(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
      for (const s of ["#komm-maquette", "#left", "#clist", "#chead", "#thread", "#rail", ".km-voll", "#typeRow", ".composer", "#right"]) r[s] = box(s);
      r.fenster = { w: innerWidth, h: innerHeight };
      r.docScroll = { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight };
      for (const e of document.querySelectorAll("#komm-maquette *")) {
        const b = e.getBoundingClientRect();
        if (b.width > 0 && (b.right > innerWidth + 1 || b.left < -1)) r.debord.push((e.id ? "#" + e.id : "." + (e.className || "").toString().split(" ")[0]) + " " + Math.round(b.left) + ".." + Math.round(b.right));
      }
      r.debord = [...new Set(r.debord)].slice(0, 25);
      return r;
    });
    rapport[w].pageerror = errs;
    await p.close();
    console.log("ok", w);
  }
  fs.writeFileSync(path.join(OUT, TAG + "rapport.json"), JSON.stringify(rapport, null, 1));
  await br.close();
})();
