// R9 LOCAL n°1061-a — la cloche baisse quand l'élément devient erledigt, sans rechargement. AUS (carte prod g8) / AN (+ glocke:erledigt_raeumt_1123).
// node r9-1061a.mjs <worktree> <sortie.json> <carte.json>   — noms inventés, réseau coupé hors 127.0.0.1, 2560×1080 et 390×844, dsf 1.
const [W, OUT, CARTE] = process.argv.slice(2);
const fs = await import("node:fs");
const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const res = { blockiert: 0, schreibenNetz: [], modi: {} };
const lokal = { ...prod }; delete lokal["notifications"]; delete lokal["notifications:kv"];   // A : la cloche reste au magasin local (aucun serveur ici) — tout le reste de la carte prod tel quel
res.karteA = "carte prod g8 (" + Object.keys(prod).length + " clés) moins notifications/notifications:kv";
for (const [modus, karte] of [["AUS", lokal], ["AN", { ...lokal, "glocke:erledigt_raeumt_1123": "an" }]]) {
  for (const [w, h] of [[2560, 1080], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block", reducedMotion: "reduce" });
    const page = await ctx.newPage(); const fehler = [];
    page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 120)));
    page.on("request", (q) => { const m = q.method(); if (!["GET", "HEAD", "OPTIONS"].includes(m)) res.schreibenNetz.push(modus + " " + m + " " + q.url().slice(0, 80)); });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if ((u.hostname === "127.0.0.1" && u.port !== "9") || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); res.blockiert++; return r.abort(); });
    await page.goto(basis + "/?dev=dispo", { waitUntil: "domcontentloaded" });
    await page.getByText("Administrator", { exact: true }).first().click({ timeout: 180000 });
    await page.waitForSelector("[data-anker=schale-glocke-knopf]", { state: "attached", timeout: 120000 }); await page.waitForTimeout(2500);
    await page.evaluate(async (k) => { const bf = await import("/src/data/backendFlag.js"); bf._readFromFuerBank(k); window.__r9 = {}; }, karte);
    const badge = () => page.evaluate(() => { const b = document.querySelector("[data-anker=schale-glocke-knopf] .nbell-badge"); return b ? b.textContent.trim() : "0"; });
    // le badge suit-il, sans rechargement ? on attend au plus 25 s (la relecture de la cloche, 20 s, hooks.js — lot 1061-b)
    const badgeNach = async (vorher) => { const t0 = Date.now(); while (Date.now() - t0 < 25000) { const b = await badge(); if (b !== vorher) return { badge: b, ms: Date.now() - t0 }; await page.waitForTimeout(500); } return { badge: await badge(), ms: null }; };
    const FAM = ["aufgabe", "ln", "tankbeleg", "unterkunft", "statistik", "lohn"];
    const r = { familien: {} };
    for (const fam of FAM) {
      // 1) l'élément naît (sa cloche part) ; 2) un AUTRE élément de la même famille ; 3) le premier devient erledigt.
      const vor = await page.evaluate(async (fam) => {
        const N = (await import("/src/modules/notifications/repository.js")).notificationsRepository;
        const V = await import("/src/lib/verlauf.js");
        const zaehle = async (drole, typ, re) => (await N.list({ art: "dispo", drole })).filter((n) => n.typ === typ && !n.zurueckgezogen_am && (!re || new RegExp(re).test(`${n.titel || ""} ${n.text || ""}`))).length;
        const s = window.__r9[fam] = {};
        if (fam === "aufgabe") {
          V.setVerlaufAkteur({ name: "R9 Chefin", rolle: "Geschäftsführung" });
          const K = (await import("/src/modules/koordination/repository.js")).koordinationRepository;
          const neu = (t) => K.todoSpeichern({ besitzerRolle: "einsatzleiter", titel: t, prioritaet: "wichtig", deadline: "2026-11-30T00:00:00.000Z", quelle: "zugewiesen", zugewiesenVon: "R9 Chefin" });
          s.a = (await neu("R9-1061 Aufgabe A")).id; await neu("R9-1061 Aufgabe B");
          s.mess = ["einsatzleiter", "aufgabe_zugewiesen", "R9-1061 Aufgabe A"]; s.anderes = ["einsatzleiter", "aufgabe_zugewiesen", "R9-1061 Aufgabe B"];
        } else if (fam === "ln") {
          const L = (await import("/src/modules/ln/klaerung.js")).klaerungRepository;
          const f = (tag) => L.fragen({ ref: { weekTag: "23.11-29.11.26", bi: 0, tag }, baustelle: `R9-1061-BAU-${tag}`, frage: "Nacht?" }, "LN-Management");
          s.k = (await f(1)).id; await f(2);
          s.mess = ["einsatzleiter", "ln_klaerung", "Klärung zur Schicht R9-1061-BAU-1"]; s.anderes = ["einsatzleiter", "ln_klaerung", "Klärung zur Schicht R9-1061-BAU-2"];
        } else if (fam === "tankbeleg") {
          const KS = (await import("/src/modules/kraftstoff/repository.js")).kraftstoffRepository;
          const ein = async (n) => { const a = await KS.einreichen({ maId: "ma-r9-1061-" + n, name: "Testa Muster " + n, zielAdresse: "Teststadt", km: 50, betragGeschaetzt: 8 });
            await KS.annehmen({ anfrageId: a.id, betragFreigegeben: 7, notiz: "R9", bearbeiter: "Kraftstoff" });
            const tx = (await KS.uebersicht("ma-r9-1061-" + n)).anfragen.find((x) => x.id === a.id).transaktion;
            await KS.belegEinreichen({ maId: "ma-r9-1061-" + n, transaktionId: tx.id, dateiId: "f-r9-" + n, belegBetrag: 7 }); return a.id; };
          s.a = await ein(1); await ein(2);
          s.mess = ["kraftstoff", "tankbeleg_eingereicht", "7,00"]; s.anderes = null;
        } else if (fam === "unterkunft") {
          V.setVerlaufAkteur({ name: "R9", rolle: "Unterkunft" });
          const U = await import("/src/modules/unterkunft/repository.js");
          const u = await U.unterkunftRepository.anlegen({ name: "R9-1061 Haus", adresse: "Teststr. 9", plaetze: 6, kostenMonat: 900 }, "R9");
          s.z = (await U.unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id, baustelle: "R9-1061-B1", von: "2026-11-01", geplant: 2 }, "R9")).id;
          await U.unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id, baustelle: "R9-1061-B2", von: "2026-11-01", geplant: 2 }, "R9");
          await (await import("/src/modules/unterkunft/glockenReihe.js"))._ukGlockenRuhe();
          s.mess = ["unterkunft", "unterkunft_zuordnung_geaendert", "R9-1061-B1"]; s.anderes = ["unterkunft", "unterkunft_zuordnung_geaendert", "R9-1061-B2"];
        } else if (fam === "statistik") {
          V.setVerlaufAkteur({ name: "R9", rolle: "Statistiker", drole: "statistiker" });
          const B = await import("/src/modules/statistik/befunde.js");
          const bf = (t) => B.befundRepository.befundAnlegen({ baustelle: "R9-1061-NORD", titel: t, beschreibung: "x", besitzerRolle: "verwaltung", frist: "2026-12-10", nachweis: "Eine Position storniert.", betrag: 100, vorherWert: -200, monat: "2026-11", belege: [{ art: "kostenposition", id: "KP-" + t }], ursacheArt: "bestaetigt" }, "R9");
          s.b = (await bf("A1061")).id; await bf("B1061"); await B._befundGlockenRuhe();
          s.mess = ["verwaltung", "statistik_befund", "Befund R9-1061-NORD: A1061"]; s.anderes = ["verwaltung", "statistik_befund", "Befund R9-1061-NORD: B1061"];
        } else if (fam === "lohn") {
          V.setVerlaufAkteur({ name: "R9 Lohn", rolle: "Lohn", drole: "lohn" });
          const LK = (await import("/src/modules/lohn/klaerung.js")).lohnKlaerungRepository;
          const an = (n) => LK.anlegen({ name: n, monat: "2026-11", schicht: "Teststadt · 2026-11-12", grund: "R9 ohne Nachweis" }, "Lohnbüro");
          s.f = (await an("Testa Muster")).id; const g = await an("Probe Beispiel");
          await LK.fragen(s.f, "Nachweis?", "Lohnbüro"); await LK.fragen(g.id, "Nachweis?", "Lohnbüro");
          s.mess = ["einsatzleiter", "lohn_klaerung", "Testa Muster"]; s.anderes = ["einsatzleiter", "lohn_klaerung", "Probe Beispiel"];
        }
        return { element: await zaehle(...s.mess), anderes: s.anderes ? await zaehle(...s.anderes) : null };
      }, fam);
      await page.waitForTimeout(1500); const badgeVor = await badge();
      // 3) le geste « erledigt »
      const nach = await page.evaluate(async (fam) => {
        const N = (await import("/src/modules/notifications/repository.js")).notificationsRepository;
        const zaehle = async (drole, typ, re) => (await N.list({ art: "dispo", drole })).filter((n) => n.typ === typ && !n.zurueckgezogen_am && (!re || new RegExp(re).test(`${n.titel || ""} ${n.text || ""}`))).length;
        const s = window.__r9[fam]; let geste = "";
        if (fam === "aufgabe") { await (await import("/src/modules/koordination/repository.js")).koordinationRepository.todoStatus({ id: s.a, status: "erledigt", wer: "Einsatzleitung", rolle: "einsatzleiter" }); geste = "todoStatus erledigt"; }
        if (fam === "ln") { const L = (await import("/src/modules/ln/klaerung.js")).klaerungRepository; await L.antworten(s.k, "Ja.", "Einsatzleitung"); geste = "antworten"; }
        if (fam === "tankbeleg") { const KS = (await import("/src/modules/kraftstoff/repository.js")).kraftstoffRepository; const Lg = await import("/src/modules/kraftstoff/logic.js");
          const k = Lg.nachPhasen((await KS.leitstand()).anfragen).beleg_erhalten.find((x) => x.id === s.a); await KS.belegPruefen({ belegId: k.beleg.id, bearbeiter: "Kraftstoff-Manager" }); geste = "belegPruefen"; }
        if (fam === "unterkunft") { const U = await import("/src/modules/unterkunft/repository.js"); await U.unterkunftZuordnungRepository.beenden(s.z, "2026-11-20", "R9", "Bauphase vorbei"); await (await import("/src/modules/unterkunft/glockenReihe.js"))._ukGlockenRuhe(); geste = "Zuordnung beenden"; }
        if (fam === "statistik") { const B = await import("/src/modules/statistik/befunde.js"); await B.befundRepository.befundAbschliessen({ id: s.b, nachherWert: 0, grund: "korrigiert", akteur: "R9" }); await B._befundGlockenRuhe(); geste = "befundAbschliessen"; }
        if (fam === "lohn") { const LK = (await import("/src/modules/lohn/klaerung.js")).lohnKlaerungRepository; await LK.antworten(s.f, "Ja.", "Einsatzleitung"); geste = "antworten"; }
        return { geste, element: await zaehle(...s.mess), anderes: s.anderes ? await zaehle(...s.anderes) : null };
      }, fam);
      const b = await badgeNach(badgeVor);
      r.familien[fam] = { geste: nach.geste, elementVorher: vor.element, elementNachher: nach.element, anderesVorher: vor.anderes, anderesNachher: nach.anderes, badgeVorher: badgeVor, badgeNachher: b.badge, badgeMs: b.ms };
    }
    r.fehler = [...new Set(fehler)].slice(0, 6);
    res.modi[modus + "|" + w] = r;
    await ctx.close();
  }
}
res.B = "retiré : en local DEMO=true force le backend demo (notificationsBackend), le chemin prod ohneKvMeldung ne se joue pas au navigateur — couvert au banc (tables + kv aus, rpc simulé)";
fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); console.log("OK blockiert=" + res.blockiert + " schreibenNetz=" + res.schreibenNetz.length);
await browser.close(); await server.close(); process.exit(0);
