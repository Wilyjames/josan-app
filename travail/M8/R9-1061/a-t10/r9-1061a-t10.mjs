// R9 LOCAL n°1061-a sur la pile T10 (m8/pile-1123-t10) — carte prod g12 (1163) AUS / + glocke:erledigt_raeumt_1123 AN.
// node r9-1061a-t10.mjs <worktree> <sortie.json> <carte.json> — /?dev=dispo (Administrator), réseau coupé hors 127.0.0.1, 2560 et 390, noms inventés.
// NB : en local DEMO=true → la cloche vit au backend démo (notificationsBackend) ; même contrat de remplacement par id que glocke_senden.
const [W, OUT, CARTE] = process.argv.slice(2);
const fs = await import("node:fs");
const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const res = { carte: CARTE.split("/").pop() + " (" + Object.keys(prod).length + " clés)", blockiert: 0, netzSchreiben: [], modi: {} };
const KEY = "glocke:erledigt_raeumt_1123";
for (const [modus, karte] of [["AUS", prod], ["AN", { ...prod, [KEY]: "an" }]]) {
  for (const [w, h] of [[2560, 1080], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block", reducedMotion: "reduce" });
    const page = await ctx.newPage(); const fehler = [];
    page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 120)));
    page.on("request", (q) => { const m = q.method(); if (!["GET", "HEAD", "OPTIONS"].includes(m)) res.netzSchreiben.push(modus + "|" + w + " " + m + " " + q.url().slice(0, 90)); });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if ((u.hostname === "127.0.0.1" && u.port !== "9") || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); res.blockiert++; return r.abort(); });
    // espion d'écriture : chaque setItem du magasin local, avec sa clé
    await ctx.addInitScript(() => { const orig = Storage.prototype.setItem; window.__schreib = []; Storage.prototype.setItem = function (k, v) { if (window.__mess) window.__schreib.push(String(k)); return orig.call(this, k, v); }; });
    await page.goto(basis + "/?dev=dispo", { waitUntil: "domcontentloaded" });
    await page.getByText("Administrator", { exact: true }).first().click({ timeout: 180000 });
    await page.waitForSelector("[data-anker=schale-glocke-knopf]", { state: "attached", timeout: 120000 }); await page.waitForTimeout(2500);
    // la saat démo tourne sous l'acteur « Demo-Saat » (lib/demo/saatSitzung.js) et reprend l'acteur à chaque profil posé : on attend sa fin
    const saatMs = Date.now(); await page.waitForFunction(async () => { const V = await import("/src/lib/verlauf.js"); const a = V.verlaufAkteur(); return !a || a.name !== "Demo-Saat"; }, null, { timeout: 240000, polling: 500 });
    const saatWarten = Date.now() - saatMs;
    const r = await page.evaluate(async ({ karte, modus, KEY }) => {
      const bf = await import("/src/data/backendFlag.js"); bf._readFromFuerBank(karte);
      const NR = await import("/src/modules/notifications/repository.js"); const N = NR.notificationsRepository;
      const V = await import("/src/lib/verlauf.js"); const K = (await import("/src/modules/koordination/repository.js")).koordinationRepository;
      const KS = (await import("/src/modules/kraftstoff/repository.js")).kraftstoffRepository; const Lg = await import("/src/modules/kraftstoff/logic.js");
      const o = { backend: NR.notificationsBackend(), schalter: bf.schalterAn(KEY) === true };
      const liste = async (drole, typ, re) => (await N.list({ art: "dispo", drole })).filter((n) => n.typ === typ && !n.zurueckgezogen_am && (!re || new RegExp(re).test(`${n.titel || ""} ${n.text || ""}`)));
      const neu = (t) => K.todoSpeichern({ besitzerRolle: "einsatzleiter", titel: t, prioritaet: "wichtig", deadline: "2026-11-30T00:00:00.000Z", quelle: "zugewiesen", zugewiesenVon: "R9 Chefin" });
      const setze = (id, status) => K.todoStatus({ id, status, wer: "R9 Chefin", rolle: "chefin", grund: "R9 Test", nachweis: "R9 Nachweis" });
      window.__mess = true; window.__schreib.length = 0;
      // ---- 1. Aufgabe : un cas par statut, plus une autre Aufgabe ouverte
      V.setVerlaufAkteur({ name: "R9 Chefin", rolle: "Geschäftsführung" });
      o.aufgabe = {};
      for (const st of ["erledigt", "geprueft", "storniert", "verworfen"]) {
        const t = await neu("R9T10 Aufgabe " + st); const vor = (await liste("einsatzleiter", "aufgabe_zugewiesen", "R9T10 Aufgabe " + st)).length;
        let weg = "direkt";
        try { await setze(t.id, st); } catch (e) { weg = "refus direct (" + String(e.message).slice(0, 60) + ")"; }
        const ist = ((await K.uebersicht()).todos.find((x) => x.id === t.id) || {}).status;
        o.aufgabe[st] = { vorher: vor, nachher: (await liste("einsatzleiter", "aufgabe_zugewiesen", "R9T10 Aufgabe " + st)).length, statusIst: ist, weg };
      }
      await neu("R9T10 Aufgabe andere");
      o.aufgabe.andere = (await liste("einsatzleiter", "aufgabe_zugewiesen", "R9T10 Aufgabe andere")).length;
      // ---- 2. Balai : de VIEILLES cloches (posées sous AUS) — Aufgabe réglée / Aufgabe ouverte / Tankbelege sans id (un encore à prüfen)
      bf._readFromFuerBank(prod_ohne(karte, KEY));
      const alt1 = await neu("R9T10 Alt erledigt"); await setze(alt1.id, "erledigt"); await neu("R9T10 Alt offen");
      const ein = async (n) => { const a = await KS.einreichen({ maId: "ma-r9t10-" + n, name: "Testa Muster " + n, zielAdresse: "Teststadt", km: 50, betragGeschaetzt: 8 });
        await KS.annehmen({ anfrageId: a.id, betragFreigegeben: 7, notiz: "R9", bearbeiter: "Kraftstoff" });
        const tx = (await KS.uebersicht("ma-r9t10-" + n)).anfragen.find((x) => x.id === a.id).transaktion;
        await KS.belegEinreichen({ maId: "ma-r9t10-" + n, transaktionId: tx.id, dateiId: "f-r9t10-" + n, belegBetrag: 7 }); return { a: a.id, tx: tx.id }; };
      const b1 = await ein(1); const b2 = await ein(2);
      const k1 = Lg.nachPhasen((await KS.leitstand()).anfragen).beleg_erhalten.find((x) => x.id === b1.a); await KS.belegPruefen({ belegId: k1.beleg.id, bearbeiter: "Kraftstoff-Manager" });
      bf._readFromFuerBank(karte);
      const vorBesen = { altErledigt: (await liste("einsatzleiter", "aufgabe_zugewiesen", "R9T10 Alt erledigt")).length, altOffen: (await liste("einsatzleiter", "aufgabe_zugewiesen", "R9T10 Alt offen")).length, tankbelege: (await liste("kraftstoff", "tankbeleg_eingereicht", "7,00")).length };
      V.setVerlaufAkteur({ name: "R9 Master", drole: "master" });
      const A = await import("/src/modules/notifications/aufraeumen.js");
      const besen = async (drole) => { const t0 = Date.now(); while (((V.verlaufAkteur() || {}).name === "Demo-Saat") && Date.now() - t0 < 90000) await new Promise((r) => setTimeout(r, 250)); o.saatImGeste = (o.saatImGeste || 0) + (Date.now() - t0); const l = await N.list({ art: "dispo", drole }); V.setVerlaufAkteur({ name: "R9 Master", drole: "master" }); const r = await A.aufraeumenAusfuehren(l);   /* la saat démo remet l'acteur à « Demo-Saat » pendant tout await : l'acteur se pose juste avant la porte (contrôle synchrone) */ return { entfernt: r.entfernt.length, geprueft: r.geprueft, uebersprungen: r.uebersprungen, gescheitert: r.gescheitert, familien: r.familien }; };
      o.besen = { vorher: vorBesen }; try { o.besen.einsatzleiter = await besen("einsatzleiter"); o.besen.kraftstoff = await besen("kraftstoff"); } catch (e) { o.besen.fehler = String(e.message).slice(0, 160) + " | akteur=" + JSON.stringify(V.verlaufAkteur()); }
      o.besen.nachher = { altErledigt: (await liste("einsatzleiter", "aufgabe_zugewiesen", "R9T10 Alt erledigt")).length, altOffen: (await liste("einsatzleiter", "aufgabe_zugewiesen", "R9T10 Alt offen")).length, tankbelege: (await liste("kraftstoff", "tankbeleg_eingereicht", "7,00")).length };
      // le second Beleg est prüft → plus aucun ouvert dans la famille → le balai l'emporte (AN)
      const k2 = Lg.nachPhasen((await KS.leitstand()).anfragen).beleg_erhalten.find((x) => x.id === b2.a);
      bf._readFromFuerBank(prod_ohne(karte, KEY)); await KS.belegPruefen({ belegId: k2.beleg.id, bearbeiter: "Kraftstoff-Manager" }); bf._readFromFuerBank(karte);
      try { o.besen.familieLeer = await besen("kraftstoff"); } catch (e) { o.besen.familieLeer = { fehler: String(e.message).slice(0, 120) }; } o.besen.familieLeer.tankbelegeNachher = (await liste("kraftstoff", "tankbeleg_eingereicht", "7,00")).length;
      // ---- 3. R2 : la cloche est LUE, puis un NOUVEAU fait du même typ, même élément, même destinataire
      const b3 = await ein(3); const kraftstoff = { art: "dispo", drole: "kraftstoff" };
      await KS.belegErgaenzen({ transaktionId: b3.tx, dateiId: "f-r9t10-3b", belegBetrag: 8 }, "Testa Muster 3");
      const erste = (await liste("kraftstoff", "tankbeleg_ergaenzt", "Beleg jetzt 15,00")).concat(await liste("kraftstoff", "tankbeleg_ergaenzt")).filter((n, i, a) => a.findIndex((x) => x.id === n.id) === i);
      V.setVerlaufAkteur({ name: "R9 Kraftstoff", rolle: "Kraftstoff", drole: "kraftstoff" }); for (const n of erste) { try { await N.markGelesen(kraftstoff, n.id); } catch (e) { o.r2Fehler = "markGelesen: " + String(e.message).slice(0, 120); } }
      const lese = async () => (await liste("kraftstoff", "tankbeleg_ergaenzt")).map((n) => ({ id: String(n.id).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, "<uuid>").replace(/nx-\d+-[a-z0-9]+/, "nx-…"), text: n.text, gelesen: !!n.gelesen_am }));
      const vorZweit = await lese();
      await KS.belegErgaenzen({ transaktionId: b3.tx, dateiId: "f-r9t10-3c", belegBetrag: 9 }, "Testa Muster 3");
      o.r2 = { nachErstemGelesen: vorZweit, nachZweitem: await lese(), ungelesenKraftstoff: (await N.list(kraftstoff)).filter((n) => n.typ === "tankbeleg_ergaenzt" && !n.gelesen_am && !n.zurueckgezogen_am).length };
      window.__mess = false;
      o.schreibKeys = [...new Set(window.__schreib)].sort();
      return o;
      function prod_ohne(k, key) { const c = { ...k }; delete c[key]; return c; }
    }, { karte, modus, KEY });
    await page.waitForTimeout(1500);
    r.badge = await page.evaluate(() => { const b = document.querySelector("[data-anker=schale-glocke-knopf] .nbell-badge"); return b ? b.textContent.trim() : "0"; });
    r.fehler = [...new Set(fehler)].slice(0, 6); r.saatWartenMs = saatWarten;
    res.modi[modus + "|" + w] = r; await ctx.close();
  }
}
fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); console.log("OK blockiert=" + res.blockiert + " netzSchreiben=" + res.netzSchreiben.length);
await browser.close(); await server.close(); process.exit(0);
