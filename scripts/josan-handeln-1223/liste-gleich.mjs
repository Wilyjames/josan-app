// ============================================================
//  S2-HANDELN 23.12.2026 — « Welche Entscheidung wartet auf die Geschäftsführung? » : le même nombre que l'écran « Entscheidungen » du même profil,
//  et jamais « nichts » à qui ne peut pas tout voir (ABNAHME-2 : QM). Avec les réponses dont le « Warum » et le mouvement sont neufs. App entière, monde inventé.
//    BANK_TMP=<d> node scripts/josan-handeln-1223/liste-gleich.mjs --karte <CLES.tsv> [--profile chefin,qm,master] [--breite 1440] [--bilder <d>] [--dist <d>]
//  rc 1 : un nombre diffère, ou un faux « nichts ».
// ============================================================
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = +arg("breite", "1440");
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: arg("karte"), an: ["josan:zwilling_eins_1223", "planspiel:fassung_1223"], ohne: [], dist: arg("dist") });
let rot = 0; const pruefe = (n, gut, mehr = "") => { if (!gut) rot += 1; console.log(`${gut ? "ok  " : "ROT "} ${breite} · ${n}${mehr ? ` · ${String(mehr).replace(/\s+/g, " ").slice(0, 700)}` : ""}`); };
const A = (x) => `[data-anker="assistent.${x}"]`, F = "Welche Entscheidung wartet auf die Geschäftsführung?";
const MEHR = ["Welche Anträge sind offen?", "Wessen Führerschein läuft ab?", "Welche Abweichungen sind offen?", "Wie viele Stunden sind diese Woche geplant?", "Wie viele Baustellen haben wir diese Woche?"];
for (const drole of arg("profile", "chefin,qm,master").split(",")) {
  const s = await bank.sitzung({ drole, breite, planspiel: false, ...(breite < 768 ? { hoehe: 780 } : {}) }), p = s.page;
  const fragen = async (f) => { await s.geh("/assistent"); await s.ruhig(8000, 600); const feld = p.locator(`${A("frage")} input, ${A("eingabe")}`).last(); await feld.fill(f); await p.locator(A("fragen")).last().click(); let t = "", alt = "x"; const t0 = Date.now(); while (Date.now() - t0 < 60000) { await p.waitForTimeout(900); t = await p.evaluate(() => document.body.innerText); t = t.slice(t.lastIndexOf("\nJosan\n") + 7); if (t === alt && !/wird gelesen|Ich schaue in den Zwilling/.test(t) && t.trim().length > 40) break; alt = t; } return t.trim().split("War das hilfreich")[0]; };
  const bild = async (n) => { if (!arg("bilder")) return; fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `liste-${breite}-${drole}-${n}.png`) }); };
  await s.ruhig(20000, 2500); const a = await fragen(F); await bild("frage");
  await s.geh("/entscheidungen"); await s.ruhig(15000, 2500); const lies = () => p.evaluate(() => document.body.innerText); let schirm = await lies(); const zahl = (t) => +(/\bAlle\s+(\d+)\s+Kritisch/.exec(t) || [])[1]; let n = zahl(schirm); await bild("schirm");
  if (/Die Zahlen oben ändern sich noch/.test(schirm)) {   // ein Zwischenstand: Josan sagt es auch, und eine Minute später ist die Liste ganz
    const t = await fragen(F), n0 = n; await s.geh("/entscheidungen");
    const t0 = Date.now(); while (Date.now() - t0 < 90000) { schirm = await lies(); if (!/Die Zahlen oben ändern sich noch/.test(schirm)) break; await p.waitForTimeout(1000); }
    n = zahl(schirm); await bild("schirm-ganz"); pruefe(`${drole} : der Schirm geht ohne Klick von ${n0} auf ${n}`, !/Die Zahlen oben ändern sich noch/.test(schirm) && n > 0);
    if (["chefin", "master"].includes(drole) && n > n0 + 1) pruefe(`${drole} : der Zwischenstand ${n0} heißt auch bei Josan so`, /Bisher|gerade übertragen/.test(t), t);
  }
  const b = ["chefin", "master"].includes(drole) ? await fragen(F) : a, j = +(/(\d+)\s+Entscheidung(?:en)? warte[nt]+/.exec(b) || [])[1];   // danach noch einmal: beide Zahlen vom selben Augenblick
  if (["chefin", "master"].includes(drole)) pruefe(`${drole} : Josan ${j}, Schirm ${n}`, j === n || (!n && /nichts/.test(b)), b);
  else pruefe(`${drole} : kein falsches « nichts »`, !/In der Entscheidungsliste wartet nichts/.test(a), a);
  pruefe(`${drole} : der leere Filter widerspricht « Alle ${n} » nicht`, !(n > 0 && /Nichts wartet auf eine Entscheidung/.test(schirm)));
  for (const f of drole === "chefin" ? MEHR : []) { const t = await fragen(f); pruefe(f, t.length > 40 && !/nicht gelesen|undefined|NaN/.test(t), t); await bild(f.replace(/\W+/g, "-").slice(0, 30)); }
}
console.log(`${rot} rouge(s)`); await bank.zu(); process.exit(rot ? 1 : 0);
