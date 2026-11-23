// R9 LOCAL n°1057 — 4 clés, carte prod (AUS) puis prod + clé "an" (AN). Données inventées. Magasin en mémoire (setDemo/MEM).
const W = process.argv[2], OUT = process.argv[3], CARTE = process.argv[4];
const fs = await import("node:fs"); const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const KEYS = { o1: "unterkunft:zwei_klicks_ein_eintrag_1123", o4: "ui:material_woche_verbrauch_1119", o5: "demo:werksreset_uk_probleme_1122", o2: "ma:sakra_aushang_maid_1122" };
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const res = { base: "007d46ec30", carteCles: Object.keys(prod).length, prodHat: Object.fromEntries(Object.entries(KEYS).map(([o, k]) => [o, k in prod])), prealable_o2_sakra_maid_1121: prod["ma:sakra_maid_1121"], blockiert: 0, nonGet: [] };
for (const [w, h] of [[2560, 1080], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 140)));
  await page.route("**/*", (r) => { const q = r.request(), u = new URL(q.url()); if (q.method() !== "GET") res.nonGet.push(q.method() + " " + u.pathname); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); res.blockiert++; return r.abort(); });
  await page.goto(basis + "/?demo"); await page.waitForTimeout(2500);
  const r = await page.evaluate(async ({ prod, KEYS, APPTXT }) => {
    const St = await import("/src/lib/storage.js"); const bf = await import("/src/data/backendFlag.js");
    const V = await import("/src/lib/verlauf.js"); const N = await import("/src/modules/notifications/repository.js");
    const glocken = []; const NR = N.notificationsRepository || N.default;
    for (const m of ["sende", "senden", "zurueckziehen", "zurueckziehenAlle"]) if (NR && typeof NR[m] === "function") NR[m] = async () => { glocken.push(m); return null; };
    V.setVerlaufAkteur && V.setVerlaufAkteur({ name: "Test Einsatzleitung", rolle: "einsatzleiter" });
    const reset = () => { for (const k of Object.keys(St.MEM)) delete St.MEM[k]; St.setDemo(true); };
    const tryM = async (fn) => { try { return { ok: true, v: await fn() }; } catch (e) { return { ok: false, msg: String(e && e.message).slice(0, 120) }; } };
    const APP = APPTXT.split("\n");
    const out = {};
    for (const modus of ["AUS", "AN"]) {
      const O = {}; out[modus] = O;
      const karteFuer = (k) => modus === "AUS" ? { ...prod } : { ...prod, [k]: "an" };

      // ---------- o1 unterkunft:zwei_klicks_ein_eintrag_1123 ----------
      { bf._readFromFuerBank(karteFuer(KEYS.o1)); reset(); glocken.length = 0;
        const { unterkunftRepository: U, UNTERKUNFT_KEY } = await import("/src/modules/unterkunft/repository.js");
        const ZK = await import("/src/modules/unterkunft/zweiKlicks.js");
        await U.anlegen({ name: "Testhaus Ost", adresse: "Probeweg 3", plaetze: 4, kostenMonat: 800, betten: ["B1", "B2"] }, "Test Admin");
        const uid = ((await U.liste()) || [])[0]?.id;
        const hol = async () => ((await U.liste()) || []).find((x) => x.id === uid) || {};
        const occ = { maId: "ma-t1", name: "Testa Muster", von: "2099-11-01", bis: "2099-11-30", bett: "B1" };
        const b1 = await tryM(() => U.belegen(uid, { ...occ }, "Test Admin"));
        const b2 = await tryM(() => U.belegen(uid, { ...occ }, "Test Admin"));   // double clic SANS clef
        const nachDoppel = (await hol()).belegungen.length;
        const b3 = await tryM(() => U.belegen(uid, { ...occ, clientRequestId: "k-a" }, "Test Admin"));
        const b4 = await tryM(() => U.belegen(uid, { ...occ, clientRequestId: "k-b" }, "Test Admin"));   // deux clefs différentes
        const b5 = await tryM(() => U.belegen(uid, { ...occ, clientRequestId: "k-a" }, "Test Admin"));   // clef déjà vue
        const b6 = await tryM(() => U.belegen(uid, { ...occ, bett: "B2" }, "Test Admin"));   // une différence
        const belegungen = (await hol()).belegungen.length;
        const pay = { monat: "2099-11", betrag: 400, bezahltAm: "2099-11-05", notiz: "Miete" };
        const z1 = await tryM(() => U.zahlungErfassen(uid, { ...pay }, "Test Admin"));
        const z2 = await tryM(() => U.zahlungErfassen(uid, { ...pay }, "Test Admin"));
        const zNachDoppel = (await hol()).zahlungen.length;
        const z3 = await tryM(() => U.zahlungErfassen(uid, { ...pay, clientRequestId: "p-a" }, "Test Admin"));
        const z4 = await tryM(() => U.zahlungErfassen(uid, { ...pay, clientRequestId: "p-b" }, "Test Admin"));
        const z5 = await tryM(() => U.zahlungErfassen(uid, { ...pay, notiz: "Miete 2" }, "Test Admin"));
        const u = await hol(); const summe = (u.zahlungen || []).reduce((a, z) => a + (+z.betrag || 0), 0);
        O.o1 = { schalter: ZK.zweiKlicksAn(), belegen_doppel_sans_clef: nachDoppel, b2_doppelt: !!(b2.v && (b2.v.doppelt || (b2.v.belegung && b2.v.belegung.doppelt))), belegungen_total: belegungen,
          belegen_ok: [b1, b2, b3, b4, b5, b6].map((x) => x.ok), zahlung_doppel_sans_clef: zNachDoppel, zahlungen_total: (u.zahlungen || []).length, zahlungen_summe: summe, zahlung_ok: [z1, z2, z3, z4, z5].map((x) => x.ok), glocken: glocken.length };
      }

      // ---------- o5 demo:werksreset_uk_probleme_1122 ----------
      { bf._readFromFuerBank(karteFuer(KEYS.o5)); reset();
        const G = await import("/src/modules/demo/global.js");
        const FALL = { probleme: [{ id: "up-t1", maId: "ma-t9", von: "Probe Person", text: "Heizung kalt", status: "offen" }] };
        await St.sSet("state:unterkunft_probleme", FALL);
        await St.sSet("state:fahrgemeinschaft_probleme", { probleme: [{ id: "fp-t1" }] });
        const lohnKeys = ["lohn:test_sentinelle_a", "lohn:test_sentinelle_b"];
        for (const k of lohnKeys) await St.sSet(k, { sentinelle: k });
        const liste = G.komplettLeerenListe();
        const r = await tryM(() => G.werksReset("Test Admin", "master", "R9 1057 en mémoire"));
        const lohnApres = {}; for (const k of lohnKeys) lohnApres[k] = JSON.stringify(await St.sGet(k, null));
        const backup = await St.sGet(G.WERKSRESET_BACKUP_KEY, null);
        O.o5 = { ok: r.ok, msg: r.msg, listeLen: liste.length, exportLen: G.KOMPLETT_LEEREN.length, listeHatUk: liste.includes("state:unterkunft_probleme"),
          deltaListe: liste.filter((k) => !G.KOMPLETT_LEEREN.includes(k)), lohnDansDelta: liste.filter((k) => !G.KOMPLETT_LEEREN.includes(k)).filter((k) => /^lohn:/.test(k)),
          lohnDansListe: liste.filter((k) => /^lohn:/.test(k)),
          ukApres: JSON.stringify(await St.sGet("state:unterkunft_probleme", null)), fgApres: JSON.stringify(await St.sGet("state:fahrgemeinschaft_probleme", null)),
          lohnSentinellesApres: lohnApres, backupPorteUk: !!(backup && backup.keys && JSON.stringify(backup.keys["state:unterkunft_probleme"]) === JSON.stringify(FALL)) };
        reset();
      }

      // ---------- o2 ma:sakra_aushang_maid_1122 ----------
      { bf._readFromFuerBank(karteFuer(KEYS.o2));
        const M = await import("/src/modules/maHeute/sakraAushangMaId.js"); const L = await import("/src/modules/ln/logic.js"); const SR = await import("/src/lib/sakraMaId.js");
        const NAME = "Testa Muster"; const leer = () => Array.from({ length: 7 }, () => ({}));
        const t = leer(); t[0] = { uhrzeit: "07:00-16:00", kunde: "Kunde Erfunden" }; const ti = leer().map(() => ""); ti[0] = "Baustelle Nord";
        const pd = (p) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === 0 ? p : {})) });
        const data = { weeks: [{ tag: "23.11-29.11.26", monday: new Date("2026-11-23T00:00:00.000Z").toISOString(), blocks: [{ titles: ti, days: t,
          pers: [pd({ gemeldet: NAME, maId: "ma-a", funktion: "150 SA" }), pd({ gemeldet: NAME, maId: "ma-b", funktion: "100 SI" }), pd({ gemeldet: "Probe Dritte", maId: "ma-c", funktion: "100 SI" })] }] }],
          stammdaten: { mitarbeiter: [{ id: "ma-a", name: NAME }, { id: "ma-b", name: NAME }, { id: "ma-c", name: "Probe Dritte" }] } };
        // l'expression RÉELLE d'App.jsx (3 lecteurs), jouée avec les vrais modules
        const NEU = "(sakraAushangMaIdAn()?istSakraRolle(data,name,me&&me.id):istSakra(data,name))";
        const app = APP.join("\n"); const nLecteurs = app.split(NEU).length - 1;
        const f = new Function("sakraAushangMaIdAn", "istSakraRolle", "istSakra", "data", "name", "me", "return " + NEU);
        const app3 = (id, name) => f(M.sakraAushangMaIdAn, SR.istSakraRolle, L.istSakra, data, name, { id });
        O.o2 = { schalter: M.sakraAushangMaIdAn(), sakraMaid1121: SR.sakraMaIdAn(), lecteursAppJsx: nLecteurs,
          A_vraiSakra: M.sakraAushangIstSakra(data, NAME, "ma-a"), B_homonyme: M.sakraAushangIstSakra(data, NAME, "ma-b"), C_autre: M.sakraAushangIstSakra(data, "Probe Dritte", "ma-c"),
          app_A: app3("ma-a", NAME), app_B: app3("ma-b", NAME), app_C: app3("ma-c", "Probe Dritte"), prodNom_B: L.istSakra(data, NAME) };
      }

      // ---------- o4 ui:material_woche_verbrauch_1119 ----------
      { bf._readFromFuerBank(karteFuer(KEYS.o4));
        const ML = await import("/src/modules/material/logic.js"); const MN = await import("/src/modules/material/materialName.js"); const BL = await import("/src/modules/material/bestandslage.js"); const F = await import("/src/lib/format.js");
        const heuteTag = new Date().toISOString().slice(0, 10); const tagMinus = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
        const pv = (o) => ({ wi: 0, bi: 0, mi: 0, tag: "2026-W48", monday: "23.11.2026", baustelle: "BS Nord", dtag: 0, name: "Kegel", menge: 10, einheit: "Stück", status: "auf Baustelle", dayStatus: "", artikelId: "k1", ...o });
        const PLAN = [pv({ dtag: 4, date: new Date(tagMinus(1)) }), pv({ dtag: 3, date: new Date(tagMinus(2)) }), pv({ dtag: 2, date: new Date(tagMinus(3)), baustelle: "BS Süd", menge: 4 }),
          pv({ dtag: 2, date: new Date(tagMinus(3)), mi: 1, name: "Bake", artikelId: "b1", menge: 2, status: "defekt" }), pv({ dtag: 1, date: new Date(tagMinus(4)), dayStatus: "Storniert", status: "geplant" }),
          pv({ dtag: 1, date: new Date(tagMinus(4)), baustelle: "BS Süd", menge: 4 }), pv({ dtag: 0, date: new Date(tagMinus(5)) }),
          pv({ tag: "2026-W47", wi: 1, dtag: 2, date: new Date(tagMinus(10)), dayStatus: "Storniert", status: "geplant" }), pv({ tag: "2026-W47", wi: 1, dtag: 1, date: new Date(tagMinus(11)), dayStatus: "Storniert", status: "geplant", name: "Bake", artikelId: "b1" })];
        const INV = [{ id: "k1", name: "Kegel", bestand: 200, verfuegbar: 180, mindest: 20, preis: 3, verbrauchsart: null }, { id: "b1", name: "Bake", bestand: 30, verfuegbar: 28, mindest: 5, preis: 40, verbrauchsart: "dauerhaft" },
          { id: "s1", name: "Sprühfarbe", bestand: 120, verfuegbar: 120, mindest: 10, preis: 6, verbrauchsart: "verbrauchbar" }, { id: "f1", name: "Folie", bestand: 50, verfuegbar: 50, mindest: 0, preis: 2, verbrauchsart: "verbrauchbar" }];
        const VB = [{ id: "v1", artikelId: "s1", menge: 6, schicht: { tag: tagMinus(5) } }, { id: "v2", artikelId: "s1", menge: 4, schicht: { tag: tagMinus(12) } }, { id: "v3", artikelId: "s1", menge: 50, schicht: { tag: tagMinus(6) }, storniert: true },
          { id: "v4", artikelId: "s1", menge: 9, schicht: { tag: tagMinus(80) } }, { id: "v5", artikelId: "k1", menge: 3, schicht: { tag: tagMinus(3) } }];
        const mat = { laedt: false, inventar: INV, bewegungen: [], verbrauch: VB }; const week = { tag: "2026-W48" };
        // texte RÉEL d'App.jsx : ligne des mémos (stornoMat/stornoMatWoche/matV30), positionen et bestand de MaterialLage
        const iK = APP.findIndex((z) => z.includes("useMemo(()=>stornoMaterial(planVerlauf),[planVerlauf])"));
        const a = APP.findIndex((z) => z.startsWith("      positionen={planVerlauf.filter(")); const b = APP.findIndex((z, i) => i > a && z.startsWith("      bestand={(inventar||[]).map("));
        const c = APP.findIndex((z, i) => i > b && z.endsWith("}/>}"));
        const deps = { useMemo: (fn) => fn(), kastenKarte: bf.readFromKarte, stornoMaterial: ML.stornoMaterial, verbrauch30Je: BL.verbrauch30Je, week, planVerlauf: PLAN, mat, heute: new Date() };
        const kopf = new Function(...Object.keys(deps), APP[iK] + "\nreturn {alle:stornoMat,woche:stornoMatWoche,matWocheAn,matV30};")(...Object.values(deps));
        const pos = APP.slice(a, b).join("\n").replace(/^\s*positionen=\{/, "").replace(/\}\s*$/, ""); const best = APP.slice(b, c + 1).join("\n").replace(/^\s*bestand=\{/, "").replace(/\}\/>\}\s*$/, "");
        const d2 = { planVerlauf: PLAN, mat, inventar: INV, DRAUSSEN_STATUS: ML.DRAUSSEN_STATUS, clean: F.clean, artikelZuName: MN.artikelZuName, matWocheAn: kopf.matWocheAn, matV30: kopf.matV30 };
        const ev = (x) => new Function(...Object.keys(d2), "return (" + x + ");")(...Object.values(d2));
        const positionen = ev(pos), bestand = ev(best);
        // composant RÉEL MaterialLage rendu dans la page
        let lage = {};
        try {
          const dep = (n) => (performance.getEntriesByType("resource").map((e) => e.name).find((u) => u.includes("/.vite/deps/" + n + ".js?")) || ("/node_modules/.vite/deps/" + n + ".js")); const R0 = await import(dep("react")); const RD0 = await import(dep("react-dom_client")); const R = R0.createElement ? R0 : R0.default; const RD = RD0.createRoot ? RD0 : RD0.default; const Comp = (await import("/src/modules/material/components/MaterialLage.jsx")).default;
          const el = document.createElement("div"); el.id = "r9-lage"; document.body.appendChild(el); const root = RD.createRoot(el);
          root.render(R.createElement(Comp, { positionen, bestand, drole: "admin", darfStorno: false, onPlanMengeAendern: async () => {} }));
          await new Promise((s) => setTimeout(s, 800)); const txt = el.innerText;
          lage = { ueberbestand: /Überbestand/.test(txt), nieVerbraucht: /nie verbraucht/i.test(txt), laenge: txt.length, kegelNord: (txt.match(/BS Nord/g) || []).length, lignes: txt.split("\n").filter(Boolean).length, extrait: txt.replace(/\s+/g, " ").slice(0, 400) };
          root.unmount(); el.remove();
        } catch (e) { lage = { fehler: String(e && e.message).slice(0, 140) }; }
        O.o4 = { matWocheAn: kopf.matWocheAn, bandeauWoche: kopf.woche.length, cascadeBestand: kopf.alle.length, positionen: positionen.length,
          positionenDetail: positionen.map((p) => p.name + "@" + p.baustelle), verbrauch30: bestand.map((x) => x.name + "=" + x.verbrauch30), lage };
      }
    }
    bf._readFromFuerBank(null);
    return out;
  }, { prod, KEYS, APPTXT: fs.readFileSync(W + "/src/legacy/App.jsx", "utf8") });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/conteneur-seul-${w}.png` });   // reste dans le conteneur (règle n°1056)
  res[w] = { r, fehler: [...new Set(fehler)].slice(0, 8) }; await ctx.close();
}
fs.writeFileSync(OUT + "/r9-1057.json", JSON.stringify(res, null, 1)); console.log("OK blockiert=" + res.blockiert + " nonGet=" + res.nonGet.length);
await browser.close(); await server.close(); process.exit(0);
