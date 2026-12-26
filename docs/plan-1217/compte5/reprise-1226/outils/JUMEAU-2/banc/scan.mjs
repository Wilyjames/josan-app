import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env, OUT = S + "/scan"; fs.mkdirSync(OUT, { recursive: true });
const BES = "/home/user/josan-app/docs/plan-1217/compte3/besoins/";
const wieProd = async (db) => { for (const f of ["concept_v2_praeferenzen_1220.sql", "concept-v2-sicht-audit-1220.sql", "concept-v2-dossier-statistik-1220.sql", "concept-v2-dossier-phasen-1220.sql", "concept-v2-dossier-mehrere-auftraege-1220.sql", "fix-v2-ja-veraltet-1220.sql", "concept-v2-pilot-passage-1220.sql"]) { try { await db.exec(fs.readFileSync(BES + f, "utf8")); } catch (e) {} } };
const b = await bankStarten({ weltFertig: wieProd, karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
for (const d of E.WER.split(",")) for (const br of (E.BREITE || "1440,390").split(",")) {
  let s; try { s = await b.sitzung({ drole: d, breite: +br, planspiel: false, skala: 1, dunkel: !!E.DUNKEL }); } catch (e) { console.log(d, br, "pas de compte :", e.message.slice(0, 60)); continue; }
  const p = s.page; await s.geh("/plan"); await s.geh("/" + (E.VIEW || "mein_zwilling")); await p.waitForTimeout(3500); await s.ruhig();
  const r = await p.evaluate(() => { const w = document.querySelector('[data-anker="mein-zwilling-neu"]') || document.querySelector("main") || document.body;
    const zeilen = [...w.querySelectorAll("li")].filter((x) => x.getBoundingClientRect().width > 0 && !x.querySelector("li")).map((x) => x.innerText.replace(/\s+/g, " ").trim()).filter(Boolean);
    const je = new Map(); for (const z of zeilen) je.set(z, (je.get(z) || 0) + 1);
    const text = w.innerText;
    const breit = [...w.querySelectorAll("*")].filter((x) => { const q = x.getBoundingClientRect(); return q.width > 0 && q.right > innerWidth + 2; }).slice(0, 3).map((x) => (x.className || x.tagName).toString().slice(0, 40) + " → " + Math.round(x.getBoundingClientRect().right));
    return { ort: location.pathname, n: zeilen.length, doppelt: [...je].filter(([, n]) => n > 1).map(([z, n]) => n + "× " + z.slice(0, 110)), maschine: [...new Set((text.match(/\b[a-z]{2,}_[a-z_]{2,}\b|undefined|\bNaN\b|\[object|\bnull\b/g) || []))].slice(0, 8), nichtGelesen: (text.match(/[^\n]*nicht gelesen[^\n]*/g) || []).slice(0, 4), quer: document.documentElement.scrollWidth > innerWidth + 2 ? document.documentElement.scrollWidth : 0, breit, kopf: text.replace(/\s+/g, " ").slice(0, 90) }; });
  console.log(`${d} ${br} ${r.ort} · ${r.n} lignes · ${r.kopf}${r.doppelt.length ? "\n   DOUBLE : " + r.doppelt.join(" || ") : ""}${r.maschine.length ? "\n   MACHINE : " + r.maschine.join(", ") : ""}${r.quer ? "\n   DÉBORDE : page large de " + r.quer + " · " + r.breit.join(" ; ") : r.breit.length ? "\n   hors cadre : " + r.breit.join(" ; ") : ""}${r.nichtGelesen.length ? "\n   nicht gelesen : " + r.nichtGelesen.join(" | ").slice(0, 300) : ""}${s.konsole.filter((x) => !/404|400/.test(x)).length ? "\n   console : " + s.konsole.filter((x) => !/404|400/.test(x)).slice(0, 2).join(" | ").slice(0, 300) : ""}`);
  await p.screenshot({ path: `${OUT}/${E.VIEW || "mz"}-${d}-${br}${E.DUNKEL ? "-dunkel" : ""}.png`, fullPage: true }).catch(() => {}); await s.zu();
}
await b.zu(); process.exit(0);
