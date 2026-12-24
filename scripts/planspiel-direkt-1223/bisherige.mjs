// C4-LOTS-VILLE · 24.12.2026 — « AUS DER BISHERIGEN STADT » (planspiel:bisher_orte_1224) : chaque endroit des versions 1 et 2 s'ouvre depuis la nouvelle ville, au bon endroit. Monde inventé, vraie app.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/bisherige.mjs --dist <dist> --karte <CLES.tsv> [--nur ort,ort] [--bilder d]     rc 0 = tout vert
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), warte = (ms) => new Promise((r) => setTimeout(r, ms));
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).slice(0, 300)}` : ""}`); if (!w) rot++; };
const bis = async (f, max = 90000) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await warte(100); } return null; };
const TAB = (t) => `[data-anker="zentrale.zwilling.mein_zwilling.${t}"]:visible`;
/* endroit → le mot qui prouve qu'on y est */
const BEWEIS = { steuerpult: /Steuerpult des Zwillings/, motor: /Motor einstellen/, verdikte: /Verdikte dieser Woche/, pruefungen: /Rundgang der Prüfungen/, pilot: /Pilot der V2/, quartiere: /QUARTIER/i, liste: /Alles in der Stadt, als Liste/, kennzahlen: /Zähler und Nenner/i, abwaegen: /Reihenfolge beim Abwägen/, ergebnis: /Ergebnis, Beweise, Lektion/, tausch: /Tausch und Erinnerungen/, josan: /Wily fragen/, vergleich: /Vergleich, Strategie und Abwägung/, stadt: /Dein Betrieb als Stadt/ };
const TITEL = ["steuerpult", "motor", "verdikte", "pruefungen", "pilot"];
try {
  const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_1223", "planspiel:bisher_orte_1224"], dist: arg("dist") });
  const NUR = arg("nur", ""), PLAN = [["chefin", 1440, Object.keys(BEWEIS)], ["chefin", 390, ["steuerpult", "pruefungen", "quartiere"]], ["einsatzleiter", 1440, ["verdikte", "kennzahlen"]]];
  for (const [drole, breite, orte0] of PLAN) { const orte = NUR ? orte0.filter((x) => NUR.split(",").includes(x)) : orte0; if (!orte.length) continue;
    const N = `${breite} ${drole} · `, s = await bank.sitzung({ drole, breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page, fehler = []; p.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 160)));
    const bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `bisherige-${breite}-${drole}-${n}.png`) }); } };
    const stadt = async () => { for (const f of p.frames()) if (/\/stadt(\.html)?(\?|$)/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return f; } catch { /* il part */ } return null; };
    await s.geh("/plan"); await s.geh("/mein_zwilling"); await p.waitForSelector(TAB("stadt"), { timeout: 60000 }); await s.ruhig(6000);
    for (const ort of orte) {
      await p.click(TAB("stadt")); const f = await bis(stadt); if (!f) { ok(N + ort + " · die neue Stadt steht", false); break; }
      const kn = f.locator(`#tafelR [data-do="bisher:${ort}"]`); if (!(await bis(() => kn.count(), 30000))) { ok(N + ort + " · eine Zeile in der neuen Stadt", false); continue; }
      /* am Telefon liegt der Abschnitt wie alle Übersichten in einer Zeile (kurz.js): sie nennt die Zahl der Orte, ein Tipp öffnet sie */
      /* ville calme au téléphone (zwilling:ruhe_1224) : le Blatt est levé à « Alles », comme le fait un doigt ; clé éteinte : rien */ const HOCH = async () => { const g = document.getElementById("griff"), r = document.getElementById("rahmen"); if (document.getElementById("ruheSuche") && g && r && r.dataset.blatt) for (let i = 0; i < 2 && r.dataset.blatt !== "gross"; i++) { g.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true })); await new Promise((x) => setTimeout(x, 350)); } }; await f.evaluate(HOCH);
      const gruppe = f.locator('#tafelR details.kuz:not([open]):has([data-do^="bisher:"])'); if (await gruppe.count()) { if (ort === orte[0]) ok(N + "am Telefon eine Zeile mit der Zahl der Orte", /Aus der bisherigen Stadt\s*14/.test(await gruppe.first().locator("summary").innerText().then((x) => x.replace(/\s+/g, " ")))); await gruppe.first().locator("summary").click(); await warte(400); }
      if (ort === orte[0]) {
        const l = await f.evaluate(() => [...document.querySelectorAll('#tafelR [data-do^="bisher:"]')].map((e) => [e.dataset.do.slice(7), Math.round(e.getBoundingClientRect().height), !e.closest("details:not([open])")])); const hat = l.map((x) => x[0]);
        ok(N + "eine Zeile je Ort, offen zu sehen", l.length === (drole === "chefin" ? 14 : 10) && l.every((x) => x[1] >= 44 && x[1] <= 64 && x[2]), JSON.stringify(l)); if (drole !== "chefin") ok(N + "Rundgang, Pilot, Vergleich und Ergebnis nur bei der Leitung", !["pruefungen", "pilot", "vergleich", "ergebnis"].some((x) => hat.includes(x)));
        await kn.scrollIntoViewIfNeeded().catch(() => {}); await warte(400); await bild("liste");
      }
      for (let k = 0; k < 4; k++) { const g = await bis(stadt, 20000); if (!g) break; try { const x = g.locator(`#tafelR [data-do="bisher:${ort}"]`); /* fiel der Tipp genau in den Tausch gegen die frischen Daten und traf die Zeile der Gruppe : wieder öffnen, wie eine Person */ const zu = g.locator('#tafelR details.kuz:not([open]):has([data-do^="bisher:"])'); if (k && await zu.count()) { await zu.first().locator("summary").click({ timeout: 5000 }); await warte(400); } if (breite < 951) await x.tap({ timeout: 5000 }); else await x.click({ timeout: 5000 }); break; } catch (e) { if (!/detached|Timeout/.test(e.message)) throw e; await warte(700); } }
      const da = await bis(async () => { const t = await s.text(".ps1215-tor"); return !(await p.evaluate(() => !!document.querySelector(".pfh"))) && BEWEIS[ort].test(t) ? t : null; }, 90000); await warte(2600);
      const m = BEWEIS[ort].source, lies = () => p.evaluate((w) => { const e = [...document.querySelectorAll(".ps1215-tor *")].find((x) => !x.firstElementChild && x.textContent.trim() === w && x.getClientRects().length); return e ? Math.round(e.getBoundingClientRect().top) : null; }, m), hier = (y) => y != null && y > -40 && y < (breite < 951 ? 844 : 900) * .7;
      /* die Stadt wächst beim Laden in Schüben: der Ort muss zurückkommen und dann drei Messungen lang bleiben */ let wo = 0; if (TITEL.includes(ort)) { let fest = 0; const t = Date.now(); while (fest < 3 && Date.now() - t < 20000) { wo = await lies(); fest = hier(wo) ? fest + 1 : 0; await warte(700); } if (fest < 3) wo = null; }
      ok(N + `${ort} · die bisherige Stadt steht genau dort`, !!da && hier(wo), `Abstand oben ${wo}`); if (!da || ["pruefungen", "quartiere", "kennzahlen", "steuerpult"].includes(ort)) { await bild(ort); if (!da) console.log("     " + (await s.text(".ps1215-tor")).replace(/\s+/g, " ").slice(0, 1500)); }
      await p.click(TAB("ueberblick")); await warte(500);
    }
    await p.click(TAB("stadt")); ok(N + "danach öffnet der Reiter wieder die neue Stadt", !!(await bis(stadt))); ok(N + "keine Fehler der Seite", !fehler.length, fehler.join(" | ")); await s.zu();
  }
} catch (e) { rot++; console.log("ROT  " + (e.stack || e)); }
console.log(rot ? `${rot} ROT` : "ALLES GRÜN"); process.exit(rot ? 1 : 0);
