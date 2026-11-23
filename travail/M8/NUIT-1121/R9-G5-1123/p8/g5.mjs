// R9 LOCAL G5 (M8.p8) — anschlaege:erstellt_spur_1123, datencenter:zeiger_zeile_1123, fahrgemeinschaft:geklaert_id_1123
// node g1-1025.mjs <worktree bc5e> <dossier captures> <carte prod> <sortie json>   — réseau coupé hors 127.0.0.1, sende() espionné, noms inventés
const W = process.argv[2], SHOTS = process.argv[3], CARTE = process.argv[4], OUTJ = process.argv[5];
const fs = await import("node:fs");
const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const KEYS = ["anschlaege:erstellt_spur_1123", "datencenter:zeiger_zeile_1123", "fahrgemeinschaft:geklaert_id_1123"];
const an = { ...prod }; for (const k of KEYS) an[k] = "an";
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const res = { carte: CARTE.split("/").pop(), cartePresentes: Object.fromEntries(KEYS.map((k) => [k, prod[k] ?? null])), blockiert: 0, nonGet: 0, modi: {} };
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
      // --- anschlaege:erstellt_spur_1123 (porte réelle, démo locale, réseau coupé)
      try {
        const AR = (await import("/src/modules/anschlaege/repository.js")).anschlaegeRepository; const V = await import("/src/lib/verlauf.js");
        const t = "Testaushang G5 " + Math.random().toString(36).slice(2, 6);
        const r = await AR.erstellen({ titel: t, text: "Testtext.", zielgruppe: "alle", gueltigBis: "2099-12-04", dateiName: null, dateiId: null, von: "Testa Muster", vonRolle: "projektmanager" });
        await tick();
        const l = ((await V.verlaufListe("anschlaege")) || []).filter((e) => e.aktion === "anschlag_erstellt" && e.details && e.details.titel === t);
        o.verlaufTotal = ((await V.verlaufListe("anschlaege")) || []).length; o.verlaufAlle = ((await V.verlaufListe()) || []).filter((e) => JSON.stringify(e).includes(t)).length;
        o.anschlag = { ok: !!(r && r.anschlag), lignes: l.map((e) => ({ nachher: e.nachher ?? null, details: e.details })) };
      } catch (e) { o.anschlag = { err: String(e.message || e).slice(0, 200) }; }
      // --- composants réels montés dans la page (React du bundle)
      const React = (await import("/node_modules/.vite/deps/react.js")).default; const RDC = await import("/node_modules/.vite/deps/react-dom_client.js");
      const monte = async (C, props) => { const d = document.createElement("div"); document.body.appendChild(d); const root = (RDC.createRoot ? RDC : RDC.default).createRoot(d); root.render(React.createElement(C, props)); await new Promise((r) => setTimeout(r, 400)); const h = d.innerHTML; root.unmount(); d.remove(); return h; };
      try {
        const DC = (await import("/src/modules/datencenter/components/DatencenterSituationen.jsx")).default;
        const z = (id, w) => ({ id, wurzel: w, ziel: { art: "kasten", id: "TEST-B01" }, rolle: "weistNach", indizien: [{ art: "nummer", text: "Rechnungsnummer im Namen" }] });
        const A = "dr:q:re:RE-TEST-0001>kasten:TEST-B01>weistNach", B = "dr:q:re:RE-TEST-0002>kasten:TEST-B02>weistNach";
        const h = await monte(DC, { situationen: { anzahl: 2, deckung: null, ohneZeiger: [], fehlendeQuellen: null, vorschlaege: [{ zeiger: z(A, "dr:q:re:RE-TEST-0001"), eintrag: { id: "e1", name: "RE-TEST-0001.pdf" } }, { zeiger: z(B, "dr:q:re:RE-TEST-0002"), eintrag: null }] }, zielName: (x) => x.id, akteur: "Test Akteur", weeks: [], toast: () => {}, onFiche: () => {}, registerFehler: null });
        const box = document.createElement("div"); box.innerHTML = h;
        o.dc = { zeilen: box.querySelectorAll(".dc-zeile").length, mitZeiger: [...box.querySelectorAll(".dc-zeile[data-zeiger]")].map((e) => e.getAttribute("data-zeiger")), longueur: h.length };
      } catch (e) { o.dc = { err: String(e.message || e).slice(0, 200) }; }
      try {
        const FG = (await import("/src/modules/fahrgemeinschaft/components/FgProbleme.jsx")).default;
        const P = [{ id: "fgp-test-offen-1", fgId: "fg-t1", typ: "sonstiges", text: "Kein Fahrer für Testbaustelle", status: "offen" }, { id: "fgp-test-klar-1", fgId: "fg-t1", typ: "sonstiges", text: "Testperson fährt mit", status: "geklaert" }];
        const res2 = {};
        for (const dr of ["statistiker", "admin"]) { const h = await monte(FG, { probleme: P, fahrgemeinschaften: [{ id: "fg-t1", baustelle: "Testbaustelle", datum: "2026-12-03" }], toast: () => {}, akteur: "Test Akteur", drole: dr });
          res2[dr] = { klar: h.split('data-id="fgp-test-klar-1"').length - 1, offen: h.split('data-id="fgp-test-offen-1"').length - 1, longueur: h.length }; }
        o.fg = res2;
      } catch (e) { o.fg = { err: String(e.message || e).slice(0, 200) }; }
      o.sendeTotal = calls.length;
      return o;
    }, karte);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${SHOTS}/G5-${modus}-${w}.png` });
    res.modi[modus + "-" + w] = { r, fehler: [...new Set(fehler)].slice(0, 6) };
    await ctx.close();
  }
}
fs.writeFileSync(OUTJ, JSON.stringify(res, null, 1)); console.log("OK blockiert=" + res.blockiert + " nonGet=" + res.nonGet);
await browser.close(); await server.close(); process.exit(0);
