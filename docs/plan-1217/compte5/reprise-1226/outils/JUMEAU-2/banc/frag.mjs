// WER= VIEWS= DIST= : où se voit « nur für Einsatzleitung und Verwaltung », et le bouton qui demande : le toucher, envoyer, lire la cloche écrite
import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env, z = fs.readFileSync(S + "/b/wily.mjs", "utf8").split("\n").find((l) => l.startsWith("const wieProd"));
const wieProd = new Function("fs", "BES", z + "\nreturn wieProd;")(fs, "/home/user/josan-app/docs/plan-1217/compte3/besoins/");
const b = await bankStarten({ weltFertig: wieProd, karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
await Promise.all(E.WER.split(",").map(async (w) => { try { const s = await b.sitzung({ drole: w, breite: 1440, planspiel: false, skala: 1 }), p = s.page;
  await s.geh("/plan");
  for (const v of E.VIEWS.split(",")) { await s.geh("/" + v); await p.waitForTimeout(7000); await s.ruhig(); await p.evaluate(() => { for (const e of document.querySelectorAll("*")) if (e.scrollHeight > e.clientHeight + 400 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = 1e6; }); await p.waitForTimeout(3000);
    const zu = await p.evaluate(() => { const e = [...document.querySelectorAll("button,summary")].find((x) => /nächsten 4 Wochen/.test(x.innerText)); if (e) { e.scrollIntoView({ block: "center" }); if (e.getAttribute("aria-expanded") === "false" || (e.tagName === "SUMMARY" && !e.parentElement.open)) e.click(); return e.outerHTML.slice(0, 200); } return null; }); await p.waitForTimeout(6000); console.log("falte", zu);
    const r = await p.evaluate(() => ({ satz: document.body.innerText.split("\n").filter((t) => /Einsatzleitung und Verwaltung|nicht lesen darf|Nicht lesbar/i.test(t)).map((t) => t.trim()), knopf: document.querySelectorAll('[data-anker^="josan.relais-"]').length }));
    console.log(w, v, JSON.stringify(r)); const k = p.locator('[data-anker^="josan.relais-"] button').first();
    if (r.knopf) { await k.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${S}/wily/frag-${w}-vor.png` }); await k.click(); await p.waitForTimeout(500); await p.screenshot({ path: `${S}/wily/frag-${w}-offen.png` }); await p.locator('[data-anker="josan.relais-senden"]').click(); await p.waitForTimeout(3500); console.log("   →", (await p.locator('[data-anker^="josan.relais-"]').first().innerText()).replace(/\s+/g, " "), "| schreiben:", s.schreiben.slice(-4).map((x) => x.pfad.replace("/rest/v1/", "") + " " + x.body.slice(0, 140)).join(" || ")); break; } } } catch (e) { console.log(w, "FEHLER", e.message.slice(0, 200)); } }));
await b.zu(); process.exit(0);
