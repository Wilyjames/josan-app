// R9 LOCAL n°1025 (lot 1054) — M8.p8 — 3 clés : statistik:datum_klartext, ui:responsive_gesamt_fein, audit:nk_abschluss_ma
// node g1-1025.mjs <worktree bc5e> <dossier captures> <carte prod> <sortie json>   — réseau coupé hors 127.0.0.1, sende() espionné, noms inventés
const W = process.argv[2], SHOTS = process.argv[3], CARTE = process.argv[4], OUTJ = process.argv[5];
const fs = await import("node:fs");
const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const KEYS = ["statistik:datum_klartext", "ui:responsive_gesamt_fein", "audit:nk_abschluss_ma"];
const an = { ...prod }; for (const k of KEYS) an[k] = "an";
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const res = { carte: CARTE.split("/").pop(), cartePresentes: Object.fromEntries(KEYS.concat("ui:responsive_gesamt").map((k) => [k, prod[k] ?? null])), blockiert: 0, nonGet: 0, modi: {} };
for (const [modus, karte] of [["AUS", prod], ["AN", an]]) {
  for (const [w, h] of [[2560, 1080], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
    const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 120)));
    page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 120)); });
    await page.route("**/*", (r) => { const q = r.request(), u = new URL(q.url()); if (q.method() !== "GET") res.nonGet++; if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); res.blockiert++; return r.abort(); });
    await page.goto(basis + "/?demo"); await page.waitForTimeout(3000);
    const r = await page.evaluate(async (karte) => {
      const bf = await import("/src/data/backendFlag.js"); bf._readFromFuerBank(karte);
      const o = {}; const tick = () => new Promise((r) => setTimeout(r, 80));
      const NR = (await import("/src/modules/notifications/repository.js")).notificationsRepository;
      const calls = []; NR.sende = (m) => { calls.push(m); return Promise.resolve(); }; NR.sendeAlle = (l) => { calls.push(...l); return Promise.resolve(); };
      // --- statistik:datum_klartext (Verlauf + cloche d'une correction de période ; démo locale, aucun réseau)
      try {
        const ST = (await import("/src/modules/statistik/repository.js")).statistikRepository; const V = await import("/src/lib/verlauf.js");
        const nr = "RE-T1054-" + Math.random().toString(36).slice(2, 6);
        await ST.rechnungZeitraumSetzen({ nr, von: "2099-03-01", bis: "2099-03-31", akteur: "P-T1054-STAT", drole: "statistiker" });
        await ST.rechnungZeitraumSetzen({ nr, von: "2099-03-02", bis: "2099-03-31", akteur: "P-T1054-STAT", drole: "statistiker", grund: "Testgrund", vorher: { von: "2099-03-01", bis: "2099-03-31", akzeptiert: true } });
        await tick();
        const lignes = (V.verlaufListe() || []).filter((l) => l && l.ref === nr).map((l) => ({ vorher: l.vorher, nachher: l.nachher, von: l.details && l.details.von }));
        const gl = calls.filter((m) => JSON.stringify(m).includes(nr)).map((m) => m.text);
        o.datum = { an: ST && true, lignes, cloches: gl };
      } catch (e) { o.datum = { err: String(e.message || e).slice(0, 200) }; }
      // --- ui:responsive_gesamt_fein (poseur réel, au même regard que le démarrage)
      const RS = await import("/src/styles/responsiveGesamtSchalter.js"); RS.responsiveGesamtEinsetzen(document);
      const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
      o.fein = { feinAn: RS.feinAn(), r311An: RS.responsiveGesamtAn(), attrR311: document.documentElement.hasAttribute("data-r311"), attrFein: document.documentElement.hasAttribute("data-r311-fein"), fsMd: css("--fs-md"), bodyFont: getComputedStyle(document.body).fontSize };
      // témoin (hors carte prod) : avec ui:responsive_gesamt aussi « an », la feuille fein agit-elle ?
      const d2 = document.implementation.createHTMLDocument("t"); bf._readFromFuerBank({ ...karte, "ui:responsive_gesamt": "an" });
      RS.responsiveGesamtEinsetzen(d2); o.fein.temoinAvecR311 = { attrR311: d2.documentElement.hasAttribute("data-r311"), attrFein: d2.documentElement.hasAttribute("data-r311-fein") };
      bf._readFromFuerBank(karte);
      // --- audit:nk_abschluss_ma (module réel, sende espionné)
      const NK = await import("/src/lib/audit/nkAbschlussMa.js"); const avant = calls.length;
      const r1 = await NK.nkAbschlussMaNach(Promise.resolve({ art: "geschlossen", nichtkonformitaet: { id: "NK-T1054", erfasstMaId: "ma-test-9", titel: "Testtitel geheim", erfasstVon: "Testa Muster" } }));
      const r2 = await NK.nkAbschlussMaNach(Promise.resolve({ art: "geschlossen", nichtkonformitaet: { id: "NK-T1054-alt", erfasstVon: "Testa Muster" } }));
      const r3 = await NK.nkAbschlussMaNach(Promise.resolve({ refus: "x", art: "geschlossen", nichtkonformitaet: { id: "NK-T1054-r", erfasstMaId: "ma-test-9" } }));
      await tick();
      const nk = calls.slice(avant);
      o.nk = { an: NK.nkAbschlussMaAn(), erfasstMeldung: NK.nkErfasstMaId("meldung"), erfasstAndere: NK.nkErfasstMaId("audit"), cloches: nk.map((m) => ({ id: m.id, an: m.an, typ: m.typ, titel: m.titel, text: m.text })), fuite: nk.some((m) => /Testtitel|Testa/.test(JSON.stringify(m))), rendTelQuel: !!(r1 && r2 && r3 && r1.art === "geschlossen") };
      o.sendeTotal = calls.length;
      return o;
    }, karte);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${SHOTS}/G1-1025-${modus}-${w}.png` });
    res.modi[modus + "-" + w] = { r, fehler: [...new Set(fehler)].slice(0, 6) };
    await ctx.close();
  }
}
fs.writeFileSync(OUTJ, JSON.stringify(res, null, 1)); console.log("OK blockiert=" + res.blockiert + " nonGet=" + res.nonGet);
await browser.close(); await server.close(); process.exit(0);
