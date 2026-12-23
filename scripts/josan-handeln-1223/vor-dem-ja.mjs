// ============================================================
//  S2-HANDELN 23.12.2026 — trois restes d'ABNAHME-2, dans l'app entière (monde inventé, aucun hôte réel), rien n'est confirmé :
//  ① qui n'a pas de compte est nommé AVANT le oui, aussi pour Lohn ; ② pendant le contrôle la carte dit « wird geprüft », jamais « so nicht möglich » ;
//  ③ « Was brennt heute? » n'écrit plus « zulässig ».
//    BANK_TMP=<d> node scripts/josan-handeln-1223/vor-dem-ja.mjs --karte <CLES.tsv> [--profile chefin,lohn] [--breite 360] [--bilder <d>] [--dist <d>]
// ============================================================
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = +arg("breite", "360");
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"); const { HEUTE } = await import("../planspiel-abnahme-1222/woche.mjs");
const bank = await bankStarten({ karte: arg("karte"), an: ["josan:zwilling_eins_1223", "planspiel:fassung_1223"], ohne: [], dist: arg("dist") });
let rot = 0; const pruefe = (n, gut, mehr = "") => { if (!gut) rot += 1; console.log(`${gut ? "ok  " : "ROT "} ${breite} · ${n}${mehr ? ` · ${String(mehr).replace(/\s+/g, " ").slice(0, 900)}` : ""}`); };
const A = (x) => `[data-anker="assistent.${x}"]`, morgen = (() => { const d = new Date(`${HEUTE}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10).split("-").reverse().join("."); })();
for (const drole of arg("profile", "chefin,lohn").split(",")) {
  const s = await bank.sitzung({ drole, breite, planspiel: false, ...(breite < 768 ? { hoehe: 780 } : {}) }), p = s.page;
  const bild = async (n) => { if (!arg("bilder")) return; fs.mkdirSync(arg("bilder"), { recursive: true }); await p.locator(A("befehl")).last().scrollIntoViewIfNeeded({ timeout: 1500 }).catch(() => {}); await p.screenshot({ path: path.join(arg("bilder"), `ja-${breite}-${drole}-${n}.png`) }); };
  await s.ruhig(20000, 2500);
  const fragen = async (f, karte) => {
    await s.geh("/assistent"); await s.ruhig(8000, 600);
    await p.evaluate(() => { window.__sub = []; new MutationObserver(() => { const e = [...document.querySelectorAll('[data-anker="assistent.befehl"] .jab-sub')].map((x) => x.innerText).join("|"); if (e && window.__sub.at(-1) !== e) window.__sub.push(e); }).observe(document.body, { childList: true, subtree: true, characterData: true }); });
    const n0 = await p.locator(A("befehl")).count(), feld = p.locator(`${A("frage")} input, ${A("eingabe")}`).last(); await feld.fill(f); await p.locator(A("fragen")).last().click();
    let t = "", alt = "x"; const t0 = Date.now(); while (Date.now() - t0 < 45000) { await p.waitForTimeout(900); t = karte ? ((await p.locator(A("befehl")).count()) > n0 ? await p.locator(A("befehl")).last().innerText() : "") : await p.evaluate(() => document.body.innerText.slice(document.body.innerText.lastIndexOf("\nJosan\n") + 7)); if (t && t === alt && !/liest nach|wird geprüft|werden gelesen|Ich schaue in den Zwilling|wird gelesen/i.test(t)) break; alt = t; }
    return { t, sub: await p.evaluate(() => window.__sub) };
  };
  const a = await fragen("Fordere die fehlenden Ist-Zeiten an", true); await bild("ist");
  pruefe(`${drole} : sans compte, nommés avant le oui`, /Ohne Konto in der App/.test(a.t) && !/nicht gelesen/.test(a.t), a.t); pruefe(`${drole} : états de la carte`, !/nicht möglich/i.test(a.sub[0] || "") && a.sub.length > 0, a.sub.join(" → "));
  if (drole !== "chefin") continue;
  const b = await fragen(`Tausche Bruno Probst-Probe und Cleo Musterfeld am ${morgen}`, true); await bild("tausch"); pruefe("Tausch : « wird geprüft », jamais « nicht möglich »", b.sub.some((x) => /wird geprüft/i.test(x)) && !b.sub.some((x) => /nicht möglich/i.test(x)), `${b.sub.join(" → ")} · ${b.t}`);
  const c = await fragen("Was brennt heute?", false); await bild("brennt"); pruefe("« Was brennt heute? » sans « zulässig »", c.t.length > 60 && !/zulässig/.test(c.t), c.t.split("War das hilfreich")[0]);
}
console.log(`${rot} rouge(s)`); await bank.zu(); process.exit(rot ? 1 : 0);
