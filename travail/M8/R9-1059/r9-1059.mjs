// R9 LOCAL n°1059 — 3 clés, carte prod (AUS) puis prod + clé "an" (AN). Données inventées, magasin en mémoire. Aucun montant.
const W = process.argv[2], OUT = process.argv[3], CARTE = process.argv[4];
const fs = await import("node:fs"); const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const KEYS = { p1: "dateien:postfach_eingang_baustelle_name", p2: "ui:qm_freigabe_sperre", p3: "ma:homonym_kein_namensrueckfall" };
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const res = { base: "007d46ec30", carteCles: Object.keys(prod).length, prodWert: Object.fromEntries(Object.entries(KEYS).map(([o, k]) => [o, k in prod ? prod[k] : "(absente)"])),
  prodVoisins: { "bestaetigung:zellname_fiche_1121": prod["bestaetigung:zellname_fiche_1121"] ?? "(absente)", "lohn:bestaetigt_ein_richter": prod["lohn:bestaetigt_ein_richter"] ?? "(absente)" }, blockiert: 0, nonGet: [] };
for (const [w, h] of [[2560, 1080], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 140)));
  await page.route("**/*", (r) => { const q = r.request(), u = new URL(q.url()); if (q.method() !== "GET") res.nonGet.push(q.method() + " " + u.pathname); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); res.blockiert++; return r.abort(); });
  await page.goto(basis + "/?demo"); await page.waitForTimeout(2500);
  const r = await page.evaluate(async ({ prod, KEYS }) => {
    const St = await import("/src/lib/storage.js"); const bf = await import("/src/data/backendFlag.js");
    const V = await import("/src/lib/verlauf.js"); const N = await import("/src/modules/notifications/repository.js");
    const glocken = []; const NR = N.notificationsRepository || N.default;
    for (const m of ["sende", "senden", "zurueckziehen", "zurueckziehenAlle"]) if (NR && typeof NR[m] === "function") NR[m] = async (x) => { glocken.push({ m, typ: x && x.typ, text: x && x.text, ziel: x && JSON.stringify(x.ziel) }); return null; };
    V.setVerlaufAkteur && V.setVerlaufAkteur({ name: "Test Admin", rolle: "admin" });
    const reset = () => { for (const k of Object.keys(St.MEM)) delete St.MEM[k]; St.setDemo(true); };
    const tryM = async (fn) => { try { return { ok: true, v: await fn() }; } catch (e) { return { ok: false, msg: String(e && e.message).slice(0, 120) }; } };
    const out = {};
    for (const modus of ["AUS", "AN"]) {
      const O = {}; out[modus] = O; const karteFuer = (k) => modus === "AUS" ? { ...prod } : { ...prod, [k]: "an" };

      // ---------- p1 dateien:postfach_eingang_baustelle_name ----------
      { bf._readFromFuerBank(karteFuer(KEYS.p1)); reset(); glocken.length = 0;
        const PB = await import("/src/modules/notifications/postfachBaustelleName.js");
        const D = await import("/src/modules/dateien/repository.js"); const DR = D.dateienRepository || D.default;
        const k1 = "2099-W10|0", k2 = "2099-W10|1";
        const a = await tryM(() => DR.fotoHinzufuegen(k1, { fileId: "f-t1", name: "Foto Test 1", baustelle: "Gleis Nord Test" }, ""));
        const b = await tryM(() => DR.fotoHinzufuegen(k1, { fileId: "f-t2", name: "Foto Test 2", baustelle: "" }, ""));   // chantier inconnu → repli
        const c = await tryM(() => DR.fotoHinzufuegen(k1, { fileId: "f-t3", name: "Foto Test 3" }, ""));   // autre appelant, sans nom
        const fid1 = (((await DR.fotosList())[k1] || []).find((x) => x.fileId === "f-t1") || {}).id; const d = await tryM(() => DR.fotoVerschieben(k1, k2, fid1, { wer: "Test Admin", drole: "", grund: "Test Umzug", baustelle: "Gleis Süd Test" }));
        O.p1 = { schalter: PB.postfachBaustelleNameAn(), ok: [a, b, c, d].map((x) => x.ok), fehl: [a, b, c, d].filter((x) => !x.ok).map((x) => x.msg),
          glocken: glocken.length, typen: glocken.map((g) => g.typ), texte: glocken.map((g) => g.text), ziele: glocken.map((g) => g.ziel) };
      }

      // ---------- p2 ui:qm_freigabe_sperre ----------
      { bf._readFromFuerBank(karteFuer(KEYS.p2)); reset();
        const FS = await import("/src/modules/phasec/freigabeSperre.js"); const Q = await import("/src/modules/projekte/qmFreigabe.js");
        const KV = await import("/src/lib/kontrolle.js").catch(() => null);
        // la vraie porte, version suivie lue dans le module (sinon : refus nommé de la porte, compté pareil)
        const vorlage = (KV && (KV.KONTROLLE_VORLAGE_ID)) || null, version = (KV && KV.KONTROLLE_INTERNE_VERSION) || null;
        const zaehle = async (fn) => { glocken.length = 0; let porte = 0; const journal0 = JSON.stringify(St.MEM).split("qm_freigabe_erteilt").length;
          const tat = () => { porte++; return fn(); }; const ref = { current: null };
          const rr = await Promise.allSettled([FS.gesperrteGeste(ref, tat), FS.gesperrteGeste(ref, tat)]);   // deux clics avant le rendu suivant
          const journal1 = JSON.stringify(St.MEM).split("qm_freigabe_erteilt").length;
          return { porte, journal: journal1 - journal0, glocken: glocken.length, resultats: rr.map((x) => x.status + ":" + ((x.value && x.value.art) || (x.reason && String(x.reason.message).slice(0, 40)) || "")), memeReponse: JSON.stringify(rr[0]) === JSON.stringify(rr[1]), refLibre: ref.current === null }; };
        const doppel = await zaehle(() => Q.qmFreigabeRepository.freigabeErteilen({ vorlage, version, von: "Test Teamleitung", drole: "teamleiter" }));
        reset();
        const einfach = await (async () => { glocken.length = 0; let porte = 0; const ref = { current: null };
          const x = await FS.gesperrteGeste(ref, () => { porte++; return Q.qmFreigabeRepository.freigabeErteilen({ vorlage, version, von: "Test Teamleitung", drole: "teamleiter" }); }).then((v) => v && v.art, (e) => "refus");
          return { porte, art: x, glocken: glocken.length, stand: Object.keys((await St.sGet(Q.QM_FREIGABEN_KEY || "state:qm_freigaben", {})) || {}).length }; })();
        reset();
        const refus = await zaehle(() => Q.qmFreigabeRepository.freigabeErteilen({ vorlage, version: "falsche-version", von: "Test Teamleitung", drole: "teamleiter" }));
        O.p2 = { schalter: FS.qmFreigabeSperreAn(), vorlageGefunden: !!vorlage, doppelklick: doppel, einfach, refusDoppel: refus };
      }

      // ---------- p3 ma:homonym_kein_namensrueckfall ----------
      { bf._readFromFuerBank(karteFuer(KEYS.p3)); reset();
        const HS = await import("/src/modules/bestaetigung/homonymSchluessel.js"); const WE = await import("/src/lib/wochenEintrag.js");
        const L = await import("/src/modules/bestaetigung/logic.js"); const { bestaetigungRepository: BR } = await import("/src/modules/bestaetigung/repository.js");
        const Wo = await import("/src/lib/woche.js"); const ZB = await import("/src/modules/zeitbefund/adapter.js"); const LL = await import("/src/modules/lohn/logic.js");
        const NAME = "Testperson Gleich", DRITT = "Probe Dritte";
        const zelle = (o = {}) => ({ funktion: "100 SI", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "", ...o });
        const reihe = (tagI, o) => ({ perDay: Array(7).fill(null).map((_, i) => (i === tagI ? zelle(o) : zelle())) });
        const woche = (tag) => ({ tag, monday: "2026-10-05", blocks: [{ titles: ["Baustelle Test", "Baustelle Test", "Baustelle Test", "", "", "", ""],
          days: Array(7).fill(null).map(() => ({ uhrzeit: "06:00-16:00", kunde: "Kunde Test", status: "" })),
          pers: [reihe(1, { gemeldet: NAME, abgerechnet: NAME, maId: "ma-ha", abMaId: "ma-ha" }), reihe(2, { gemeldet: NAME, abgerechnet: NAME, maId: "ma-hb", abMaId: "ma-hb" }), reihe(1, { gemeldet: DRITT, abgerechnet: DRITT, maId: "ma-hc", abMaId: "ma-hc" })], mat: [] }] });
        const bestaetige = async (w, name, maId) => { const eig = Wo.weekEinsaetze(w).filter((e) => e.name === name && e.maId === maId);
          await BR.wocheBestaetigen({ tag: w.tag, name, maId: null, faellige: eig.map((e) => ({ schichtKey: L.sKey(e), snap: Wo.schnappschuss(e, w.monday), maId: e.maId || null })), alleSchichten: eig.map((e) => ({ schichtKey: L.sKey(e), snap: Wo.schnappschuss(e, w.monday) })) }); };
        const lese = (w, conf, conf2) => { Wo.setBestaetigungsTor({ conf, conf2, ab: "2026-08-04" }); const es = Wo.weekEinsaetze(w); const st = L.wochenStatus(w, conf, conf2);
          const pro = (maId) => { const e = es.find((x) => x.maId === maId); return { paieZaehlt: !!(e && e.wirk && e.wirk.zaehlt), unbestaetigt: !!(e && e.unbestaetigt), karte: e && st.get(e.id) && st.get(e.id).st, zeitVersprechen: (ZB.zeitbefundFuerEinsatz(e, { weekTag: w.tag, conf: conf2 }).versprechen || {}).st || null }; };
          const fremd = LL.fremdeBestaetigungenJeWoche([w], es.map((e) => ({ ...e, wi: 0 })), conf, conf2); Wo.setBestaetigungsTor(null);
          return { A_ma_ha: pro("ma-ha"), B_ma_hb: pro("ma-hb"), C_sans_homonyme: pro("ma-hc"), fremdLohn: JSON.stringify(fremd).length > 2 ? (Array.isArray(fremd) ? fremd.map((x) => (x && x.length) ?? (x && x.size) ?? x) : Object.keys(fremd || {}).length) : 0 }; };
        // Geste : A (et C) confirment par le VRAI magasin (en mémoire) ; B ne confirme rien.
        const w1 = woche("2026-KW41-r9");
        await bestaetige(w1, NAME, "ma-ha"); await bestaetige(w1, DRITT, "ma-hc");
        const l1 = await BR.list(w1.tag);
        const schluessel = Object.keys(l1.conf2 || {}).filter((k) => k.startsWith(w1.tag)).map((k) => k.replace(w1.tag, "<tag>").replace(/_(?!ma-)[^_]+$/, "_<nom>"));
        O.p3 = { schalter: HS.homonymKeinNamensrueckfallAn(), a22Lesen: WE.a22LesenAn(), cleEcrite: schluessel, lecture: lese(w1, l1.conf || {}, l1.conf2 || {}), reprise: (() => { const w2 = JSON.parse(JSON.stringify(w1)); w2.blocks[0].pers[0].perDay[1] = zelle({ gemeldet: NAME, abgerechnet: NAME, maId: "ma-hb", abMaId: "ma-hb" });
          Wo.setBestaetigungsTor({ conf: l1.conf || {}, conf2: l1.conf2 || {}, ab: "2026-08-04" }); const es = Wo.weekEinsaetze(w2); const st = L.wochenStatus(w2, l1.conf || {}, l1.conf2 || {});
          const e = es.find((x) => x.maId === "ma-hb" && x.tag === 1); const r = { B_dans_cellule_de_A: { paieZaehlt: !!(e && e.wirk && e.wirk.zaehlt), karte: e && st.get(e.id) && st.get(e.id).st, zeitVersprechen: (ZB.zeitbefundFuerEinsatz(e, { weekTag: w2.tag, conf: l1.conf2 || {} }).versprechen || {}).st || null } };
          Wo.setBestaetigungsTor(null); return r; })() };
        // Données d'aujourd'hui (écrites sous AUS, clé par le nom) relues sous la valeur de ce modus
        O.p3_donneesProd = null; out["_" + modus + "_conf"] = { conf: l1.conf || {}, conf2: l1.conf2 || {} };
      }
    }
    // Les données de la prod d'aujourd'hui (écrites sous AUS) relues sous AN : rien ne se perd
    { const Wo = await import("/src/lib/woche.js"); const L = await import("/src/modules/bestaetigung/logic.js"); const ZB = await import("/src/modules/zeitbefund/adapter.js");
      bf._readFromFuerBank({ ...prod, [KEYS.p3]: "an" });
      const c = out._AUS_conf; const NAME = "Testperson Gleich";
      const w = { tag: "2026-KW41-r9", monday: "2026-10-05", blocks: [{ titles: ["Baustelle Test", "Baustelle Test", "Baustelle Test", "", "", "", ""], days: Array(7).fill(null).map(() => ({ uhrzeit: "06:00-16:00", kunde: "Kunde Test", status: "" })),
        pers: [1, 2, 1].map((t, j) => ({ perDay: Array(7).fill(null).map((_, i) => (i === t ? { funktion: "100 SI", gemeldet: j < 2 ? NAME : "Probe Dritte", abgerechnet: j < 2 ? NAME : "Probe Dritte", maId: ["ma-ha", "ma-hb", "ma-hc"][j], abMaId: ["ma-ha", "ma-hb", "ma-hc"][j], auto: "", zweitfunktion: "" } : { funktion: "100 SI", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "" })) })), mat: [] }] };
      Wo.setBestaetigungsTor({ conf: c.conf, conf2: c.conf2, ab: "2026-08-04" }); const es = Wo.weekEinsaetze(w); const st = L.wochenStatus(w, c.conf, c.conf2);
      out.AN_relit_donnees_AUS = Object.fromEntries(["ma-ha", "ma-hb", "ma-hc"].map((id) => { const e = es.find((x) => x.maId === id); return [id, { paieZaehlt: !!(e.wirk && e.wirk.zaehlt), karte: st.get(e.id) && st.get(e.id).st, zeit: (ZB.zeitbefundFuerEinsatz(e, { weekTag: w.tag, conf: c.conf2 }).versprechen || {}).st || null }]; }));
      { const w2 = JSON.parse(JSON.stringify(w)); w2.blocks[0].pers[0].perDay[1] = { ...w2.blocks[0].pers[0].perDay[1], maId: "ma-hb", abMaId: "ma-hb" };
        const es2 = Wo.weekEinsaetze(w2); const st2 = L.wochenStatus(w2, c.conf, c.conf2); const e = es2.find((x) => x.maId === "ma-hb" && x.tag === 1);
        out.AN_relit_donnees_AUS.B_dans_cellule_de_A = { paieZaehlt: !!(e.wirk && e.wirk.zaehlt), karte: st2.get(e.id) && st2.get(e.id).st, zeit: (ZB.zeitbefundFuerEinsatz(e, { weekTag: w2.tag, conf: c.conf2 }).versprechen || {}).st || null }; }
      Wo.setBestaetigungsTor(null); }
    delete out._AUS_conf; delete out._AN_conf;
    bf._readFromFuerBank(null); return out;
  }, { prod, KEYS });
  res[w] = { r, fehler: [...new Set(fehler)].slice(0, 8) }; await ctx.close();
}
fs.writeFileSync(OUT + "/r9-1059.json", JSON.stringify(res, null, 1)); console.log("OK blockiert=" + res.blockiert + " nonGet=" + res.nonGet.length);
await browser.close(); await server.close(); process.exit(0);
