// S2 24.12.2026 — VIELE SÄTZE, EINE ANTWORT JE SATZ, in der App (PGlite, Personen erfunden) : was Wily sagt oder welche Karte er zeigt. Nichts wird bestätigt.
//    BANK_TMP=<d> node scripts/josan-handeln-1223/saetze-hoeren.mjs --saetze <[{id,drole,satz}].json> --aus <resultat.jsonl> [--nur <drole,…|id,…>] [--karte <CLES.tsv>]
import fs from "node:fs"; process.env.TZ = "Europe/Berlin";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, nur = (arg("nur", "") || "").split(",").filter(Boolean), aus = arg("aus");
const L = JSON.parse(fs.readFileSync(arg("saetze"), "utf8")).filter((x) => !nur.length || nur.includes(x.drole) || nur.includes(x.id)), { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: arg("karte"), an: ["josan:zwilling_eins_1223"], ohne: [] }); fs.writeFileSync(aus, "");
// --stufen <id,id> : was die Administration in der Zwilling-Steuerung auf « Nach Ja ausführen » stellt (nur in der erfundenen Welt der Bank)
const stufen = (arg("stufen", "") || "").split(",").filter(Boolean);
if (stufen.length) { const s = await bank.sitzung({ drole: "master", breite: 1440, planspiel: false }); await bank.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: s.konto.id, role: "authenticated" })]); await bank.db.exec("set role authenticated"); for (const z of stufen) console.log("Stufe 3", z, JSON.stringify((await bank.db.query("select public.zwilling_autonomie_setzen($1, 3, 'Probe') as r", [z]).catch((e) => ({ rows: [{ r: e.message }] }))).rows[0].r).slice(0, 160)); await bank.db.exec("reset role"); await s.ctx.close().catch(() => {}); }
for (const drole of [...new Set(L.map((x) => x.drole))]) {
  const ma = drole === "mitarbeiter", s = await bank.sitzung({ drole, breite: ma ? 390 : 1440, ...(ma ? { hoehe: 780 } : {}), planspiel: false }), p = s.page;
  const hin = async () => { if (ma) { if (!(await p.locator("[data-anker='assistent.eingabe'], [data-anker='assistent.frage'] input").count())) { await p.locator("[data-anker='ma-tab-heute']").first().click(); await s.ruhig(9000, 700); await p.locator("[data-anker='heute.josan']").first().click(); await s.ruhig(6000, 500); } return; } if (!/\/assistent/.test(new URL(p.url()).pathname)) { await s.geh("/assistent"); await s.ruhig(8000, 600); } };
  await s.ruhig(20000); await hin(); await s.ruhig(12000, 1200);
  for (const x of L.filter((y) => y.drole === drole)) { const t0 = performance.now(); let r; try {
      for (const q of [].concat(x.satz)) { await hin(); await p.locator("[data-anker='assistent.frage'] input, [data-anker='assistent.eingabe']").last().fill(q); await p.locator("[data-anker='assistent.fragen']").last().click(); await p.waitForTimeout(250); await s.ruhig(6000, 450); for (let i = 0; i < 40 && /liest nach|wird geprüft|denkt nach/iu.test(await p.locator("[data-anker='assistent.faden'] .ja-wechsel").last().innerText({ timeout: 1500 }).catch(() => "")); i += 1) await p.waitForTimeout(250); await s.ruhig(3000, 300); }
      if (!(await p.locator("[data-anker='assistent.faden'] .ja-wechsel").count())) { r = { pfad: new URL(p.url()).pathname, anderswo: true, t: `☆ ${(await p.locator("main, #root").first().innerText()).replace(/\s+/g, " ").slice(0, 400)}` }; fs.appendFileSync(aus, JSON.stringify({ id: x.id, drole, satz: x.satz, ...r, ms: Math.round(performance.now() - t0) }) + "\n"); continue; }
      const letzte = p.locator("[data-anker='assistent.faden'] .ja-wechsel").last(), lies = async () => (await letzte.innerText()).replace(/\s+/g, " ").trim(); let nachJa = null, nachWeg = null;   // `ja` : bis zum Ende und wieder zurück, in der erfundenen Welt der Bank
      if (x.ja && await letzte.locator("[data-anker='assistent.befehl.ja']").count()) { await letzte.locator("[data-anker='assistent.befehl.ja']").click(); await p.waitForTimeout(400); await s.ruhig(12000, 900); nachJa = await lies(); const z = letzte.getByRole("button", { name: /rückgängig|zurücknehmen/i }).first(); if (x.ja === "zurueck" && await z.count()) { await z.click(); await p.waitForTimeout(400); await s.ruhig(12000, 900); nachWeg = await lies(); } }
      r = await p.evaluate(() => { const l = document.querySelectorAll("[data-anker='assistent.faden'] .ja-wechsel"), e = l[l.length - 1]; const h = (a) => !!(e && e.querySelector(`[data-anker='${a}']`)); return { pfad: location.pathname, t: e ? e.innerText.replace(/\s+/g, " ").trim() : "", karte: h("assistent.befehl"), ja: h("assistent.befehl.ja") }; });
      if (nachJa) r = { ...r, nachJa, nachWeg };
    } catch (e) { r = { fehler: String((e && e.message) || e).slice(0, 200) }; await p.keyboard.press("Escape").catch(() => {}); }
    fs.appendFileSync(aus, JSON.stringify({ id: x.id, drole, satz: x.satz, ...r, ms: Math.round(performance.now() - t0) }) + "\n"); }
  await s.ctx.close().catch(() => {}); console.log(drole, "fertig");
}
await bank.zu(); process.exit(0);
