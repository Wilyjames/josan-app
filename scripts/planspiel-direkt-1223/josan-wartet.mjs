// C4-LOTS-VILLE · 23.12.2026 — « Was brennt? » demandé AVANT que les cas soient lus : Josan dit « werden gerade gelesen », et répond de lui-même dès qu'ils sont là. « Wie viele Schichten sind unbesetzt? » répond sur place. Monde inventé, vraie app.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/josan-wartet.mjs --dist <dist> --karte <CLES.tsv> [--breiten 1440,390] [--bilder d]     rc 0 = tout vert
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), warte = (ms) => new Promise((r) => setTimeout(r, ms));
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).replace(/\s+/g, " ").slice(0, 300)}` : ""}`); if (!w) rot++; };
const bis = async (f, max = 90000) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await warte(30); } return null; };
try {
  const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_1223", "planspiel:josan_antwort_1223"], dist: arg("dist") });
  for (const breite of String(arg("breiten", "1440,390")).split(",").map(Number)) for (const zu of [false, true]) {
    await bank.db.query("delete from public.planspiel_fassung").catch((e) => console.log("     " + e.message));   // sans lecture gardée : la première page est celle « wird gelesen »
    const N = `${breite}${zu ? " · Fenster geschlossen" : ""} · `, s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page, K = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible';
    const bild = async (n) => { if (arg("bilder") && !zu) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `josan-wartet-${breite}-${n}.png`) }); } };
    const stadt = async () => { for (const f of p.frames()) if (/\/stadt(\.html)?(\?|$)/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return f; } catch { /* il part */ } return null; };
    const lies = () => bis(async () => { const f = await stadt(); return f && f.evaluate(() => { const e = document.querySelector("#fenster[open] [data-jo]"); return { bald: !!RE.wird, faelle: !RE.wird, offen: document.getElementById("fenster").open, jo: e ? e.dataset.jo : "", frage: e ? e.querySelector(".jofr").textContent : "", t: e ? e.innerText : "", n: FALL.length }; }); }, 20000);
    const frag = async (f, satz) => { await f.evaluate(() => { const x = document.querySelector("#fenster[open] [data-do=zu]"); if (x) x.click(); act("josan"); }); await f.evaluate((t) => { document.getElementById("josanText").value = t; document.querySelector('[data-do="josanFrage:eigen"]').click(); }, satz); };
    await p.evaluate(() => 1); await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 90000 }); await s.ruhig(15000); await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000);
    await p.click(K); const f1 = await bis(async () => { const f = await stadt(); return f && (await f.evaluate(() => !!RE.wird)) && f; }, 60000);
    if (!f1) { ok(N + "die erste Seite steht, die Fälle fehlen noch", false); await p.context().close(); continue; }
    await frag(f1, "Was brennt?"); const a = await lies(); ok(N + "vorher: „Die Fälle werden gerade gelesen“", /Die Fälle werden gerade gelesen/.test(a.t) && !/nicht bekannt|nicht gelesen/.test(a.t), a.t); await bild("vor");
    if (zu) await f1.evaluate(() => document.querySelector("#fenster [data-do=zu]").click()); const t0 = Date.now();
    const da = await bis(async () => { const x = await lies(); return x && x.faelle && x; }, 60000); await warte(500); const b = await lies();
    ok(N + "die Fälle sind da", !!da, `${Date.now() - t0} ms`); if (!da) { await p.context().close(); continue; }
    if (zu) ok(N + "danach drängt sich nichts auf", !b.offen); else {
      ok(N + "danach: dieselbe Frage, die Antwort von selbst", b.offen && b.frage === "Was brennt?" && /offen/.test(b.t) && !/werden gerade gelesen/.test(b.t), b.t); await bild("nach");
      const f2 = await stadt(); for (const satz of ["Wie viele Schichten sind unbesetzt?", "Wie viele Schichten sind diese Woche unbesetzt?"]) { await frag(await stadt() || f2, satz); const c = await lies(); ok(N + satz, c.jo === "da" && /\d/.test(c.t.replace(c.frage, "").split("Quelle")[0]) && /\d+ Schicht(en sind| ist) diese Woche|jede Schicht besetzt/.test(c.t), c.t); } await bild("unbesetzt");
      ok(N + "läuft nicht über", await (await stadt()).evaluate(() => { const e = document.getElementById("fenster"); return e.scrollWidth <= e.clientWidth + 1; }));
    }
    ok(N + "die Adresse bleibt, kein Assistent", !/assistent/.test(p.url()), p.url()); await p.context().close();
  }
  await bank.zu();
} catch (e) { rot++; console.log("ROT  " + (e.stack || e)); }
console.log(rot ? `${rot} ROT` : "ALLES GRÜN"); process.exit(rot ? 1 : 0);
