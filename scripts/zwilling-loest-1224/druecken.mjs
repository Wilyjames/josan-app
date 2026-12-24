// JUMEAU-2 (25.12.2026, ordre du Chef 23:08) — LA PREUVE : appuyer sur chaque bouton « Jetzt lösen », lire ce que la ville dit, puis la base du banc.
//   BANK_TMP=<dossier> node scripts/zwilling-loest-1224/druecken.mjs <karte.tsv> <dist avec la ville> <dossier de sortie> <profil> [cause,cause…]
// Pour chaque cause ouverte chez ce profil : chaque solution, sur une vraie fenêtre ; remplit les champs demandés, dit « Ja » à la petite carte ; puis « Rückgängig » s'il est offert.
// ÉCRIT = une ligne de la base a changé pendant l'appui (compteurs de PostgreSQL), pas seulement un beau texte à l'écran.
import fs from "node:fs"; import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs"; import { weltFaelle } from "../planspiel-abnahme-1222/welt-faelle.mjs";
const [, , karte, dist, aus, drole, nur] = process.argv, K = '[data-geste="planspiel-reiter-planspiel"]'; fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte, dist, bauen: false, welt: weltFaelle({}), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224"] });
const RUHIG = /^(app_state_signal|app_config|.*_stand|.*puls.*|.*praesenz.*|.*messung.*|zwilling_kompass.*)$/;
const stand = async () => { await bank.db.query("select pg_stat_force_next_flush()").catch(() => {}); await bank.db.query("select 1"); const t = (await bank.db.query("select relname n, n_tup_ins + n_tup_upd + n_tup_del z from pg_stat_user_tables where schemaname = 'public'")).rows, a = (await bank.db.query("select key n, version z from public.app_state")).rows; return new Map([...t.map((x) => [x.n, Number(x.z)]), ...a.map((x) => ["app_state:" + x.n, Number(x.z)])]); };
const neu = (a, b) => [...b].filter(([k, v]) => !RUHIG.test(k) && k !== "app_state" && v !== (a.get(k) ?? 0)).map(([k, v]) => `${k}+${v - (a.get(k) ?? 0)}`);
const s = await bank.sitzung({ drole, breite: 1440, planspiel: false, skala: 2 }), p = s.page; await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000, state: "attached" }); await s.ruhig(8000); await p.evaluate((k) => document.querySelector(k).click(), K); await p.waitForSelector('.pfh[data-phase="seite"]', { timeout: 180000 });
const stadt = async (bis = Date.now() + 120000) => { for (;;) { for (const f of p.frames()) if (/\/stadt(\.html)?$/.test(new URL(f.url(), bank.APP).pathname)) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "" && ((m) => m.quelle === "direkt" && !(m.ng || []).some((y) => /wird (gelesen|nachgerechnet)/.test(y.grund || "")))(window.parent.PSBUEHNE.meta(window)))) return f; } catch { /* en échange */ } if (Date.now() > bis) throw new Error("keine direkte Lesung"); await p.waitForTimeout(300); } };
await stadt(); await s.ruhig(12000);
const ZONE = '#fenster [data-loes]', zone = async (f) => f.evaluate((z) => { const e = document.querySelector(z); return e && !e.hidden ? { text: e.innerText.replace(/\s+/g, " ").trim(), kn: [...e.querySelectorAll("[data-do]")].map((b) => ({ d: b.dataset.do, t: b.innerText.trim() })), laeuft: !!e.querySelector("[aria-busy]"), fertig: !!e.querySelector(".fertig"), nein: !!e.querySelector(".nein") } : null; }, ZONE);
const warteAuf = async (test, ms) => { const bis = Date.now() + ms; let z = null; while (Date.now() < bis) { try { z = await zone(await stadt()); if (z && test(z)) return z; } catch { /* la ville se relit */ } await p.waitForTimeout(150); } return z; };
const offen = await (await stadt()).evaluate(() => { const m = {}; for (const h of Object.keys(HAUS)) { if (/^(ma|bs)\./.test(h)) continue; let H; try { H = STAU.haus(h); } catch { continue; } for (const q of H.u) (m[q.u] ||= []).push({ ruf: `zahl:u:${h}:${q.kl}.${q.u}`, n: q.l.length }); } return m; });
const auf = async (ruf) => { const f = await stadt(); const da = await f.evaluate((r) => { const F = document.getElementById("fenster"); if (F.open) F.close(); try { act(r); } catch { return false; } return F.open; }, ruf); return da ? warteAuf((z) => z.kn.length > 0, 6000) : null; };
const L = []; let bild = 0;
for (const u of Object.keys(offen).filter((x) => !nur || nur.split(",").includes(x))) {
  const orte = offen[u].sort((a, b) => a.n - b.n); let z = null, ruf = ""; for (const o of orte.slice(0, 4)) { z = await auf(o.ruf); ruf = o.ruf; if (z && z.kn.length) break; }
  if (!z || !z.kn.length) { L.push({ u, ergebnis: "KEIN KNOPF" }); console.log(`${drole} ${u}: KEIN KNOPF`); continue; }
  const ids = z.kn.filter((k) => /^loesung:/.test(k.d)).map((k) => [k.d.split(":")[2], k.t]);
  for (const [i, [id, text]] of ids.entries()) {
    let da = null; for (const o of orte.slice(i % orte.length).concat(orte.slice(0, i % orte.length)).slice(0, 5)) { da = await auf(o.ruf); ruf = o.ruf; if (da && da.kn.some((k) => k.d.split(":")[2] === id)) break; da = null; }
    if (!da) { L.push({ u, id, text, ergebnis: "nicht mehr da (schon gelöst)" }); continue; }
    const zeile = { u, id, text: da.kn.find((k) => k.d.split(":")[2] === id).t, ruf }, a = await stand(), h4 = s.http4.length, t0 = Date.now();
    await (await stadt()).evaluate((id) => [...document.querySelectorAll("#fenster [data-loes] [data-do]")].find((b) => b.dataset.do.split(":")[2] === id).click(), id); await p.waitForTimeout(400);
    let nach = await zone(await stadt()); if (nach && nach.kn.some((k) => k.d === "loesungJa")) { zeile.karte = nach.text.slice(0, 160); await p.waitForTimeout(1500);
      await (await stadt()).evaluate(() => { for (const e of document.querySelectorAll("#fenster [data-loes] input, #fenster [data-loes] select")) { if (e.tagName === "SELECT") { const o = [...e.options].find((x) => x.value); if (o) e.value = o.value; } else if (!e.value) e.value = e.type === "date" ? new Date().toLocaleDateString("sv-SE") : e.type === "time" ? "15:00" : e.type === "number" ? "12" : "Geprüft im Banc"; } document.querySelector('#fenster [data-loes] [data-do="loesungJa"]').click(); }); }
    const e = await warteAuf((x) => (x.fertig || x.nein) && !x.laeuft, 25000); zeile.ms = Date.now() - t0; zeile.sagt = ((e && e.text) || "nichts").slice(0, 260); zeile.gut = !!(e && e.fertig); await p.waitForTimeout(500); const b = await stand(); zeile.basis = neu(a, b); zeile.http = s.http4.slice(h4).slice(0, 3).map((x) => String(x).slice(0, 160));
    if (bild < 6) { await p.screenshot({ path: path.join(aus, `${drole}-${u}-${id.replace(/[^\w-]/g, "_")}.png`) }); bild++; }
    const zur = e && e.kn.find((k) => /^loesungZurueck:/.test(k.d)); if (zur) { await (await stadt()).evaluate((d) => document.querySelector(`#fenster [data-do="${d}"]`).click(), zur.d); const w = await warteAuf((x) => !x.fertig && !x.laeuft, 20000); await p.waitForTimeout(400); const c = await stand(); zeile.zurueck = { sagt: ((w && w.text) || "").slice(0, 160), basis: neu(b, c) }; }
    zeile.ergebnis = zeile.gut && zeile.basis.length ? "GUT" : zeile.gut ? "SAGT GUT, SCHREIBT NICHTS" : "NICHT GETAN"; L.push(zeile);
    console.log(`${zeile.ergebnis.padEnd(12)} ${drole} ${u} · ${id} · „${zeile.text}“ → ${zeile.sagt.slice(0, 130)} | ${zeile.basis.slice(0, 5).join(" ")}${zeile.zurueck ? ` | zurück: ${zeile.zurueck.basis.slice(0, 4).join(" ") || "NICHTS"} ${zeile.zurueck.sagt.slice(0, 60)}` : ""}${zeile.http.length ? ` | ${zeile.http.join(" ; ")}` : ""}`);
    fs.writeFileSync(path.join(aus, `druck-${drole}.json`), JSON.stringify(L, null, 1));
  }
}
fs.writeFileSync(path.join(aus, `druck-${drole}.json`), JSON.stringify(L, null, 1)); await s.zu().catch(() => {}); await bank.zu(); process.exit(0);
