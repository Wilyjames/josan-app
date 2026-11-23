const W = process.argv[2], OUT = process.argv[3], CARTE = process.argv[4];
const fs = await import("node:fs"); const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const G = "urlaub:op_gedaechtnis_1122";
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const res = { blockiert: 0, nonGetWrites: 0, prodHatG: G in prod, prodOpIdEinmal: prod["urlaub:op_id_einmal"] };
for (const [w, h] of [[2560, 1080], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 140)));
  await page.route("**/*", (r) => { const q = r.request(), u = new URL(q.url()); if (q.method() !== "GET") res.nonGetWrites++; if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); res.blockiert++; return r.abort(); });
  await page.goto(basis + "/?demo"); await page.waitForTimeout(2500);
  const r = await page.evaluate(async ({ prod, G }) => {
    const st = await import("/src/lib/storage.js"); const bf = await import("/src/data/backendFlag.js");
    const { verwaltungRepository: R, VERWALTUNG_KEY } = await import("/src/modules/verwaltung/repository.js");
    const MA = "r9-ma-fiktiv", QUI = "R9 · Verwaltung fictive";
    const konto = async () => (((await st.sGet(VERWALTUNG_KEY, null)) || {}).urlaubKonto || {})[MA] || null;
    const sp = (k) => R.urlaubSpeichern(MA, { ...k }, QUI);
    const envoi = (k, von, nach, opId, mitNr = true) => ({ anspruch: 24, genommen: nach, uebertrag: 0, jahr: 2026, basis: { anspruch: 24, genommen: von, uebertrag: 0, ...(mitNr ? { opsNr: +k.urlaubOpsNr || 0 } : {}) }, ...(opId ? { opId } : {}) });
    const nNeue = async (n, g, p) => { for (let i = 0; i < n; i++) { const z = g === 2 ? 3 : 2; await sp(envoi(await konto(), g, z, p + i)); g = z; } return g; };
    const versuch = async (k) => { try { await sp(k); return "OK"; } catch (e) { return "REFUS: " + String(e && e.message).slice(0, 80); } };
    const frisch = async (karte) => { for (const k of Object.keys(st.MEM)) delete st.MEM[k]; st.setDemo(true); bf._readFromFuerBank(karte); await sp({ anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }); };
    const out = {};
    for (const [modus, karte] of [["AUS", { ...prod }], ["AN", { ...prod, [G]: "an" }]]) {
      const o = {};
      // 1 · normal : un envoi frais
      await frisch(karte); let k0 = await konto(); o.normal = await versuch(envoi(k0, 0, 2, "tok-n")); k0 = await konto();
      o.normal_solde = { anspruch: k0.anspruch, genommen: k0.genommen, uebertrag: k0.uebertrag }; o.normal_opsNr = k0.urlaubOpsNr ?? null;
      // 2 · rejeu ancien avec numéro après 21 opérations
      await frisch(karte); const A = envoi(await konto(), 0, 2, "tok-a"); await sp(A); await nNeue(21, 2, "n");
      const avant = (await konto()).genommen; o.rejeu = await versuch(A); o.rejeu_genommen = { avant, apres: (await konto()).genommen }; o.rejeu_opsNr = (await konto()).urlaubOpsNr ?? null;
      // 3 · rejeu sans numéro (écran d'avant), mémoire pleine
      await frisch(karte); const B = envoi(await konto(), 0, 2, "tok-b", false); await sp(B); await nNeue(21, 2, "m");
      const av2 = (await konto()).genommen; o.ohneNr = await versuch(B); o.ohneNr_genommen = { avant: av2, apres: (await konto()).genommen };
      // 4 · borne : envoi neuf préparé avant 20 opérations → appliqué
      await frisch(karte); const C = envoi(await konto(), 0, 2, "tok-c"); await nNeue(20, 0, "b"); o.borne20 = await versuch({ ...C, basis: { ...C.basis, genommen: (await konto()).genommen } });
      // 5 · 33 envois normaux : solde final
      await frisch(karte); await nNeue(33, 0, "s"); const k5 = await konto(); o.serie33 = { genommen: k5.genommen, ops: (k5.urlaubOps || []).length };
      out[modus] = o;
    }
    return out;
  }, { prod, G });
  res[w] = { r, fehler };
  await ctx.close();
}
fs.writeFileSync(OUT + "/g4-1008.json", JSON.stringify(res, null, 1)); await browser.close(); await server.close(); process.exit(0);
