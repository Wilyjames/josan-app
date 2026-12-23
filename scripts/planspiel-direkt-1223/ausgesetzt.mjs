// C4-LOTS-VILLE · 23.12.2026 — zwilling:aussetzen_1222 IN DER NEUEN SEITE (erfundene Welt, echte App, echte Migration): zwei Fehler hintereinander → der Server hält an →
// die Seite zeigt den Raum « Ausgesetzt » → der Handgriff öffnet die Zwilling-Steuerung. Schalter aus: keine Anfrage, kein Raum.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/ausgesetzt.mjs --karte <CLES.tsv> [--dist d] [--bilder d]      rc 0 = alles grün
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { stadtFinden } = await import("../planspiel-direkt-abnahme-1223/stadt.mjs");
const AN = ["planspiel:fassung_1223", "planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:ville_prognose_1222"], KEY = "zwilling:aussetzen_1222", RAUM = "Ausgesetzt", bank = await bankStarten({ karte: arg("karte"), an: AN, dist: arg("dist") });
const q = async (t, p) => (await bank.db.query(t, p)).rows, warte = (ms) => new Promise((r) => setTimeout(r, ms)); let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; return w; };
const [A, B] = await q("select k.id, k.eintrag e from public.zwilling_katalog k where k.art = 'aktion' and k.domaene = 'ablaeufe' and k.modul <> 'lohn' and public.zwilling_autonomie_stufe(k.id) = 4 and not exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id) order by k.id limit 2");
const stufe = async (id) => (await q("select public.zwilling_autonomie_stufe($1) s", [id]))[0].s, fehler = async (id) => { for (let i = 0; i < 2; i++) await q("select public.zwilling_autonomie_messen($1, 'fehler')", [id]); };
const oeffnen = async (breite) => { const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page, K = '[data-geste="planspiel-reiter-planspiel"]'; await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.click(K); let f = await stadtFinden(p, 180000);
  // zuerst steht die letzte Lesung da ; gezählt wird erst die direkte (das Fenster wird dabei getauscht)
  const t = Date.now(); while (Date.now() - t < 120000 && !(await f.evaluate(() => window.parent.PSBUEHNE.meta(window).quelle === "direkt" && HAUS.zwilling && HAUS.zwilling.r.some((r) => r[0] === "Entschieden") && !(window.parent.PSBUEHNE.meta(window).ng || []).some((y) => /wird (gelesen|nachgerechnet)/.test(y.grund || ""))).catch(() => false))) { await warte(500); f = (await stadtFinden(p, 60000)) || f; } return { s, p, f }; };
try {
  await bank.kartePosen(AN); await fehler(B.id); ok("Schalter aus: der Server hält nichts an", (await stufe(B.id)) === 4);
  { const { s, f } = await oeffnen(1440); ok("Schalter aus: kein Raum", !(await f.evaluate((n) => HAUS.zwilling.r.some((r) => r[0] === n), RAUM))); ok("Schalter aus: die neue Funktion wird nicht gerufen", !s.rufe.some((x) => /seit_lesen/.test(x[1]))); await s.zu(); }
  await bank.kartePosen([...AN, KEY]); await fehler(A.id); ok("Schalter an: der Server hält an", (await stufe(A.id)) === 2);
  for (const breite of [1440, 390]) {
    const { s, p, f } = await oeffnen(breite), x = await f.evaluate((n) => { const i = HAUS.zwilling.r.findIndex((r) => r[0] === n); if (i < 0) return null; oeffnen("zwilling", i); const r = HAUS.zwilling.r[i]; return { i, text: r[2], d: r[3][0], n: r[3].map((d) => OBJ[d].n), u: OBJ[r[3][0]].u, h: OBJ[r[3][0]].h }; }, RAUM);
    if (!ok(`${breite} der Raum ist da, mit der Aktion`, !!x && x.n.length === 1 && x.n[0] === A.e, x ? `${x.n.join(", ")} · ${x.u}` : "kein Raum")) { await s.zu(); continue; }
    await warte(900); await f.evaluate((d) => zumDing(d), x.d); await warte(900); const bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `ausgesetzt-${breite}-${n}.jpg`), type: "jpeg", quality: 72 }); } };
    const text = await f.evaluate(() => document.body.innerText); ok(`${breite} die Karte sagt warum, seit wann und was davor galt`, /Zweimal hintereinander nicht gelungen/.test(text) && /Stufe 4, bevor er ausgesetzt wurde/.test(text) && /seit \d\d\.\d\d\.\d{4}/.test(text)); ok(`${breite} nichts läuft über`, (await f.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 1);
    await f.evaluate((t) => { const e = [...document.querySelectorAll("h2,h3,h4,b,strong")].filter((q) => q.offsetParent && q.textContent.trim() === t).at(-1); if (e) e.scrollIntoView({ block: "start" }); }, A.e); await warte(500); await bild("zeile");
    const knopf = f.locator('button[data-do^="geste:"]').filter({ hasText: "Zwilling-Steuerung öffnen" }).last(); ok(`${breite} der Knopf ist da`, (await knopf.count()) > 0); await knopf.scrollIntoViewIfNeeded().catch(() => {}); await bild("knopf"); await knopf.click({ timeout: 10000 }).catch((e) => ok(`${breite} Klick`, false, e.message.slice(0, 200)));
    const da = await p.waitForFunction(() => /zwilling_regler/.test(location.pathname) && !document.querySelector(".pfh"), null, { timeout: 15000 }).then(() => true, () => false); ok(`${breite} der Knopf öffnet die Zwilling-Steuerung`, da, new URL(p.url()).pathname); await s.ruhig(6000); await bild("steuerung");
    ok(`${breite} keine Seitenfehler`, !s.konsole.some((y) => /pageerror/.test(y)), s.konsole.filter((y) => /pageerror/.test(y)).slice(0, 2).join(" | ")); await s.zu();
  }
} catch (e) { ok("Ablauf vollständig", false, String((e && e.stack) || e).slice(0, 600)); }
await bank.zu(); console.log(rot ? `${rot} ROT` : "ALLES GRÜN"); process.exit(rot ? 1 : 0);
