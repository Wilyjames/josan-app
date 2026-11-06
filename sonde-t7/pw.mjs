// Sonde T7 · B-1 et mi-2/mi-3 sur le VRAI OfflineLeiste (+ FrageHost), Chromium, vite dev 127.0.0.1:5199.
import { chromium } from "/home/user/josan-app/node_modules/playwright/index.mjs";
const b = await chromium.launch();
const URL0 = "http://127.0.0.1:5199/zz-harness.html";
const out = {};
async function neu({ offlineStart = false, chunk404 = false } = {}) {
  const ctx = await b.newContext(); const p = await ctx.newPage(); const logs = [];
  p.on("console", (m) => { if (m.type() === "error") logs.push(m.text().slice(0, 160)); });
  p.on("pageerror", (e) => logs.push("pageerror " + e.message.slice(0, 160)));
  await ctx.route("**/*", (r) => {
    const u = r.request().url();
    if (!/^https?:\/\/(127\.0\.0\.1|localhost)/.test(u)) return r.abort();
    if (chunk404 && /ausstandDatei/.test(u)) return r.fulfill({ status: 404, body: "weg" });
    return r.continue();
  });
  if (offlineStart) await p.addInitScript(() => { Object.defineProperty(navigator, "onLine", { get: () => window.__on === true, configurable: true }); });
  await p.goto(URL0, { waitUntil: "load", timeout: 120000 });
  await p.waitForFunction(() => window.__gerendert === true, null, { timeout: 120000 }); await p.waitForTimeout(1200);
  return { ctx, p, logs };
}
const st = (p) => p.evaluate(() => ({ err: document.getElementById("err")?.textContent || null, log: window.__log.filter((l) => !/^caught/.test(l) || true).slice(-3),
  keinNetz: /Kein Netz/.test(document.body.innerText), text: document.body.innerText.replace(/\s+/g, " ").slice(0, 400),
  meldung: [...document.querySelectorAll(".off-wartend[role=status]")].map((e) => e.innerText).join(" | ") || null, korb: localStorage.getItem("ausstand:papierkorb") || "", file: localStorage.getItem("ausstand:schreiben") || "", dl: window.__dl }));
const hook = (s, logs) => !!s.err || logs.some((l) => /hooks/i.test(l));

// A · monté en ligne, 5 bascules hors ligne ↔ en ligne
{ const { ctx, p, logs } = await neu(); const r = [];
  for (let i = 0; i < 5; i++) { await ctx.setOffline(true); await p.waitForTimeout(500); const a = await st(p); await ctx.setOffline(false); await p.waitForTimeout(500); const c = await st(p);
    r.push({ i, horsLigne: { err: a.err, keinNetz: a.keinNetz }, enLigne: { err: c.err, keinNetz: c.keinNetz } }); }
  out.A_enLigne_5bascules = { r, plante: r.some((x) => x.horsLigne.err || x.enLigne.err) || logs.some((l) => /hooks/i.test(l)), logs: logs.slice(0, 4) }; await ctx.close(); }

// B · monté hors ligne, puis en ligne, puis 5 bascules (événements)
{ const { ctx, p, logs } = await neu({ offlineStart: true }); const r = [];
  r.push({ depart: await st(p).then((s) => ({ err: s.err, keinNetz: s.keinNetz })) });
  for (let i = 0; i < 5; i++) {
    await p.evaluate(() => { window.__on = true; window.dispatchEvent(new Event("online")); }); await p.waitForTimeout(500); const a = await st(p);
    await p.evaluate(() => { window.__on = false; window.dispatchEvent(new Event("offline")); }); await p.waitForTimeout(500); const c = await st(p);
    r.push({ i, enLigne: { err: a.err, keinNetz: a.keinNetz }, horsLigne: { err: c.err, keinNetz: c.keinNetz } }); }
  out.B_horsLigne_puis_5bascules = { r, plante: r.some((x) => x.err || x.enLigne?.err || x.horsLigne?.err) || logs.some((l) => /hooks/i.test(l)), logs: logs.slice(0, 4) }; await ctx.close(); }

const off = (p) => p.evaluate(() => { window.__on = false; window.dispatchEvent(new Event("offline")); });
const on = (p) => p.evaluate(() => { window.__on = true; window.dispatchEvent(new Event("online")); });
// C · bascule pendant qu'une boîte est ouverte (boîte « Version des Kollegen behalten? »), puis on confirme
{ const { ctx, p, logs } = await neu({ offlineStart: true }); await off(p); await p.waitForTimeout(600);
  const avant = await st(p);
  await p.getByRole("button", { name: "Version des Kollegen behalten" }).first().click(); await p.waitForTimeout(400);
  const boite = await p.evaluate(() => { const d = document.querySelector("[role=dialog], [role=alertdialog]"); return d ? d.innerText.replace(/\s+/g, " ").slice(0, 300) : null; });
  await on(p); await p.waitForTimeout(600); const mitten1 = await st(p);
  await off(p); await p.waitForTimeout(600); const mitten2 = await st(p);
  const boiteEncore = await p.evaluate(() => !!document.querySelector("[role=dialog], [role=alertdialog]"));
  await p.locator("textarea, input[type=text]").last().fill("sonde T7"); 
  const okB = p.getByRole("dialog").getByRole("button", { name: "Version des Kollegen behalten" });
  await okB.click().catch(async () => { await p.locator("button", { hasText: "Version des Kollegen behalten" }).last().click(); });
  await p.waitForTimeout(800); const nach = await st(p);
  out.C_boite_ouverte = { boite, boiteSansVerwerfenNiX: boite ? !/Verwerfen|✕/.test(boite) : null, boiteEncoreApresBascules: boiteEncore,
    erreurs: [mitten1.err, mitten2.err, nach.err], logs: logs.slice(0, 4), korbEnthaelt: nach.korb.includes("state:t7"), fileLeer: !nach.file.includes("state:t7"), meldung: nach.meldung }; await ctx.close(); }

// D · chunk ausstandDatei.js en 404 : « Meine Version als Datei sichern » puis « Version des Kollegen behalten »
{ const { ctx, p, logs } = await neu({ chunk404: true, offlineStart: true }); await off(p); await p.waitForTimeout(600);
  await p.getByRole("button", { name: "Meine Version als Datei sichern" }).first().click(); await p.waitForTimeout(1500);
  const d1 = await st(p);
  await p.getByRole("button", { name: "Version des Kollegen behalten" }).first().click(); await p.waitForTimeout(1500);
  const d2 = await st(p); const boite2 = await p.evaluate(() => !!document.querySelector("[role=dialog], [role=alertdialog]"));
  out.D_chunk404 = { datei: { meldung: d1.meldung, dl: d1.dl, korb: d1.korb.includes("state:t7"), resteEnFile: d1.file.includes("state:t7") },
    kollege: { meldung: d2.meldung, boite: boite2, korb: d2.korb.includes("state:t7"), resteEnFile: d2.file.includes("state:t7") }, logs: logs.slice(0, 6) }; await ctx.close(); }

// E · nominal : « Meine Version als Datei sichern » → 1 téléchargement, puis boîte, puis Papierkorb
{ const { ctx, p, logs } = await neu({ offlineStart: true }); await off(p); await p.waitForTimeout(600);
  await p.getByRole("button", { name: "Meine Version als Datei sichern" }).first().click(); await p.waitForTimeout(800);
  const boite = await p.evaluate(() => { const d = document.querySelector("[role=dialog], [role=alertdialog]"); return d ? d.innerText.replace(/\s+/g, " ").slice(0, 200) : null; });
  const dl = await p.evaluate(() => window.__dl);
  await p.locator("textarea, input[type=text]").last().fill("sonde T7 E");
  await p.getByRole("dialog").getByRole("button", { name: "Version des Kollegen behalten" }).click().catch(() => {});
  await p.waitForTimeout(800); const n = await st(p);
  out.E_nominal = { dlAvantBoite: dl, boite, korb: n.korb.includes("state:t7"), fileLeer: !n.file.includes("state:t7"), err: n.err, logs: logs.slice(0, 3) }; await ctx.close(); }

// F · hors ligne RÉEL (le réseau coupé, comme sur le terrain) : les deux boutons du bandeau
{ const { ctx, p, logs } = await neu(); await ctx.setOffline(true); await p.waitForTimeout(600);
  await p.getByRole("button", { name: "Meine Version als Datei sichern" }).first().click(); await p.waitForTimeout(1200); const f1 = await st(p);
  await p.getByRole("button", { name: "Version des Kollegen behalten" }).first().click(); await p.waitForTimeout(1200); const f2 = await st(p);
  const boite = await p.evaluate(() => !!document.querySelector("[role=dialog], [role=alertdialog]"));
  const m = (t) => (t.match(/(Datei konnte nicht[^.]*verworfen|Nichts wurde verworfen|Eingabe verworfen[^.]*\.)/) || [null])[0];
  out.F_horsLigneReel = { datei: { meldung: f1.meldung, dl: f1.dl, resteEnFile: f1.file.includes("state:t7") },
    kollege: { meldung: f2.meldung, boiteOuverte: boite, resteEnFile: f2.file.includes("state:t7") }, logs: logs.slice(0, 6) }; await ctx.close(); }
const F = "Datei konnte nicht gesichert werden — nichts wurde verworfen";
const echecs = [];
const soll = (ok, was) => { if (!ok) echecs.push(was); };
soll(!out.A_enLigne_5bascules.plante, "A plantage");
soll(!out.B_horsLigne_puis_5bascules.plante, "B plantage");
const C = out.C_boite_ouverte; soll(C.boiteSansVerwerfenNiX === true && C.boiteEncoreApresBascules && C.erreurs.every((e) => !e) && C.korbEnthaelt && C.fileLeer, "C boîte/bascule/korb");
const D = out.D_chunk404; soll(D.datei.meldung === F && !D.datei.korb && D.datei.resteEnFile && D.datei.dl === 0, "D datei 404");
soll(!D.kollege.korb && D.kollege.resteEnFile, "D kollege 404 : rien perdu");
const E = out.E_nominal; soll(E.dlAvantBoite === 1 && E.korb && E.fileLeer && !E.err, "E nominal");
soll(out.F_horsLigneReel.datei.meldung === F && out.F_horsLigneReel.datei.resteEnFile, "F datei hors ligne");
out.CONSTAT_kollege_horsLigne_muet = !out.F_horsLigneReel.kollege.meldung && !out.F_horsLigneReel.kollege.boiteOuverte;
out.CONSTAT_kollege_404_muet = !D.kollege.meldung;
out.BILAN = echecs.length ? "ROUGE : " + echecs.join(" ; ") : "VERT (7 attentes)";
console.log(JSON.stringify(out, null, 1)); await b.close();
