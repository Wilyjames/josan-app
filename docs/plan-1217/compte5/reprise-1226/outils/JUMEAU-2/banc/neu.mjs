// l'onglet « + Neu » : ce qu'il propose ; GESTE=1 : démarre le premier choix et lit la base
import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env, OUT = S + "/neu"; fs.mkdirSync(OUT, { recursive: true });
const b = await bankStarten({ karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
const s = await b.sitzung({ drole: E.WER || "chefin", breite: +(E.BREITE || 1440), planspiel: false, skala: 2 }); const p = s.page, w = (ms = 1500) => p.waitForTimeout(ms).then(() => s.ruhig());
await s.geh("/tagesberichte_team"); await w(2500);
const kl = async (sel) => { const ok = await p.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((x) => x.getBoundingClientRect().width > 0); if (!e) return false; e.scrollIntoView({ block: "center" }); e.click(); return true; }, sel); if (ok) await w(); return ok; };
const text = () => p.evaluate(() => (document.querySelector(".abn-neu") || document.querySelector('[data-anker="abn"]') || document.body).innerText.replace(/\n+/g, " / "));
await kl('[data-anker="zentrale.tagesbericht.ablauf"]'); await kl('[data-geste="abn-zurueck"]');
console.log("laufend", await p.evaluate(() => (document.querySelector('[data-ansicht="laufend"]') || {}).innerText));
console.log("neu", await kl('[data-ansicht="neu"]')); await w(2500);
const t = await text(); console.log("modelle", await p.evaluate(() => document.querySelectorAll(".abn-neu [data-ablauf],.abn-neu [data-start]").length)); console.log(t.slice(0, 1500), "…", t.slice(-500));
await p.screenshot({ path: `${OUT}/${E.NAME || "avant"}.png` });
if (E.GESTE) { const e = new Function("return (async (p,s,b,kl,w,text)=>{" + fs.readFileSync(E.GESTE, "utf8") + "})")(); await e(p, s, b, kl, w, text); await p.screenshot({ path: `${OUT}/${E.NAME || "avant"}-geste.png` }); }
console.log("4xx", s.http4.slice(0, 6).join(" || ").slice(0, 700)); await s.zu(); await b.zu(); process.exit(0);
