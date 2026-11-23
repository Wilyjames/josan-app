const W = process.argv[2], OUT = process.argv[3], CARTE = process.argv[4];
const fs = await import("node:fs"); const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const KEYS = ["unterkunft:leere_eingabe_1123", "unterkunft:tag_haus_fehlt_1123", "fuhrpark:d3_16_1123"];
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const res = { blockiert: 0, nonGet: 0, prodHat: KEYS.map((k) => k in prod) };
for (const [w, h] of [[2560, 1080], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 140)));
  await page.route("**/*", (r) => { const q = r.request(), u = new URL(q.url()); if (q.method() !== "GET") res.nonGet++; if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); res.blockiert++; return r.abort(); });
  await page.goto(basis + "/?demo"); await page.waitForTimeout(2500);
  const r = await page.evaluate(async ({ prod, KEYS }) => {
    const St = await import("/src/lib/storage.js"); const bf = await import("/src/data/backendFlag.js");
    const V = await import("/src/lib/verlauf.js"); const N = await import("/src/modules/notifications/repository.js");
    const { unterkunftRepository: U, UNTERKUNFT_KEY } = await import("/src/modules/unterkunft/repository.js");
    const { fuhrparkRepository: F, FUHRPARK_KEY } = await import("/src/modules/fuhrpark/repository.js");
    const { ABSCHLUSS_KEY } = await import("/src/modules/abschluss/repository.js");
    const glocken = []; const NR = N.notificationsRepository || N.default;
    for (const m of ["sende", "senden", "zurueckziehen", "zurueckziehenAlle"]) if (NR && typeof NR[m] === "function") NR[m] = async (...a) => { glocken.push(m); return null; };
    V.setVerlaufAkteur && V.setVerlaufAkteur({ name: "Test Einsatzleitung", rolle: "einsatzleiter" });
    const reset = () => { for (const k of Object.keys(St.MEM)) delete St.MEM[k]; St.setDemo(true); };
    const snap = () => JSON.stringify(St.MEM);
    const tryM = async (fn) => { try { const v = await fn(); return { ok: true, v: JSON.stringify(v ?? null).slice(0, 60) }; } catch (e) { return { ok: false, typ: e && e.constructor && e.constructor.name, msg: String(e && e.message).slice(0, 120) }; } };
    const out = {};
    for (const [modus, karte] of [["AUS", { ...prod }], ["AN", { ...prod, ...Object.fromEntries(KEYS.map((k) => [k, "an"])) }]]) {
      bf._readFromFuerBank(karte); const o = {};
      // leere_eingabe
      reset(); const u = await U.anlegen({ name: "Testhaus Nord", adresse: "Testweg 1", plaetze: 2, kostenMonat: 500, betten: ["T1", "T2"] }, "Test Admin");
      const uid = (u && (u.id || (u.unterkunft && u.unterkunft.id))) || ((await St.sGet(UNTERKUNFT_KEY, [])) || [])[0]?.id;
      let s0 = snap(); glocken.length = 0;
      o.belegen_leer = await tryM(() => U.belegen(uid, undefined, "Test Admin"));
      o.zahlung_leer = await tryM(() => U.zahlungErfassen(uid, undefined, "Test Admin"));
      o.leer_magasin_inchange = snap() === s0; o.leer_glocken = glocken.length;
      o.belegen_normal = await tryM(() => U.belegen(uid, { maId: "ma-t1", name: "Test Person", von: "2099-11-01" }, "Test Admin"));
      // tag_haus_fehlt
      s0 = snap(); glocken.length = 0;
      o.tag_inconnu = await tryM(() => U.tagSetzen({ maId: null, name: "Test Person", datum: "2099-11-27", unterkunftId: "uk-test-gibt-es-nicht" }, "Test Einsatzleitung"));
      o.tag_magasin_inchange = snap() === s0; o.tag_glocken = glocken.length;
      o.tag_connu = await tryM(() => U.tagSetzen({ maId: null, name: "Test Person", datum: "2099-11-27", unterkunftId: uid }, "Test Einsatzleitung"));
      o.tag_vide = await tryM(() => U.tagSetzen({ maId: null, name: "Test Person", datum: "2099-11-28", unterkunftId: null }, "Test Einsatzleitung"));
      // d3_16
      reset(); await St.sSet(ABSCHLUSS_KEY, { "2026-11": { monat: "2026-11", status: "geschlossen", akteur: "Erfunden", am: "2026-12-03T09:00:00.000Z" } });
      await St.sSet(FUHRPARK_KEY, { fahrzeuge: [{ id: "kfz-e1" }], ereignisse: [{ id: "e1", fahrzeugId: "kfz-e1", art: "unfall", datum: "2026-11-12" }], kfzKosten: [{ id: "k1", fahrzeugId: "kfz-e1", art: "reparatur", betrag: 1, datum: "2026-11-12" }] });
      s0 = snap();
      o.fz_ereignis = await tryM(() => F.ereignisLoeschen({ id: "e1", grund: "Erfunden", rolle: "fuhrpark" }));
      o.fz_kosten = await tryM(() => F.kfzKostenLoeschen({ id: "k1", grund: "Erfunden", rolle: "fuhrpark" }));
      o.fz_magasin_inchange = snap() === s0;
      await St.sSet(ABSCHLUSS_KEY, {}); o.fz_mois_ouvert = await tryM(() => F.kfzKostenLoeschen({ id: "k1", grund: "Erfunden", rolle: "fuhrpark" }));
      out[modus] = o;
    }
    return out;
  }, { prod, KEYS });
  res[w] = { r, fehler }; await ctx.close();
}
fs.writeFileSync(OUT + "/g5.json", JSON.stringify(res, null, 1)); await browser.close(); await server.close(); process.exit(0);
