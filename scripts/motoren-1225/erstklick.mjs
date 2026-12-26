// ZWILLING-SMART-3 (26.12.2026) — der ERSTE Klick auf einen Motor, neue Sitzung je Lauf : bis zum ersten Bild, bis das Ergebnis dasteht, und jede Sperre des Hauptfadens über 50 ms.
//   BANK_TMP=<dossier> node scripts/motoren-1225/erstklick.mjs --karte <CLES.tsv> --dist <d> [--breite 1440|390] [--motor 4] [--ruhe ms nach dem ersten Bild der Stadt] [--mal 3] [--prof datei] [--spur 1 : alle 1,5 s, worauf die Ansicht wartet]      Base inventée ; 390 : CPU ×4.
import fs from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { stadtFinden } = await import("../planspiel-direkt-abnahme-1223/stadt.mjs"), { weltFaelle } = await import("../planspiel-abnahme-1222/welt-faelle.mjs");
const { weltViele } = await import("./welt-viele.mjs"), mal = Number(arg("viele", "0")), welt = async (db) => { const TAG = new Date().getDay(), t = []; if (TAG >= 1 && TAG <= 5) t.push(await weltFaelle({})(db)); if (mal > 1) t.push(await weltViele({ mal })(db)); return t.join(" ; ") || "wie sie ist"; };   // welt-faelle braucht einen Werktag
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, welt, an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224"] });
if (globalThis.__uhrText) { const neu = bank.browser.newContext.bind(bank.browser); bank.browser.newContext = async (o) => { const c = await neu(o); await c.addInitScript(globalThis.__uhrText(globalThis.__verschiebung)); return c; }; }   // --import uhr.mjs : auch der Browser lebt am Montag
const breite = Number(arg("breite", "1440")), motor = Number(arg("motor", "4")), ruhe = Number(arg("ruhe", "0")), warte = (ms) => new Promise((r) => setTimeout(r, ms)), erg = [];
for (let m = 0; m < Number(arg("mal", "3")); m += 1) {
  const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false }), p = s.page;
  await s.geh("/mein_zwilling"); const K = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible'; await p.waitForSelector(K, { timeout: 90000 }); await s.ruhig(8000);
  const cdp = await p.context().newCDPSession(p); if (breite <= 414) await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const auf = Date.now(); await p.click(K); let f = await stadtFinden(p, 240000);
  for (let i = 0; i < 600; i += 1) { try { f = await stadtFinden(p, 20000); if (await f.evaluate((x) => !!document.querySelector(`#motoren [data-do="motor:${x}"]`), motor)) break; } catch { /* der Rahmen wechselt */ } await warte(100); }
  await warte(ruhe); f = await stadtFinden(p, 20000);
  if (arg("prof")) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 200 }); await cdp.send("Profiler.start"); }
  if (arg("spur")) p.on("console", (q) => /^\[spur\]/.test(q.text()) && console.log(q.text()));
  const bisKlick = Date.now() - auf;   // vom Öffnen der Stadt bis zum Klick
  const r = await f.evaluate(([x, spur]) => new Promise((ja) => {
    let spurAb = 0;
    const lang = [], po = new PerformanceObserver((l) => { for (const e of l.getEntries()) lang.push([Math.round(e.startTime - t0), Math.round(e.duration)]); }); po.observe({ entryTypes: ["longtask"] });
    const wort = () => document.getElementById("tafelR").innerText, t0 = performance.now(); document.querySelector(`#motoren [data-do="motor:${x}"]`).click(); const klick = performance.now() - t0; let bild = 0, warteAb = null;
    const sieh = () => { const t = performance.now() - t0; if (!bild) bild = t; const w = wort(); if (spur && t > spurAb) { spurAb = t + 1500; const h = R.fortschritt({ art: "halt" }); console.log("[spur] " + Math.round(t) + " ms ; Kerne " + navigator.hardwareConcurrency + " ; Ausfälle " + (h ? h[0] + "/" + h[1] : "-") + " ; Welt " + (ZUSATZ.kern.ohne ? "nicht da" : ZUSATZ.kern.welt.engagements.length + " Schichten") + " ; Rest " + (REST.wird ? "fehlt" : "da") + " ; Bühne: " + (window.parent.PSBUEHNE.offen ? "neuer Stand wartet" : "nichts wartet") + ", frei " + JSON.stringify(PSDIREKT.frei()) + " ; offen: " + (w.match(/[^\n]*(?:…|wird (?:neu )?gerechnet|Wird gelesen)[^\n]*/g) || []).join(" | ").slice(0, 200)); } if (warteAb == null && !/Wird gelesen/.test(w)) warteAb = Math.round(t); const fertig = !/wird (?:neu )?(?:gerechnet|gesucht)|werden (?:neu )?(?:gerechnet|verglichen)|Wird gelesen|…/.test(w); if (fertig || t > 90000) setTimeout(() => { po.disconnect(); ja({ klick: Math.round(klick), bild: Math.round(bild), ergebnis: fertig ? Math.round(t) : null, lang: lang.filter(([a]) => a <= t + 50), rechnet: warteAb, wort: w.replace(/\s+/g, " ").slice(0, 260) }); }, 300); else requestAnimationFrame(() => setTimeout(sieh, 0)); };
    requestAnimationFrame(() => setTimeout(sieh, 0));
  }), [motor, !!arg("spur")]);
  if (arg("prof")) { const { profile } = await cdp.send("Profiler.stop"); fs.writeFileSync(arg("prof"), JSON.stringify(profile)); }
  if (arg("kern") && !m) fs.writeFileSync(arg("kern"), await f.evaluate(() => JSON.stringify({ kern: ZUSATZ.kern, ma: MA.map((m) => m.n), bs: BS.map((b) => b.n) })));
  r.bisKlick = bisKlick; r.abOeffnen = bisKlick + (r.ergebnis ?? NaN); erg.push(r); console.log(JSON.stringify(r)); await s.zu?.();
}
const mitte = (k) => [...erg.map((x) => x[k] ?? Infinity)].sort((a, b) => a - b)[Math.floor(erg.length / 2)];
console.log(`Motor ${motor}, ${breite}, Ruhe ${ruhe} ms : erstes Bild ${mitte("bild")} ms, Ergebnis ${mitte("ergebnis")} ms (Mitte von ${erg.length})`); await bank.zu?.(); process.exit(0);
