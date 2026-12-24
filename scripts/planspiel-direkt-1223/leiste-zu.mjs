// C4-LOTS-VILLE · 23.12.2026 — « Mein digitaler Zwilling » DANS LA BARRE DE LA VILLE : le bouton quitte la ville et montre l'écran qui est dessous ; la ville se rouvre ensuite. Monde inventé, vraie app.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/leiste-zu.mjs --dist <dist> --karte <CLES.tsv> [--breiten 1440,390] [--bilder d]     rc 0 = tout vert
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), warte = (ms) => new Promise((r) => setTimeout(r, ms));
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).slice(0, 300)}` : ""}`); if (!w) rot++; };
const bis = async (f, max = 90000) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await warte(80); } return null; };
try {
  const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_1223"], dist: arg("dist") });
  for (const breite of String(arg("breiten", "1440,390")).split(",").map(Number)) {
    const N = breite + " · ", s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page, K = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible';
    const bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `leiste-zu-${breite}-${n}.png`) }); } };
    const stadt = async () => { for (const f of p.frames()) if (/\/stadt(\.html)?(\?|$)/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return f; } catch { /* il part */ } return null; };
    const rahmen = () => p.evaluate(() => !!document.querySelector('[data-anker="planspiel-fassung.host"]'));
    await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 90000 }); await s.ruhig(15000); await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000);
    for (const mal of [1, 2]) {
      await p.click(K); ok(N + `${mal}. Mal: die Stadt steht`, !!(await bis(stadt))); await s.ruhig(12000);
      const f = await bis(stadt), tief = await p.evaluate(() => history.length);
      const kn = '#leiste li.hier .lm';   // die eigene Zeile, wie auch immer das Modul heißt (nav:zwilling_modul_1224)
      if (breite < 951) { await f.evaluate(() => act("menue")); await warte(400); }
      await bild(mal + "-vor"); for (let k = 0; k < 4 && await rahmen(); k++) { const g = await bis(stadt), n = await p.evaluate(() => document.querySelectorAll('.pfh iframe').length); try { if (breite < 951) await g.locator(kn).tap({ timeout: 4000 }); else await g.locator(kn).click({ timeout: 4000 }); break; } catch (e) { if (!/detached|Timeout/.test(e.message)) throw e; console.log(`     Seite getauscht, noch einmal (${n} Rahmen)`); await warte(700); } }   // une lecture neuve peut remplacer la page pendant le clic
      const zu = await bis(async () => !(await rahmen()), 6000); ok(N + `${mal}. Mal: „Mein digitaler Zwilling“ schließt die Stadt`, !!zu); await warte(700);
      ok(N + `${mal}. Mal: der Bildschirm darunter steht da, dieselbe Adresse`, (await p.evaluate(() => location.pathname)) === "/mein_zwilling" && await p.locator(K).isVisible()); ok(N + "keine Einträge im Verlauf des Browsers angehäuft", (await p.evaluate(() => history.length)) <= tief); await bild(mal + "-nach");
      if (!zu) break;
    }
    await p.context().close();
  }
} catch (e) { rot++; console.log("ROT  " + (e.stack || e)); }
console.log(rot ? `${rot} ROT` : "ALLES GRÜN"); process.exit(rot ? 1 : 0);
