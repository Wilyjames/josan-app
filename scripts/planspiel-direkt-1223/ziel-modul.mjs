// C4-LOTS-VILLE · 23.12.2026 — recette 9.2 : d'un écran de l'app, « Im Leitwerk zeigen » ouvre la nouvelle ville sur la maison de cet écran (app montée, monde inventé, sans planspiel:plan_konzept_1222, comme en production).
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/ziel-modul.mjs --karte <CLES.tsv> [--dist d] [--breiten 1440,390] [--bilder d]      rc 0 = tout vert
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { stadtFinden } = await import("../planspiel-direkt-abnahme-1223/stadt.mjs");
const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_1223"], dist: arg("dist") });
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).slice(0, 300)}` : ""}`); if (!w) rot++; }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
for (const breite of String(arg("breiten", "1440,390")).split(",").map(Number)) {
  const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false }), p = s.page, N = breite + " · "; await p.setViewportSize({ width: breite, height: breite < 700 ? 844 : 900 });
  const bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `ziel-${breite}-${n}.jpg`), type: "jpeg", quality: 78 }); } };
  try {
    for (const [weg, haus] of [["/plan", "mod.einsatzsteuerung"], ["/projekte", "mod.projekte"], ["/unterkunft", "mod.unterkunft"], ["/material", "mod.material"]]) {
      await s.geh(weg); const K = '[data-geste="im-planspiel-zeigen"]', da = await p.waitForSelector(K, { timeout: 60000 }).then(() => true, () => false); ok(`${N}${weg}: der Knopf ist da`, da, da ? "" : await p.evaluate(() => location.pathname)); if (!da) continue; await s.ruhig(4000); const lage = await p.evaluate((K) => { const k = document.querySelector(K), a = document.querySelector('[data-anker="planspiel.modul-link"]'); return [document.querySelectorAll(K).length, a.parentElement.closest("div").offsetTop > 0, Math.round(k.getBoundingClientRect().top + scrollY), Math.round(k.getBoundingClientRect().height)]; }, K); ok(`${N}${weg}: der Knopf steht unten, das Oben bleibt`, lage[0] === 1 && lage[2] > 500, JSON.stringify(lage)); if (weg === "/plan") { await bild("oben"); await p.locator(K).scrollIntoViewIfNeeded(); await bild("knopf"); }
      await p.click(K); const f0 = await stadtFinden(p, 240000); let h = null; for (let i = 0; i < 120 && h !== haus; i++) { h = await (await stadtFinden(p, 20000).catch(() => f0)).evaluate(() => (window.S ? S.haus : null)).catch(() => null); if (h !== haus) await warte(400); }
      ok(`${N}${weg}: die Stadt öffnet ${haus}`, h === haus, h); const t = await (await stadtFinden(p, 20000)).evaluate(() => [sessionStorage.getItem("josan-planspiel-ziel"), document.querySelector("#seite h2")?.innerText]).catch(() => []); ok(`${N}${weg}: einmal gelesen, dann vergessen`, t[0] === null, JSON.stringify(t)); await warte(1200); await bild(haus.slice(4));
    }
    ok(N + "keine Fehler der Seite", !s.konsole.some((x) => /pageerror/.test(x)), s.konsole.filter((x) => /pageerror/.test(x)).slice(0, 2).join(" | "));
  } catch (e) { ok(N + "Essay läuft durch", false, e.message); await bild("fehler"); }
  await s.zu();
}
console.log(rot ? "ROT: " + rot : "ALLES GRÜN"); await bank.zu(); process.exit(rot ? 1 : 0);
