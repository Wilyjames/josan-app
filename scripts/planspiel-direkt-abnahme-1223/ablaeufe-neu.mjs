// Z4-ABLAEUFE · l'écran « Abläufe » dans l'app montée (base d'essai, noms inventés). Clé éteinte puis allumée, plusieurs profils, processeur ×4 plus lent.
//  node scripts/planspiel-direkt-abnahme-1223/ablaeufe-neu.mjs --karte <CLES.tsv> --dist <dir> --bilder <dir> [--profile chefin,qm]
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
import { registerHooks } from "node:module";
// les fichiers de l'app importent du JSON à la manière de Vite : ici, dit à Node
registerHooks({ load: (url, ctx, weiter) => weiter(url, url.endsWith(".json") ? { ...ctx, format: "json", importAttributes: { type: "json" } } : ctx) });
const { probeDossiers } = await import("../../src/modules/planspiel1215/host/plan1222/ablaeufe/_probe.js");
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; }, KLE = "zwilling:nach_planspiel_1223", BILD = arg("bilder", ".");
const D = probeDossiers().ketten;
const b = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, weltFertig: async (db) => {
  const da = (await db.query("select key, value from public.app_state where key in ('state:ketten','state:koordination')")).rows.map((x) => { let v = x.value; if (typeof v === "string") v = JSON.parse(v); return { key: x.key, value: v, t: Array.isArray(v) ? "Liste" : typeof v }; });
  const K = da.find((x) => x.key === "state:ketten"), Z = da.find((x) => x.key === "state:koordination"); console.log("vorher:", da.map((x) => `${x.key} ${x.t}`).join(", ") || "leer");
  const ketten = [...(K && Array.isArray(K.value) ? K.value : []), ...D.map((x) => ({ ...x.kette, schritte: x.kette.kontext.folge.schritte.map((s) => ({ code: `folge_${s.nr}`, stand: "offen" })) }))];
  const koord = Z && Z.value && typeof Z.value === "object" && !Array.isArray(Z.value) ? Z.value : {}, todos = [...(koord.todos || []), ...D.flatMap((x) => x.lage.filter((z) => z.aufgabe).map((z) => ({ ...z.aufgabe, titel: z.titel, refTabelle: "ketten", refId: x.kette.id })))];
  for (const [k, v] of [["state:ketten", ketten], ["state:koordination", { ...koord, todos }]]) await db.query("insert into public.app_state(key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
} });
const lauf = async (drole, breite, an) => {
  const s = await b.sitzung({ drole, breite, hoehe: breite < 500 ? 780 : 900, planspiel: false, skala: 2 }), p = s.page;
  await s.geh("/tagesberichte_team"); await s.ruhig();
  const r = p.locator('[data-anker="zentrale.tagesbericht.ablauf"]').first(); await r.waitFor({ state: "attached", timeout: 8000 }).catch(() => {});
  if (!(await r.count())) { console.log(drole, breite, an ? "AN" : "AUS", "kein Reiter Abläufe"); await s.zu(); return; }
  const c = await s.ctx.newCDPSession(p); await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await p.evaluate(() => { window.LANG = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.LANG.push(Math.round(e.duration)))).observe({ type: "longtask" }); });
  const n = s.rufe.length, t = Date.now(); await r.evaluate((e) => e.click());
  await p.waitForSelector(an ? "[data-ablauf], p.abn-kasten:not([role]), .abn .zn-hinweis" : "[data-cockpit], .tb-ablauf", { timeout: 60000 }).catch(() => console.log("nichts erschienen"));
  const ms = Date.now() - t; await c.send("Emulation.setCPUThrottlingRate", { rate: 1 }); await s.ruhig();
  const m = await p.evaluate(() => ({ karten: document.querySelectorAll("[data-ablauf]").length, neu: document.querySelectorAll(".abn").length, alt: document.querySelectorAll("[data-cockpit]").length, quer: document.documentElement.scrollWidth - innerWidth, wahl: (document.querySelector(".abn-wahl") || {}).innerText, lang: window.LANG }));
  console.log(JSON.stringify({ drole, breite, an, ms, rufe: s.rufe.slice(n).map((x) => x[1].split("/").pop()), ...m, fehler: s.konsole.slice(0, 3), http4: s.http4.slice(0, 3) }));
  const el = p.locator(".abn").first(); if (an && (await el.count())) await p.mouse.wheel(0, 0); await s.bild(`${BILD}/app-${drole}-${breite}-${an ? "an" : "aus"}.png`);
  if (an && breite === 360 && drole === "chefin") { await p.click('[data-ansicht="mehr"]'); await s.ruhig(); console.log("Vorschläge:", await p.evaluate(() => document.querySelectorAll("[data-cockpit]").length), "Teile des alten Schirms"); await p.click('[data-ansicht="laufend"]'); await p.click('[data-ablauf="v3"]'); await p.waitForTimeout(400); console.log("Kopf nach dem Öffnen:", await p.evaluate(() => { const h = document.querySelector("header"), a = document.querySelector(".abn").getBoundingClientRect(); return { kopf: h && Math.round(h.getBoundingClientRect().top), schirm: Math.round(a.top) }; })); await s.bild(`${BILD}/app-detail-360.png`); const v = s.schreiben.length; await p.click('[data-anker="abn.jetzt"] [data-geste="abn-weitergeben"]'); await s.ruhig(); console.log("Weitergeben:", (await p.locator(".abn-meldung").innerText().catch(() => "keine Meldung")), s.schreiben.slice(v).map((x) => x.pfad.split("/").pop()).join(",")); await s.bild(`${BILD}/app-weitergeben.png`); }
  if (an && breite === 1440) {   // le bouton qui débloque : l'ordre des groupes, puis chaque sorte de but, un vrai clic
    console.log("Gruppen:", JSON.stringify(await p.evaluate(() => [...document.querySelectorAll(".abn [data-gruppe]")].map((g) => [g.dataset.gruppe, g.querySelectorAll("[data-karte]").length, [...g.querySelectorAll("[data-geste]")].map((x) => x.innerText.replace(/\n/g, " "))]))));
    const v = p.locator('[data-geste="abn-vertretung"]').first(); if (await v.count()) { await v.click(); await s.ruhig(); console.log("Vertretung:", await p.evaluate(() => [!!document.querySelector(".abn"), (document.querySelector('[data-anker="zentrale.tagesbericht.vertretung"]') || {}).className || "", location.pathname])); await r.evaluate((e) => e.click()); await p.waitForSelector("[data-ablauf]"); } else console.log("Vertretung: keine Karte");
    for (const ziel of await p.evaluate(() => [...new Set([...document.querySelectorAll("[data-schirm]")].map((x) => x.dataset.schirm))])) { await p.locator(`[data-schirm="${ziel}"]`).first().click(); await s.ruhig(); console.log("Schirm", ziel, "→", await p.evaluate(() => [location.pathname, (document.querySelector("h1,h2") || {}).innerText])); await s.geh("/tagesberichte_team"); await s.ruhig(); await r.evaluate((e) => e.click()); await p.waitForSelector("[data-ablauf]"); }
  }
  await s.zu();
};
const profile = arg("profile", "chefin,einsatzleiter,teamleiter,qm").split(",");
await lauf("chefin", 360, false);
await b.kartePosen([KLE]);
for (let i = 0; i < profile.length; i += 2) await Promise.all(profile.slice(i, i + 2).map((d) => lauf(d, 360, true)));
await lauf("chefin", 1440, true);
await b.zu(); process.exit(0);
