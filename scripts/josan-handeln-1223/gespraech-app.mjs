// ============================================================
//  S2-HANDELN 24.12.2026 — UNE CONVERSATION DANS L'APP MONTÉE (PGlite, personnes inventées) : on tape, on lit la carte, on dit « ja » ou « nein, am Freitag ».
//    BANK_TMP=<d> node scripts/josan-handeln-1223/gespraech-app.mjs --karte <CLES.tsv> --plan <json: [{ drole, breite, schritte: [{ tippe, soll, nicht, karten }] }]> [--bilder <dossier>]
//  `soll` / `nicht` : des expressions lues dans tout le fil visible après la réponse ; `karten` : combien de cartes attendent encore. Aucun appel à la KI.
// ============================================================
import fs from "node:fs"; process.env.TZ = "Europe/Berlin";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"); const P = JSON.parse(fs.readFileSync(arg("plan"), "utf8")), bilder = arg("bilder"); let rot = 0, nr = 0;
const bank = await bankStarten({ karte: arg("karte"), an: ["josan:zwilling_eins_1223"], ohne: [] });
try {
  for (const { drole, breite, schritte } of P) {
    const s = await bank.sitzung({ drole, breite, ...(breite <= 414 ? { hoehe: 780 } : {}), planspiel: false }), p = s.page; let ki = 0; p.on("request", (r) => { if (/assistent-ki/.test(r.url())) ki += 1; }); const ma = drole === "mitarbeiter";
    await s.ruhig(15000); if (ma) { await p.locator("[data-anker='ma-tab-heute']").first().click(); await s.ruhig(15000, 1200); await p.locator("[data-anker='heute.josan']").first().click(); await p.waitForTimeout(800); } else { await s.geh("/assistent"); await s.ruhig(15000, 1500); }
    for (const x of schritte) {
      const ab = s.schreiben.length, k0 = ki; const feld = p.locator("[data-anker='assistent.frage'] input, [data-anker='assistent.eingabe']").last(); await feld.waitFor({ timeout: 20000 }); await feld.scrollIntoViewIfNeeded().catch(() => {}); await feld.fill(x.tippe); await p.locator("[data-anker='assistent.fragen']").last().click(); await p.waitForTimeout(700); await s.ruhig(8000, 600);
      const y = await p.evaluate(() => { const f = [...document.querySelectorAll("[data-anker='assistent.faden']")].pop() || document.body; const b = [...document.querySelectorAll("[data-anker='assistent.befehl']")]; return { t: f.innerText.replace(/\s+/g, " "), n: b.filter((e) => /Ja, ausführen/.test(e.innerText)).length, breit: document.documentElement.scrollWidth - innerWidth }; });
      const w = s.schreiben.slice(ab).filter((z) => !/_lesen|verlauf|lese|diagnose|presence|stand|spanne|wirksam/.test(z.pfad)); const gut = (!x.soll || new RegExp(x.soll, "iu").test(y.t)) && !(x.nicht && new RegExp(x.nicht, "iu").test(y.t)) && (x.karten == null || x.karten === y.n) && ki === k0 && y.breit <= 0;
      if (!gut) rot += 1; nr += 1; console.log(`${gut ? "ok  " : "ROT "} ${drole} ${breite} · ${x.tippe} → offene Karten ${y.n}${ki !== k0 ? " · KI" : ""}${y.breit > 0 ? ` · ${y.breit}px zu breit` : ""} · …${y.t.slice(gut ? -260 : -900)}${w.length ? ` · SCHREIBT ${w.map((z) => z.pfad.replace("/rest/v1/", "")).slice(0, 4)}` : ""}`);
      if (bilder) await p.screenshot({ path: `${bilder}/${String(nr).padStart(2, "0")}-${drole}-${breite}.png` });
    }
    const f = s.konsole.filter((z) => /pageerror/.test(z)); if (f.length) { rot += 1; console.log("ROT Fehler der Seite", f.slice(0, 3)); }
  }
} finally { await bank.zu(); }
console.log(rot ? `${rot} rot` : "alles gut"); process.exit(rot ? 1 : 0);
