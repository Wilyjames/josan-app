// C4-ABNAHME-3 · 23.12.2026 — SEPT ÉPREUVES qui disent quand un défaut de prets/C4-ABNAHME-3.md est réparé. Sortie 0 = vert, 1 = rouge, 2 = pas de verdict.
// Hors de __tests__ exprès : une épreuve rouge n'arrête aucune chaîne. Rien n'est écrit, tout est inventé.
//   node scripts/planspiel-direkt-wege-1223/proben.mjs M1 <CLES….tsv> <bus>     Material fehlt → die Einsatzleitung sagt es auch
//   node scripts/planspiel-direkt-wege-1223/proben.mjs M2 <CLES….tsv> <bus>     nur die Uhr rückt vor → die Stadt folgt
//   node scripts/planspiel-direkt-wege-1223/proben.mjs M3 <bus>                 ein Raum nicht gelesen → der Satz oben sagt es
//   node scripts/planspiel-direkt-wege-1223/proben.mjs M4 <CLES….tsv> <bus> [profil]   was ein Profil nicht sehen darf, steht nicht als leer, „Nichts zu tun“ oder „ohne Begründung“ da (ohne Angabe: fuhrpark ; auch verwaltung, einsatzleiter)
//   node scripts/planspiel-direkt-wege-1223/proben.mjs D1 <bus>                 jeder Raumreiter lässt sich anklicken (1440, 1280, 390)
//   node scripts/planspiel-direkt-wege-1223/proben.mjs V1 <bus>                 im Vollbild lässt sich die Tafel mit Finger und Rad bis zum Handgriff ziehen
//   node scripts/planspiel-direkt-wege-1223/proben.mjs V2 <bus>                 nach dem Tippen auf dem Telefon steht die Meldung im Bild
// V1 : BREITE=390 joue une seule largeur. V1 und V2 : CSS="…" legt ein Heilmittel zur Probe über die Seite, ohne eine Datei zu ändern.
// <bus> = la racine d'un dépôt sur reprise/plan-1217. M1, M2 et M4 se lancent dans un dépôt où les branches du direct sont réunies ; M3, D1, V1 et V2 n'ont besoin que du bus.
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { createRequire } from "node:module"; import { execFileSync } from "node:child_process";
process.on("uncaughtException", (e) => { console.log("  " + String(e.stack || e).split("\n").slice(0, 3).join(" ")); console.log("KEIN URTEIL"); process.exit(2); });
const [was, ...arg] = process.argv.slice(2), HIER = path.dirname(fileURLToPath(import.meta.url));
const ende = (rot, zeilen) => { for (const z of zeilen) console.log("  " + z); console.log(`${was}: ${rot === null ? "KEIN URTEIL" : rot ? "ROT" : "GRÜN"}`); process.exit(rot === null ? 2 : rot ? 1 : 0); };
const tagUm = (h) => { const t = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date()), z = new Date(`${t}T12:00:00Z`), off = +new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", hourCycle: "h23" }).format(z) - 12; return `${t}T${h}+0${off}:00`; };

async function motor() {
  const [karte, bus] = arg; if (!bus) ende(null, ["Aufruf: proben.mjs " + was + " <CLES….tsv> <bus>"]);
  const M = await import("./bank-daten.mjs"); M.uhrStellen(tagUm(was === "M2" ? "02:30:00" : "10:00:00"));
  const B = await M.oeffnen({ karte, bus: path.resolve(bus, "docs/plan-1217/planspiel-direkt-1223") });
  const da = new Set(B.teile.map((t) => t.name)), fehlt = ["bau", "einzel", "haeuser"].filter((n) => !da.has(n)); if (fehlt.length) ende(null, ["In diesem Stand fehlen die Teile: " + fehlt.join(", ")]);
  return { M, B };
}
const raum = (D1, haus) => (D1.h[haus] && (D1.h[haus].r || [])).flatMap((r) => r.d).map((i) => D1.o[i]);

if (was === "M1") {
  const { B } = await motor(), K = B.kontextNeu({ sb: B.sb, jetzt: Date.now(), profil: "chefin" }); await B.laufen(K, B.teile); const D1 = K.werte.get("D1"); if (!D1) ende(null, ["D1 nicht geliefert"]);
  // les Schichten que le Wochenplan retient pour du Material, et la même Schicht chez l'Einsatzleitung
  const offen = [...new Map(raum(D1, "wochenplan").filter((o) => o.a === "schicht" && o.b.some((b) => /^Material/.test(b[0]) && /^(w|x)$/.test(b[1]))).map((o) => [o.n + o.u, o])).values()], bei = raum(D1, "einsatzleitung"), zeilen = []; let rot = 0, n = 0;
  for (const o of offen) { const tag = (/^\d\d\.\d\d\.\d{4}/.exec(o.u) || [])[0], uhr = (/\d\d:\d\d–\d\d:\d\d/.exec(o.u) || [])[0], e = bei.find((x) => x.a === "schicht" && x.n === o.n && x.u.includes(tag) && (!uhr || JSON.stringify(x.q).includes(uhr))); if (!e) continue; n += 1;
    const sagt = e.z !== "ok" && /material|lager/i.test(e.g + (e.q ? e.q[3] : "")), gut = sagt || (e.z !== "ok" && !/nichts, was gelesen/.test(e.q[3]) && /material|lager/i.test(JSON.stringify(e.q))); if (!gut) rot += 1; zeilen.push(`${o.n} ${tag}: Wochenplan „${o.b.find((b) => /^Material/.test(b[0]))[0]}“ · Einsatzleitung ${e.z}, fehlt: „${e.q[3]}“ ${gut ? "gut" : "← sagt es nicht"}`); }
  await B.zu(); ende(n ? rot > 0 : null, n ? zeilen : ["Keine Schicht mit offenem Material in beiden Häusern"]);
}
if (was === "M2") {
  // die Nacht von gestern 22:00 bis heute 06:00 : um 02:30 läuft sie, um 10:00 ist sie vorbei. Dazwischen ändert sich keine Tabelle.
  const { M, B } = await motor(), lauf = async (K, nur) => { await B.laufen(K, B.teile, nur ? { nur } : {}); return K; }, neu = (alt) => B.kontextNeu({ sb: B.sb, jetzt: Date.now(), profil: "chefin", ...(alt ? { alt } : {}) });
  const K1 = await lauf(neu()), text = (K) => { const h = K.werte.get("D1").h; return Object.fromEntries(["einsatzleitung", "wochenplan", "mitarbeiter", "sakra", "berichte"].map((k) => [k, h[k].a + " | " + h[k].r.map((r) => r.n + " " + r.d.length).join(", ")])); }, nacht = text(K1);
  M.uhrStellen(tagUm("10:00:00")); const nur = B.betroffen(B.teile, ["uhr"]), K2 = await lauf(neu(K1), nur), uhr = text(K2), ganz = text(await lauf(neu()));
  await B.zu(); const zeilen = [], anders = Object.keys(ganz).filter((k) => ganz[k] !== nacht[k]), alt = Object.keys(ganz).filter((k) => ganz[k] !== uhr[k]);
  for (const k of alt) zeilen.push(`${k}: nach der Uhr „${uhr[k].slice(0, 110)}“ · richtig wäre „${ganz[k].slice(0, 110)}“`);
  ende(anders.length ? alt.length > 0 : null, zeilen.length ? zeilen : [anders.length ? "Alle Häuser folgen der Uhr: " + anders.join(", ") : "Zwischen Nacht und Tag ändert sich in dieser Welt nichts"]);
}
if (was === "M4") {
  const [karte, bus, profil = "fuhrpark"] = arg; if (!bus) ende(null, ["Aufruf: proben.mjs M4 <CLES….tsv> <bus> [profil]"]); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "probe-")), b = path.resolve(bus, "docs/plan-1217/planspiel-direkt-1223");
  for (const p of ["chefin", profil]) { execFileSync("node", [path.join(HIER, "daten-bauen.mjs"), path.resolve(karte), b, path.join(tmp, p)], { stdio: "ignore", env: { ...process.env, PROFIL: p, UHR: tagUm("10:00:00") } }); if (!fs.existsSync(path.join(tmp, p, "d1.json"))) ende(null, [`${p}: D1 nicht geliefert`]); }
  let aus = "", rot = false; try { aus = execFileSync("node", [path.join(HIER, "verborgen.mjs"), path.join(tmp, "chefin"), path.join(tmp, profil)], { encoding: "utf8" }); } catch (e) { rot = e.status === 1; aus = String(e.stdout || ""); if (!rot) ende(null, [String(e.message).slice(0, 200)]); }
  fs.rmSync(tmp, { recursive: true, force: true }); ende(rot, aus.trim().split("\n").filter((z) => /^==|FALSCHE|NICHTS|OHNE/.test(z)).map((z) => z.trim()));
}
if (was === "M3" || was === "D1") {
  const [bus] = arg; if (!bus) ende(null, [`Aufruf: proben.mjs ${was} <bus>`]); const wurzel = path.resolve(bus, "docs/plan-1217"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "probe-")), datei = path.join(tmp, "muster.html");
  const daten = path.join(tmp, "daten"), seite = (...x) => execFileSync("node", [path.join(HIER, "seite-bauen.mjs"), wurzel, tmp, ...x], { stdio: "ignore" });
  seite(); let HAUS1 = null;
  if (was === "M3") {
    // l'exemplaire anonyme, avec deux pièces vides rendues « nicht gelesen », comme le Bauer « haeuser » les livre
    fs.mkdirSync(daten); for (const n of ["d1", "d2"]) fs.copyFileSync(path.join(tmp, "muster-daten", n + ".json"), path.join(daten, n + ".json"));
    const d3 = JSON.parse(fs.readFileSync(path.join(tmp, "muster-daten", "d3.json"))), pf = path.join(tmp, "echt/bau/zusatz-profil.json"); if (!d3.profil) d3.profil = JSON.parse(fs.readFileSync(pf)); fs.writeFileSync(path.join(daten, "d3.json"), JSON.stringify(d3));
    const d1 = JSON.parse(fs.readFileSync(path.join(daten, "d1.json"))); HAUS1 = Object.keys(d1.h).filter((k) => !d1.h[k].a && d1.h[k].r.filter((r) => !r.d.length).length >= 2).slice(0, 3);
    if (HAUS1[2]) d1.h[HAUS1[2]].r.forEach((r) => { r.d = []; if (r.i) r.i = []; });   // la troisième : rien de lu du tout, comme la Verwaltung chez l'Einsatzleiter
    for (const k of HAUS1) { d1.h[k].ng = [...(d1.h[k].ng || []), "Konten"]; for (const r of d1.h[k].r.filter((x) => !x.d.length).slice(0, k === HAUS1[2] ? 99 : 2)) r.l = "Konten: nicht gelesen."; } fs.writeFileSync(path.join(daten, "d1.json"), JSON.stringify(d1)); seite(daten); }
  const b = await createRequire(import.meta.url)("playwright").chromium.launch(), zeilen = []; let rot = 0, n = 0;
  for (const w of was === "M3" ? [1440] : [1440, 1280, 390]) {
    const p = await b.newPage({ viewport: { width: w, height: w > 500 ? 900 : 844 } }); await p.goto("file://" + datei); if (!(await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 30000 }).then(() => true, () => false))) { await b.close(); ende(null, ["Die Seite startet nicht"]); }
    const haeuser = HAUS1 || await p.evaluate(() => Object.keys(HAUS).filter((k) => !/^(bs|ma|mod|bed|ort|g\d)/.test(k) && HAUS[k].r.length > 1)); let zu = 0, alle = 0;
    for (const k of haeuser) {
      await p.evaluate((x) => { S.ruhig = true; act("haus:" + x); }, k); await p.waitForTimeout(350);
      if (was === "M3") { n += 1; const t = await p.evaluate(() => document.querySelector("#innenKopf .antw").innerText.trim()); const gut = /nicht gelesen|was gelesen ist/i.test(t); if (!gut) rot += 1; zeilen.push(`${k}: Räume „Konten: nicht gelesen.“ · oben steht „${t}“ ${gut ? "gut" : "← sagt es nicht"}`); continue; }
      const r = await p.evaluate(() => [...document.querySelectorAll("#raumtabs [data-raum]")].map((e) => { const q = e.getBoundingClientRect(), t = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return e.contains(t); })); alle += r.length; zu += r.filter((x) => !x).length; }
    if (was === "D1") { n += alle; rot += zu; zeilen.push(`${w}: ${zu} von ${alle} Reitern verdeckt (${haeuser.length} Häuser)`); } await p.close(); }
  await b.close(); fs.rmSync(tmp, { recursive: true, force: true }); ende(n ? rot > 0 : null, zeilen);
}
if (was === "V1" || was === "V2") {
  const [bus] = arg; if (!bus) ende(null, [`Aufruf: proben.mjs ${was} <bus>`]); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "probe-")); execFileSync("node", [path.join(HIER, "seite-bauen.mjs"), path.resolve(bus, "docs/plan-1217"), tmp], { stdio: "ignore" });
  // le Chromium COMPLET : le « headless shell » ne fait pas défiler à la molette ni au doigt en plein écran, même une page vide (vérifié le 23.12.2026)
  const EXE = process.env.CHROMIUM || "/opt/pw-browsers/chromium"; if (!fs.existsSync(EXE)) ende(null, ["Das vollständige Chromium fehlt: CHROMIUM=<Pfad> angeben"]);
  const b = await createRequire(import.meta.url)("playwright").chromium.launch({ executablePath: EXE }), zeilen = []; let rot = 0, n = 0;
  for (const [w, h] of was === "V1" ? [[390, 844], [844, 390], [820, 1180], [1440, 900]].filter((x) => !process.env.BREITE || +process.env.BREITE === x[0]) : [[390, 844]]) for (const voll of was === "V1" ? [false, true] : [false]) {
    const finger = w < 1000, c = await b.newContext({ viewport: { width: w, height: h }, isMobile: finger, hasTouch: finger }), p = await c.newPage(), cdp = await c.newCDPSession(p);
    await p.goto("file://" + path.join(tmp, "muster.html")); if (!(await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 30000 }).then(() => true, () => false))) { await b.close(); ende(null, ["Die Seite startet nicht"]); }
    if (process.env.CSS) await p.addStyleTag({ content: process.env.CSS });
    // jamais scrollIntoView : lui défile aussi ce qu'une personne ne peut pas bouger
    const wo = (s) => p.evaluate((x) => { const e = document.querySelector(x); if (!e) return null; const q = e.getBoundingClientRect(), a = q.x + q.width / 2, y = q.y + q.height / 2, z = document.elementFromPoint(a, y); return { x: a, y, frei: !!z && e.contains(z) }; }, s);
    const da = async (s) => { const q = await wo(s); return q && q.frei && q.y > 0 && q.y < h ? q : null; }, druck = async (q) => { if (finger) await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y); await p.waitForTimeout(450); };
    const zieh = async () => { const t = await p.evaluate(() => { const q = document.getElementById("seite").getBoundingClientRect(); return { x: q.x + q.width / 2, y: (Math.max(q.y, 0) + Math.min(q.bottom, innerHeight - 170)) / 2 }; }); const y0 = Math.max(200, Math.min(h - 60, t.y + 90));
      if (!finger) { await p.mouse.move(t.x, t.y); await p.mouse.wheel(0, 240); } else { const te = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y == null ? [] : [{ x: t.x, y }] }); await te("touchStart", y0); for (let k = 1; k <= 10; k += 1) { await te("touchMove", Math.max(6, y0 - 22 * k)); await p.waitForTimeout(16); } await te("touchEnd"); } await p.waitForTimeout(500); };
    const holen = async (s) => { for (let i = 0; i < 14; i += 1) { const q = await da(s); if (q) return q; await zieh(); } return da(s); };
    if (voll) { const q = await da('#werkzeug [data-do="voll"]'); if (q) await druck(q); await p.waitForTimeout(500); if (!(await p.evaluate(() => !!document.fullscreenElement))) { zeilen.push(`${w} × ${h}: kein echtes Vollbild`); rot += 1; n += 1; await c.close(); continue; } }
    // un lieu avec une chose qui a un Handgriff ; la pièce est choisie, tout le reste se fait à la main
    await p.evaluate(() => { for (const k of ["fuhrpark", ...Object.keys(HAUS)]) { const h = HAUS[k]; if (!h || h.modul) continue; const i = h.r.findIndex((r) => r[3].some((d) => OBJ[d].h.length)); if (i < 0) continue; S.ruhig = true; act("haus:" + k); act("raum:" + i); window.__i = i; const j = h.r[i][3].findIndex((d) => OBJ[d].h.length); window.__s = `#seite [data-ding="${i}:${j}"]`; return; } }); await p.waitForTimeout(700);
    await p.evaluate(() => { if (S.raum !== window.__i) document.querySelector(`#raumtabs [data-raum="${window.__i}"]`).click(); window.scrollTo(0, 0); }); await p.waitForTimeout(400);
    if (process.env.BILD) await p.screenshot({ path: `${process.env.BILD}-${w}-${voll ? 1 : 0}-a.png` }); const sel = await p.evaluate(() => (document.querySelector(window.__s) ? window.__s : '#seite [data-ding]')), d = await holen(sel); if (d) await druck(d); const g = d ? await holen('#seite [data-do^="geste:"]') : null; n += 1; if (process.env.BILD) await p.screenshot({ path: `${process.env.BILD}-${w}-${voll ? 1 : 0}-b.png` });
    if (was === "V1") { if (!g) rot += 1; zeilen.push(`${w} × ${h}${voll ? " Vollbild" : ""}: Ding ${d ? "erreicht" : "NICHT erreichbar"}, Handgriff ${g ? "erreicht" : "NICHT erreichbar"}`); }
    else if (!g) { n -= 1; } else { await p.evaluate(() => { const e = document.getElementById("toast"); e.textContent = "Probe: eine Meldung"; e.hidden = false; }); await p.waitForTimeout(250); const q = await p.evaluate(() => { const e = document.getElementById("toast").getBoundingClientRect(); return { oben: Math.round(e.top), unten: Math.round(e.bottom), gerollt: Math.round(scrollY) }; }), gut = q.oben >= 0 && q.unten <= h; if (!gut) rot += 1; zeilen.push(`${w} × ${h}, ${q.gerollt} nach unten gezogen: Meldung bei ${q.oben} bis ${q.unten}, Bild 0 bis ${h} ${gut ? "gut" : "← nicht zu sehen"}`); }
    await c.close();
  }
  await b.close(); fs.rmSync(tmp, { recursive: true, force: true }); ende(n ? rot > 0 : null, zeilen);
}
ende(null, ["Unbekannt. M1, M2, M3, M4, D1, V1 oder V2"]);
