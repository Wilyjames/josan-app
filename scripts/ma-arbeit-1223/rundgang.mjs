// MA-1 · 23.12.2026 — der Rundgang : jede Person × jeder Reiter × jede Breite auf der montierten App (ERFUNDENE Welt). Schreibt Bild, Text, Knöpfe, Konsole, Ablehnungen, Zeit.
//  node scripts/ma-arbeit-1223/rundgang.mjs --port 4811 --aus <dossier> [--wer heute,frei] [--breiten 360,1440] [--reiter heute,plan] [--uhr 09:00]
//  Spricht mit offen.mjs (die Welt bleibt offen), darum dauert eine Runde nur Sekunden.
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, l = (s) => String(s).split(",").filter(Boolean);
const aus = path.resolve(arg("aus")), port = arg("port", 4811); fs.mkdirSync(aus, { recursive: true });
const reiter = l(arg("reiter", "heute,plan,chat,stunden,tank,material,antr,profil")), pruef = arg("pruefen", "");
const einer = async (wer, breite) => (await (await fetch(`http://127.0.0.1:${port}/`, { method: "POST", body: `
  const uhr = ${JSON.stringify(arg("uhr", ""))}; const name = "rg-${wer}-${breite}"; const s = await neu(name, "${wer}", ${breite}, uhr ? { uhr: new Date(new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) + "T" + uhr + ":00+01:00") } : {}); const p = s.page, aus = [{ start: s.zeiten, konsole: [...s.konsole], http4: [...s.http4] }];
  await s.bild("${aus}/${wer}-${breite}-ankunft.jpg");
  const pr = ${JSON.stringify(pruef)} ? await import(${JSON.stringify(pruef)}) : null;
  for (const t of ${JSON.stringify(reiter)}) { s.konsole.length = 0; s.http4.length = 0; const t0 = Date.now(); await p.evaluate((x) => { const b = document.querySelector('[data-anker="ma-tab-' + x + '"]'); if (b) b.click(); else { history.pushState({}, "", "/ma/" + x); dispatchEvent(new PopStateEvent("popstate", { state: {} })); } }, t); await p.waitForTimeout(250); await s.ruhig(6000, 300); const ms = Date.now() - t0;
    await s.bild("${aus}/${wer}-${breite}-" + t + ".jpg", { fullPage: true });
    const d = await p.evaluate(() => ({ ort: location.pathname, text: document.body.innerText, hoch: document.documentElement.scrollHeight, breit: document.documentElement.scrollWidth, knoepfe: [...document.querySelectorAll("button,a[href],[role=button],input,select,textarea,summary")].filter((e) => e.checkVisibility()).map((e) => ({ t: (e.innerText || e.getAttribute("aria-label") || e.placeholder || e.title || "").replace(/\\s+/g, " ").trim().slice(0, 60), a: e.dataset.anker || e.dataset.geste || e.dataset.testid || "", aus: !!e.disabled })) }));
    const css = pr ? (await p.evaluate(pr.pruefen, { telefon: ${breite} <= 414 })).befunde : []; aus.push({ t, ms, ...d, css, konsole: [...s.konsole], http4: [...s.http4] }); }
  await s.zu(); delete S[name]; return aus;` })).text());
const wer = l(arg("wer", "heute,dabei,frei,nacht,fahrer,ersatz,geaendert,neu")), breiten = l(arg("breiten", "360")).map(Number);
const auftraege = wer.flatMap((w) => breiten.map((b) => [w, b])), t0 = Date.now();
await Promise.all([0, 1, 2].map(async (k) => { for (let i = k; i < auftraege.length; i += 3) { const [w, b] = auftraege[i], roh = await einer(w, b); let z; try { z = JSON.parse(roh); } catch { console.log(w, b, roh.slice(0, 600)); continue; }
  fs.writeFileSync(path.join(aus, `${w}-${b}.json`), JSON.stringify(z, null, 1)); for (const x of z.slice(1)) fs.writeFileSync(path.join(aus, `${w}-${b}-${x.t}.txt`), x.text);
  console.log(`${w} ${b} · Start ${z[0].start.app} ms · ` + z.slice(1).map((x) => `${x.t} ${x.ms}ms h${x.hoch}${x.breit > b ? " BREIT" + x.breit : ""}${x.konsole.length ? " K" + x.konsole.length : ""}${x.http4.length ? " R" + x.http4.length : ""}${x.css.length ? " C" + x.css.length : ""}`).join(" | "));
  for (const m of new Set(z.flatMap((x) => [...x.konsole, ...x.http4]))) console.log("    ! " + m.slice(0, 230)); } }));
console.log(`${Math.round((Date.now() - t0) / 1000)} s`);
