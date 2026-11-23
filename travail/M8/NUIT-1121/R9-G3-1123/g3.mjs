const W = process.argv[2], OUT = process.argv[3], CARTE = process.argv[4];
const fs = await import("node:fs");
const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const KEYS = ["fuhrpark:abzug_glocke_zurueck_1121","lohn:abrechnung_loeschen_glocke_1121","ma:lohn_neu_marke_1121","verwaltung:einsatzfreigabe_glocke_1121","zeit:checkin_korrektur_glocke_1121","ma:stunden_nach_fiche_1121","zeit:ist_bestreiten_1121","zeitbefund:anwesen_folgt_person_1121"];
const an = { ...prod }; for (const k of KEYS) an[k] = "an";
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const res = { blockiert: 0, modi: {} };
for (const [modus, karte] of [["AUS", prod], ["AN", an]]) {
  for (const [w, h] of [[2560, 1080], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
    const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 120)));
    page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 120)); });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); res.blockiert++; return r.abort(); });
    await page.goto(basis + "/?demo"); await page.waitForTimeout(3000);
    const r = await page.evaluate(async (karte) => {
      const bf = await import("/src/data/backendFlag.js"); bf._readFromFuerBank(karte);
      const o = {};
      const spy = () => { const s = { calls: [] }; s.zurueckziehenAlle = (ids) => { s.calls.push(["zurueckziehenAlle", ids]); return Promise.resolve(); }; s.sende = (m) => { s.calls.push(["sende", m]); return Promise.resolve(); }; s.zurueckziehen = (id) => { s.calls.push(["zurueckziehen", id]); return Promise.resolve(); }; return s; };
      const tick = () => new Promise((r) => setTimeout(r, 50));
      // 502
      const L = await import("/src/modules/lohn/abrechnungGlocke.js"); let s = spy();
      L.lohnAbrechnungGlockeAus(s, { maId: "ma-test-1", monat: "2026-10", fileId: "f-test" }); await tick();
      o.k502 = { an: L.abrechnungLoeschenGlockeAn(), calls: s.calls };
      // 504
      const N = await import("/src/modules/ma-profil/lohnNeuMarke.js");
      const gl = [{ typ: "lohn_abrechnung", id: "lohn:ma-test-1:2026-09:f-alt", gelesen_am: null }];
      o.k504 = { an: N.lohnNeuMarkeAn(), typen: N.profilGlockenTypen(), neuAelter: N.lohnNeuFuer(gl, { monat: "2026-09", fileId: "f-alt" }, 1, false, "ma-test-1"), neuJuengste: N.lohnNeuFuer(gl, { monat: "2026-10", fileId: "f-neu" }, 0, true, "ma-test-1") };
      // 520
      const E = await import("/src/modules/verwaltung/einsatzFreigabeGlocke.js"); s = spy();
      E.freigabeGlockenRaeumen(s, "antrag-test-7", "zurueckziehen"); E.freigabeGlockenRaeumen(s, "antrag-test-7", "entscheiden"); await tick();
      o.k520 = { an: E.einsatzFreigabeGlockeAn(), calls: s.calls };
      // 521
      const C = await import("/src/modules/dispoteam/komm/checkinKorrekturGlocke.js"); s = spy();
      C.checkinKorrekturGlocke("ma-test-2", { korrektur: "k-test-1", feld: "vorOrt", neu: "2026-11-10T07:15:00Z", alt: "2026-11-10T06:50:00Z" }, { ergebnis: "uebernommen", neu: true }, s); await tick();
      const m = C.checkinKorrekturMeldung("ma-test-2", { korrektur: "k-test-1", feld: "vorOrt", neu: "2026-11-10T07:15:00Z" });
      o.k521 = { an: C.checkinKorrekturGlockeAn(), calls: s.calls.length, typ: s.calls[0] && s.calls[0][1].typ, text: m && m.text, uhrzeitImText: /\d{1,2}:\d{2}/.test(m ? m.titel + m.text : ""), betragImText: /€|\d+[,.]\d{2}/.test(m ? m.text : "") };
      // 481 : la porte n'exporte pas le garde ; on lit la carte comme lui
      const SK = await import("/src/lib/schalterKarte.js"); o.k481 = { an: SK.schalterAn("fuhrpark:abzug_glocke_zurueck_1121") === true };
      // 508 : 3 MA fictifs, deux homonymes
      const H = await import("/src/modules/maDesign2/stunden/stundenNachFiche.js");
      const ma = [{ id: "m-t1", name: "Testa Muster" }, { id: "m-t2", name: "Testa Muster" }, { id: "m-t3", name: "Probe Beispiel" }];
      const sch = [{ maId: "m-t1", name: "Testa Muster", h: 8 }, { maId: "m-t1", name: "Testa Muster", h: 6.5 }, { maId: "m-t2", name: "Testa Muster", h: 4 }, { maId: "m-t3", name: "Probe Beispiel", h: 7.25 }, { maId: "m-t3", name: "Probe Beispiel", h: 3 }];
      const paie = (id) => sch.filter((e) => e.maId === id).reduce((a, e) => a + e.h, 0);   // la paie compte par la fiche (maId)
      const ecran = (x) => sch.filter((e) => H.stundenSchichtGehoert(e, x.name, H.stundenNachFicheAn() ? x.id : null)).reduce((a, e) => a + e.h, 0);
      const sd = { mitarbeiter: ma };
      o.k508 = { an: H.stundenNachFicheAn(), zeilen: ma.map((x) => ({ id: x.id, ecran: ecran(x), paie: paie(x.id), fiche: (H.stundenFiche(sd, x.name, H.stundenNachFicheAn() ? x.id : null) || {}).id })) };
      // 522
      const Z = await import("/src/modules/zeitMeldung/logic.js"); const A = await import("/src/modules/antraege/logic.js");
      const befund = { istFuer: () => ({ von: "07:00", bis: "15:00", quelle: { wer: "Sakra Fiktiv", kanal: "sakra" } }) };
      o.k522 = { an: Z.istBestreitenAn(), fremd: Z.fremdFuerZeile({ e: { id: "x" }, geplant: false }, befund, "Testa Muster"), fremdGeplant: Z.fremdFuerZeile({ e: { id: "x" }, geplant: true }, befund, "Testa Muster"),
        adressen: A.antragGlockeAuch("reklamation", { glockeAuch: ["ma:sakra-t1", "dispo:einsatzleiter", "ma:dritte", "lohn:alle"] }), adressenAndererTyp: A.antragGlockeAuch("urlaub", { glockeAuch: ["ma:sakra-t1"] }), adressenFremd: A.antragGlockeAuch("reklamation", { glockeAuch: ["lohn:alle", "x:y"] }) };
      // 523
      const ZB = await import("/src/modules/zeitbefund/adapter.js");
      const alt = { status: "anwesend", maId: "m-t1", name: "Testa Muster" }, neuOcc = { maId: "m-t3", name: "Probe Beispiel" }, altOcc = { maId: "m-t1", name: "Testa Muster" };
      o.k523 = { an: ZB.anwesenGehoertZu(alt, altOcc) !== ZB.anwesenGehoertZu(alt, neuOcc), fuerAlten: ZB.anwesenGehoertZu(alt, altOcc), fuerNeuen: ZB.anwesenGehoertZu(alt, neuOcc), nurName: ZB.anwesenGehoertZu({ status: "anwesend", name: "Testa Muster" }, neuOcc), nackt: ZB.anwesenGehoertZu("anwesend", neuOcc), ohneNameEintrag: ZB.anwesenGehoertZu({ status: "anwesend" }, neuOcc) };
      return o;
    }, karte);
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${OUT}/G3-${modus}-${w}.png` });
    res.modi[modus + "-" + w] = { r, fehler: [...new Set(fehler)].slice(0, 6) };
    await ctx.close();
  }
}
fs.writeFileSync(OUT + "/g3.json", JSON.stringify(res, null, 1)); console.log("OK blockiert=" + res.blockiert);
await browser.close(); await server.close(); process.exit(0);
