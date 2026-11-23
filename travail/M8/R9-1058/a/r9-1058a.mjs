// R9 LOCAL n°1058-a — Material (material, matverfolgung) sous ui:entete_alle_1123 AUS / AN (× ui:material_woche_verbrauch_1119 AUS / AN).
// node r9-1058a.mjs <worktree> <sortie.json> <carte-prod.json> [dossierCaptures]
const [W, OUT, CARTE, CAP] = process.argv.slice(2);
const fs = await import("node:fs"); const { createHash } = await import("node:crypto");
const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const res = { blockiert: 0, schreiben: [], modi: {} };
const MODI = [["AUS", {}], ["AN", { "ui:entete_alle_1123": "an" }], ["AUS+wv", { "ui:material_woche_verbrauch_1119": "an" }], ["AN+wv", { "ui:entete_alle_1123": "an", "ui:material_woche_verbrauch_1119": "an" }]];
const sha = (s) => createHash("sha256").update(s).digest("hex").slice(0, 16);
for (const [modus, plus] of MODI.filter(([m]) => !process.env.NUR || process.env.NUR.split(",").includes(m))) {
  const karte = { ...prod, ...plus };
  for (const [w, h] of [[2560, 1080], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block", reducedMotion: "reduce" });
    await ctx.clock.install({ time: new Date("2026-11-23T10:00:00Z") }); await ctx.clock.resume?.();
    const page = await ctx.newPage(); const fehler = [];
    page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 120)));
    page.on("request", (q) => { const m = q.method(); if (m !== "GET" && m !== "HEAD" && m !== "OPTIONS") res.schreiben.push(modus + " " + m + " " + q.url().slice(0, 80)); });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if ((u.hostname === "127.0.0.1" && u.port !== "9") || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); res.blockiert++; return r.abort(); });
    await page.goto(basis + "/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded" });
    await page.getByText("Administrator", { exact: true }).first().click({ timeout: 180000 });
    await page.waitForSelector(".side [data-view=material]", { state: "attached", timeout: 120000 }); await page.waitForTimeout(1200);
    await page.evaluate(async (k) => { const bf = await import("/src/data/backendFlag.js"); bf._readFromFuerBank(k); }, karte);
    for (const view of ["material", "matverfolgung"]) {
      await page.evaluate((v) => document.querySelector(`.side [data-view=${v}]`).click(), view);
      const wurzel = view === "material" ? ".mat-mod" : "[data-anker=matverfolgung]";
      await page.waitForSelector(wurzel, { timeout: 60000 }); await page.waitForTimeout(1500);
      const rechte = () => page.waitForSelector("[data-anker=material-verlust-melden]", { state: "attached", timeout: 20000 }).then(() => true, () => false);   // les droits d'écriture arrivent en async (schreibRechteAktuell) : sans eux, VerlustMelden rend null
      const rechteDa = await rechte();
      const mess = () => page.evaluate(({ view, wurzel }) => {
        const top = (el) => (el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : null);
        const hoch = (el) => (el ? Math.round(el.getBoundingClientRect().height) : 0);
        const z = document.querySelector("section.zentrale");
        const kopfA = view === "material" ? "material" : "material-qr";
        const kopf = document.querySelector(`[data-anker="${kopfA}.kopf"]`), ber = document.querySelector(`[data-anker="${kopfA}.bereiche"]`);
        const inhalt = view === "material" ? document.querySelector('[data-modulsuche="material"]') : document.querySelector("[data-anker=matverfolgung] .plan-toolbar");
        const w = document.querySelector(wurzel);
        return { band: z ? { kompakt: z.getAttribute("data-kompakt"), einzeln: z.hasAttribute("data-einzeln"), titel: (z.querySelector(".zentrale-titel") || {}).textContent, hoehe: hoch(z),
            pastillen: [...z.querySelectorAll(".zentrale-glied")].map((b) => ({ anker: b.getAttribute("data-anker"), text: b.querySelector(".zentrale-glied-t").textContent, an: b.classList.contains("an") })) } : null,
          grosEntete: { kopf: !!kopf, kopfHoehe: hoch(kopf), bereiche: !!ber, bereicheHoehe: hoch(ber) },
          inhaltTop: top(inhalt), bandTop: top(z), segOderGruppe: view === "material" ? w.getAttribute("data-mat-seg") : w.getAttribute("data-qr-gruppe"),
          wochenRecap: !!document.querySelector('[data-anker^="material.wochen"], [data-anker*="wochenrecap"]'),
          html: w.outerHTML };
      }, { view, wurzel });
      const m = await mess(); m.rechteDa = rechteDa; const html = m.html; delete m.html; m.htmlSha = sha(html.replace(/\s(id|aria-controls|aria-labelledby|for)="[^"]*"/g, ""));
      if (CAP) await page.screenshot({ path: `${CAP}/${view}-${modus}-${w}.png` });
      // clic sur chaque pastille de la bande (sous AN : les Bereiche) → le bon Bereich
      m.klicks = [];
      const n = m.band ? m.band.pastillen.length : 0;
      if (modus.startsWith("AN")) for (let i = 0; i < n; i++) {
        const p = m.band.pastillen[i]; await page.evaluate((a) => document.querySelector(`[data-anker="${a}"]`).click(), p.anker); await page.waitForTimeout(500);
        const nach = await page.evaluate(({ view, wurzel }) => { const w = document.querySelector(wurzel); const an = document.querySelector("section.zentrale .zentrale-glied.an");
          if (!w) return { seg: null, weg: true, an: an && an.getAttribute("data-anker"), offen: document.querySelector("[data-anker=matverfolgung]") ? "matverfolgung" : document.querySelector(".mat-mod") ? "material" : "?", kopf: !!document.querySelector('[data-anker="material.kopf"], [data-anker="material-qr.kopf"]') };
          return { seg: view === "material" ? w.getAttribute("data-mat-seg") : w.getAttribute("data-qr-gruppe"), an: an && an.getAttribute("data-anker"), kopf: !!document.querySelector(view === "material" ? '[data-anker="material.kopf"]' : '[data-anker="material-qr.kopf"]') }; }, { view, wurzel });
        m.klicks.push({ pastille: p.anker.split(".").pop(), ...nach }); if (nach.weg) { await page.evaluate((v) => document.querySelector(`.side [data-view=${v}]`).click(), view); await page.waitForSelector(wurzel, { timeout: 60000 }); await page.waitForTimeout(800); }
      }
      if (view === "material") {   // l'onglet « Lage & Analyse » : là vit MaterialWocheRecap (clé ui:material_woche_verbrauch_1119 ailleurs, n°1057)
        await page.evaluate(() => [...document.querySelectorAll(".mat-reiter button")].find((b) => b.textContent.trim().endsWith("Lage & Analyse")).click()); await page.waitForTimeout(1200); m.lageRechte = await rechte();
        m.lage = await page.evaluate(() => { const w = document.querySelector(".mat-mod"); const rc = document.querySelector("[data-anker=material-woche-recap]");
          return { seg: w.getAttribute("data-mat-seg"), recap: !!rc, recapAnker: rc && rc.getAttribute("data-anker"), html: w.outerHTML }; });
        if (process.env.DUMP) fs.writeFileSync(`${process.env.DUMP}/lage-${modus}-${w}.html`, m.lage.html); m.lage.htmlSha = sha(m.lage.html.replace(/\s(id|aria-controls|aria-labelledby|for)="[^"]*"/g, "")); delete m.lage.html;
      }
      res.modi[`${view}|${modus}|${w}`] = m;
    }
    res.modi[`fehler|${modus}|${w}`] = [...new Set(fehler)].slice(0, 6);
    await ctx.close();
  }
}
fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); console.log("OK blockiert=" + res.blockiert + " schreiben=" + res.schreiben.length);
await browser.close(); await server.close(); process.exit(0);
