const W = process.argv[2], OUT = process.argv[3], CARTE = process.argv[4];
const fs = await import("node:fs"); const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const KEYS = ["statistik:perioden_berlin_1122", "statistik:teil_ablage_ehrlich_1122", "abwesenheit:zurueckziehen_maid_1122"];
const VORAUS = ["statistik.perioden_berlin_tag", "abwesenheit:selbstrueckzug", "wirtschaft:marge_rechnung"];
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const res = { blockiert: 0, nonGet: 0, prodHat: Object.fromEntries(KEYS.map((k) => [k, k in prod ? prod[k] : null])), voraus: Object.fromEntries(VORAUS.map((k) => [k, prod[k] ?? null])), laeufe: {} };
const LAEUFE = [[2560, 1080, "Europe/Berlin"], [390, 844, "Europe/Berlin"], [2560, 1080, "America/New_York"], [2560, 1080, "UTC"]];
for (const [w, h, tz] of LAEUFE) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, timezoneId: tz }); const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 140)));
  await page.route("**/*", (r) => { const q = r.request(), u = new URL(q.url()); if (q.method() !== "GET") res.nonGet++; if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); res.blockiert++; return r.abort(); });
  await page.goto(basis + "/?demo"); await page.waitForTimeout(2500);
  const r = await page.evaluate(async ({ prod, KEYS }) => {
    const St = await import("/src/lib/storage.js"); const bf = await import("/src/data/backendFlag.js");
    const N = await import("/src/modules/notifications/repository.js");
    const L = await import("/src/modules/statistik/logic.js"); const LK = await import("/src/modules/statistik/lohnkosten.js");
    const { abwesenheitTor, ABWESENHEIT_KEY } = await import("/src/modules/abwesenheit/repository.js");
    const glocken = []; const NR = N.notificationsRepository || N.default;
    for (const m of ["sende", "senden", "zurueckziehen", "zurueckziehenAlle"]) if (NR && typeof NR[m] === "function") NR[m] = async () => { glocken.push(m); return null; };
    const ablage = []; if (LK.lohnkostenRepository) for (const m of Object.keys(LK.lohnkostenRepository)) if (typeof LK.lohnkostenRepository[m] === "function" && m !== "liste") { const o = LK.lohnkostenRepository[m]; LK.lohnkostenRepository[m] = async (...a) => { ablage.push(m); return o(...a); }; }
    const reset = () => { for (const k of Object.keys(St.MEM)) delete St.MEM[k]; St.setDemo(true); };
    const snap = () => JSON.stringify(St.MEM);
    const out = {};
    const karten = [["AUS", { ...prod }], ["AN", { ...prod, ...Object.fromEntries(KEYS.map((k) => [k, "an"])) }],
      ["o6_AN_gross", { ...prod, "statistik:teil_ablage_ehrlich_1122": "AN" }], ["o6_ein", { ...prod, "statistik:teil_ablage_ehrlich_1122": "ein" }],
      ["o3_AN_ohne_ST06", (() => { const k = { ...prod, "statistik:perioden_berlin_1122": "an" }; delete k["statistik.perioden_berlin_tag"]; return k; })()],
      ["o3_AUS_ohne_ST06", (() => { const k = { ...prod }; delete k["statistik.perioden_berlin_tag"]; return k; })()]];
    for (const [modus, karte] of karten) {
      bf._readFromFuerBank(karte); const o = {};
      // ---- o3 perioden
      const F = [["2026-01-01", "jahr"], ["2026-01-01", "monat"], ["2026-03-31T23:30:00Z", "monat"], ["2026-03-31T23:30:00Z", "quartal"], ["2026-12-31T23:30:00Z", "jahr"], ["2026-11-23", "woche"], ["2026-11-23T05:00:00Z", "tag"]];
      o.o3_key = F.map(([i, p]) => L.periodenKey(i, p));
      o.o3_fenster = [L.periodenFenster("quartal", "2026-03-31T23:30:00Z"), L.periodenFenster("jahr", "2026-01-01")];
      o.o3_in = [L.inPeriode("2026-03-31T23:30:00Z", "monat", "2026-04-15"), L.inPeriode("2026-01-01", "jahr", "2026-06-01"), L.inPeriode("2026-01-01", "monat", "2025-12-15"), L.inPeriode(null, "monat", "2026-04-15"), L.inPeriode("2026-04-10", "monat", null)];
      o.o3_date = L.periodenKey(new Date(2026, 0, 1, 12), "monat");
      o.o3_titel = L.periodenTitel("2026-Q4", "quartal");
      // ---- o6 teil-ablage
      reset(); ablage.length = 0;
      const z = (b, e, k) => ({ baustelle: b, erloes: e, kosten: k, lohn: 0, gewinn: e - k, marge: Math.round(((e - k) / e) * 1000) / 10, defizit: false, _ct: { erloes: e * 100, kosten: k * 100, lohn: 0 } });
      const resS = { zeilen: [z("Testbau Nord", 1000, 300), z("Testbau Sued", 2000, 500)], summe: { erloes: 3000, kosten: 800, gewinn: 2200, marge: 73.3, defizitaer: 0 } };
      const agregat = { "Testbau Nord": 40000 };   // partiel : Sued fehlt
      await St.sSet("state:lohnkosten", { "2026-11": agregat }); const s0 = snap(); const agg0 = JSON.stringify(agregat);
      const m = LK.mitLohnkosten(resS, agregat);
      const fin = LK.lohnkostenFehlenAusSumme({ ...resS, zeilen: m.res && m.res.zeilen ? m.res.zeilen : resS.zeilen });
      const m2 = LK.mitLohnkosten(resS, agregat);
      const ein = { ...resS, zeilen: m2.res && m2.res.zeilen ? m2.res.zeilen : resS.zeilen };
      const fin1 = LK.lohnkostenFehlenAusSumme(ein);
      o.o6 = { ergaenzt: m.ergaenzt, fehlend: m.fehlend, zeilen: (m.res && m.res.zeilen || m.zeilen || []).map((x) => ({ b: x.baustelle, lohn: x.lohn, gewinn: x.gewinn, marge: x.marge, fehlen: !!x.lohnkostenFehlen })),
        summe: fin.summe, finZeilen: fin.zeilen.map((x) => [x.baustelle, x.erloes, x.kosten, x.gewinn, x.marge]),
        gleichesObjekt: fin1 === ein, idempotent: JSON.stringify(LK.lohnkostenFehlenAusSumme(fin1)) === JSON.stringify(fin1),
        vollstaendig: JSON.stringify(LK.lohnkostenFehlenAusSumme({ ...resS, zeilen: (LK.mitLohnkosten(resS, { "Testbau Nord": 40000, "Testbau Sued": 10000 }).res || {}).zeilen || [] }).summe),
        agregatUnveraendert: JSON.stringify(agregat) === agg0, magasinUnveraendert: snap() === s0, ablageAufrufe: ablage.length };
      // ---- o7 zurueckziehen
      reset(); glocken.length = 0;
      const NAME = "Erfunden Gleichname", SOLO = "Erfunden Solo";
      await St.sSet("app:stammdaten", { mitarbeiter: [{ id: "h1", name: NAME }, { id: "h2", name: NAME }, { id: "s1", name: SOLO }] });
      const A = (id, name, maId) => ({ id, typ: "urlaub", name, ...(maId ? { maId } : {}), status: "eingereicht", von: "2099-01-11", bis: "2099-01-12", erstellt: "2026-11-22T08:00:00.000Z" });
      await St.sSet(ABWESENHEIT_KEY, [A("a-h2", NAME, "h2"), A("a-ohne", NAME), A("a-solo", SOLO, "s1"), A("a-solo2", SOLO)]);
      let schreibAufrufe = 0;
      const schreibe = async (liste) => { schreibAufrufe++; await St.sSet(ABWESENHEIT_KEY, liste); return true; };
      const zu = async (id, wer, maId) => { try { const r = await abwesenheitTor.zurueckziehen({ id, wer, grund: "erledigt", jetzt: "2026-11-23T10:00:00.000Z", schreibe, maId }); return { ok: r.ok, fremd: r.fremd, aus: r.aus }; } catch (e) { return { err: String(e && e.message).slice(0, 120) }; } };
      const sA = snap(); const w0 = schreibAufrufe;
      o.o7_h1_auf_h2 = await zu("a-h2", NAME, "h1");
      o.o7_ohneSession_auf_h2 = await zu("a-h2", NAME, null);
      o.o7_h1_auf_ohne = await zu("a-ohne", NAME, "h1");
      o.o7_refus_rien_ecrit = modus === "AUS" ? "n/a(AUS retire)" : (snap() === sA && schreibAufrufe === w0);
      o.o7_h2_eigenes = await zu("a-h2", NAME, "h2");
      o.o7_solo = await zu("a-solo", SOLO, null); o.o7_solo2 = await zu("a-solo2", SOLO, null);
      o.o7_status = Object.fromEntries(((await St.sGet(ABWESENHEIT_KEY, [])) || []).map((x) => [x.id, x.status]));
      o.o7_glocken = glocken.length;
      out[modus] = o;
    }
    bf._readFromFuerBank({ ...prod });
    return out;
  }, { prod, KEYS });
  const txt = (await page.evaluate(() => document.body.innerText.length));
  res.laeufe[`${w}x${h}@${tz}`] = { r, fehler, bodyLen: txt }; await ctx.close();
}
fs.writeFileSync(OUT + "/r1057.json", JSON.stringify(res, null, 1)); await browser.close(); await server.close(); process.exit(0);
