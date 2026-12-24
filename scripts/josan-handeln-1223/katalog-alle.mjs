// ============================================================
//  S2-HANDELN 24.12.2026 — TOUS LES ORDRES DU CATALOGUE, TAPÉS DANS L'APP MONTÉE (PGlite, personnes inventées). Chacun donne sa carte (geste)
//  ou ouvre SON écran par son nom ; jamais une réponse à côté, jamais une citation du manuel, jamais la KI, et rien n'est écrit avant « Ja ».
//    BANK_TMP=<d> node scripts/josan-handeln-1223/katalog-alle.mjs --karte <CLES.tsv> --saetze <json: [{id, satz}]> [--breite 1440] [--drole master]
// ============================================================
import fs from "node:fs"; process.env.TZ = "Europe/Berlin";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = +arg("breite", "1440"), drole = arg("drole", "master");
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"); let rot = 0; const L = JSON.parse(fs.readFileSync(arg("saetze"), "utf8"));
const bank = await bankStarten({ karte: arg("karte"), an: ["josan:zwilling_eins_1223"], ohne: [] });
try {
  const s = await bank.sitzung({ drole, breite, ...(breite <= 414 ? { hoehe: 780 } : {}), planspiel: false }), p = s.page; let ki = 0, kiText = ""; p.on("request", (r) => { if (/assistent-ki/.test(r.url())) { ki += 1; try { kiText = (r.postData() || "").slice(0, 80); } catch { kiText = ""; } } });
  await s.ruhig(15000); await s.geh("/assistent"); await s.ruhig(15000, 1500);
  for (const { id, satz } of L) {
    const da = () => p.evaluate(() => { const l = document.querySelectorAll("[data-anker='assistent.faden'] .ja-wechsel"), e = l[l.length - 1]; return { n: l.length, t: e ? e.innerText.replace(/\s+/g, " ") : "", karte: !!(e && e.querySelector("[data-anker='assistent.befehl']")), pfad: location.pathname }; });
    if (!/\/assistent/.test((await da()).pfad)) { await s.geh("/assistent"); await s.ruhig(6000, 400); } const vor = await da(), ab = s.schreiben.length, k0 = ki;
    const feld = p.locator("[data-anker='assistent.frage'] input, [data-anker='assistent.eingabe']").last(); await feld.fill(satz); await p.locator("[data-anker='assistent.fragen']").last().click(); await p.waitForTimeout(500); await s.ruhig(6000, 400); let x = await da(); const weg = x.pfad;
    if (!/\/assistent/.test(weg)) { await s.geh("/assistent"); await s.ruhig(6000, 400); x = { ...(await da()), pfad: weg }; }
    const offen = !/\/assistent/.test(weg), w = s.schreiben.slice(ab).filter((y) => !/_lesen|verlauf|lese|diagnose|presence/.test(y.pfad)); const gut = (x.karte || offen || (x.n !== vor.n && /gehört nicht zu deinem Profil|gibt es nichts, was Josan zurücknehmen kann/.test(x.t))) && !/nicht sicher verstanden|Dazu steht etwas|Aktion im Katalog|Stufe \d/.test(x.t) && ki === k0;
    if (!gut) rot += 1; console.log(`${gut ? "ok  " : "ROT "} ${id} · ${satz} → ${offen ? weg : x.karte ? "Karte" : "Antwort"} · ${ki !== k0 ? `KI ${kiText} · ` : ""}${x.t.slice(0, gut ? 170 : 600)}${w.length ? ` · SCHREIBT ${w.map((y) => y.pfad).slice(0, 3)}` : ""}`);
  }
  const f = s.konsole.filter((y) => /pageerror/.test(y)); if (f.length) { rot += 1; console.log("ROT Fehler der Seite", f.slice(0, 3)); }
} finally { await bank.zu(); }
console.log(rot ? `${rot} rot` : "alles gut"); process.exit(rot ? 1 : 0);
