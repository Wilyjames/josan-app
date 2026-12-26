// ouvre chaque Ablauf en cours (V2), note sa fiche, puis joue « erledigt / weitergeben » jusqu'à ce que plus rien ne bouge
import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env, OUT = S + "/" + (E.OUT || "abl3"); fs.mkdirSync(OUT, { recursive: true });
const BES = "/home/user/josan-app/docs/plan-1217/compte3/besoins/";
const wieProd = async (db) => { for (const f of ["concept_v2_praeferenzen_1220.sql", "concept-v2-sicht-audit-1220.sql", "concept-v2-dossier-statistik-1220.sql", "concept-v2-dossier-phasen-1220.sql", "concept-v2-dossier-mehrere-auftraege-1220.sql", "fix-v2-ja-veraltet-1220.sql", "concept-v2-pilot-passage-1220.sql"]) { try { await db.exec(fs.readFileSync(BES + f, "utf8")); } catch (e) { console.log("besoin", f, String(e.message).slice(0, 80)); } } };
const b = await bankStarten({ weltFertig: wieProd, karte: E.KARTE || S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
const s = await b.sitzung({ drole: E.WER || "chefin", breite: +(E.BREITE || 1440), planspiel: false, skala: 1 }); const p = s.page;
const w = (ms = 2000) => p.waitForTimeout(ms).then(() => s.ruhig());
const kl = async (sel) => { const ok = await p.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((x) => x.getBoundingClientRect().width > 0); if (!e) return false; e.scrollIntoView({ block: "center" }); e.click(); return true; }, sel); if (ok) await w(); return ok; };
const txt = () => p.evaluate(() => { const e = document.querySelector('[data-anker="abn"]'); const t = [...document.querySelectorAll(".toast,[role=status],[role=alert]")].map((x) => x.innerText).filter(Boolean).join(" | "); return (e ? e.innerText : "ABN ABSENT " + location.pathname).replace(/\s+/g, " ") + (t ? " ## " + t.replace(/\s+/g, " ") : ""); });
const auf = async () => { await s.geh("/tagesberichte_team"); await w(2500); await kl('[data-anker="zentrale.tagesbericht.ablauf"]'); await kl('[data-geste="abn-zurueck"]'); await kl('[data-ansicht="laufend"]'); await kl('[data-geste="abn-alle"]'); };
await auf();
const ids = await p.evaluate(() => [...document.querySelectorAll("[data-ablauf]")].map((x) => x.dataset.ablauf));
console.log("ids", ids.length, [...new Set(ids)].join(" , "));
for (const id of [...new Set(ids)].filter((x) => x !== 'lohn')) {
  await auf(); const ok = await kl(`[data-ablauf="${id}"] button, [data-ablauf="${id}"]`);
  let t = await txt(); console.log(`\n=== ${id} (ouvert ${ok})\n` + t.slice(0, 1100)); await p.screenshot({ path: `${OUT}/${id.replace(/[^a-z0-9]+/gi, "_").slice(0, 60)}-0.png`, fullPage: true });
  for (let n = 1; n <= 14; n++) {
    const vor = s.schreiben.length, v4 = s.http4.length;
    const g = await p.evaluate(() => { const v = (x) => x.getBoundingClientRect().width > 0 && !x.disabled; const l = [...document.querySelectorAll('[data-geste="abn-weitergeben-ja"],[data-geste="abn-erledigt-weiter"],[data-geste="abn-erledigt"],[data-geste^="abn-"]')].filter(v).filter((x) => !/zurueck|abbrechen|alle|aeltester|buendel|katalog/.test(x.dataset.geste)); const e = l[0]; if (!e) return null; e.scrollIntoView({ block: "center" }); const r = e.dataset.geste + " « " + e.innerText.trim() + " »" + (e.dataset.schirm ? " → " + e.dataset.schirm : ""); if (e.dataset.schirm) return "SCHIRM " + r; e.click(); return r; });
    if (!g) { console.log(`  [${n}] plus de geste`); break; }
    if (g.startsWith("SCHIRM")) { console.log(`  [${n}] ${g} (mène à un autre écran, pas joué ici)`); break; }
    await w(); const t2 = await txt();
    console.log(`  [${n}] ${g}\n      écrit: ${s.schreiben.slice(vor).map((x) => x.methode + " " + x.pfad.replace("/rest/v1/", "")).join(", ").slice(0, 300)} | 4xx: ${s.http4.slice(v4).join(" ").slice(0, 200)}\n      ${t2 === t ? "(écran inchangé)" : t2.slice(0, 500)}`);
    if (t2 === t && n > 1) break; t = t2;
  }
  await p.screenshot({ path: `${OUT}/${id.replace(/[^a-z0-9]+/gi, "_").slice(0, 60)}-z.png`, fullPage: true });
}
console.log("\nkonsole", s.konsole.slice(0, 8).join(" || ").slice(0, 800));
await s.zu(); await b.zu(); process.exit(0);
