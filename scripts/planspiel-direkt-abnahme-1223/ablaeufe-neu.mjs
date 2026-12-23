// Z4-ABLAEUFE · l'écran « Abläufe » dans l'app montée (base d'essai, noms inventés). Clé éteinte puis allumée, plusieurs profils, processeur ×4 plus lent.
//  node scripts/planspiel-direkt-abnahme-1223/ablaeufe-neu.mjs --karte <CLES.tsv> --dist <dir> --bilder <dir> [--profile chefin,qm] [--nur 390]
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
import { registerHooks } from "node:module";
// les fichiers de l'app importent du JSON à la manière de Vite : ici, dit à Node
registerHooks({ load: (url, ctx, weiter) => weiter(url, url.endsWith(".json") ? { ...ctx, format: "json", importAttributes: { type: "json" } } : ctx) });
const { probeDossiers } = await import("../../src/modules/planspiel1215/host/plan1222/ablaeufe/_probe.js");
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; }, KLE = "zwilling:nach_planspiel_1223", BILD = arg("bilder", ".");
const D = probeDossiers().ketten;
{ const x = D.find((d) => d.kette.id === "v7"); x.kette.kontext.folge.schritte.forEach((s) => { s.profil = "chefin"; s.funktion_id = "profil:chefin"; s.funktion_name = "Geschäftsführung"; }); x.lage.forEach((z) => { if (z.aufgabe) z.aufgabe.besitzerRolle = "chefin"; }); }   // une étape à la Geschäftsführung, pour cliquer « Erledigt melden »
const b = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, weltFertig: async (db) => {
  { const y = D.find((d) => d.kette.id === "v9"); y.lage.forEach((z) => { if (z.aufgabe) z.aufgabe.erledigtAm = new Date().toISOString(); }); }   // « Nachtrag » : fini aujourd'hui
  const da = (await db.query("select key, value from public.app_state where key in ('state:ketten','state:koordination')")).rows.map((x) => { let v = x.value; if (typeof v === "string") v = JSON.parse(v); return { key: x.key, value: v, t: Array.isArray(v) ? "Liste" : typeof v }; });
  const K = da.find((x) => x.key === "state:ketten"), Z = da.find((x) => x.key === "state:koordination"); console.log("vorher:", da.map((x) => `${x.key} ${x.t}`).join(", ") || "leer");
  const ketten = [...(K && Array.isArray(K.value) ? K.value : []), ...D.map((x) => ({ ...x.kette, schritte: x.kette.kontext.folge.schritte.map((s) => ({ code: `folge_${s.nr}`, stand: "offen" })) })), { id: "neuer_auftrag:probe-ost", kette: "neuer_auftrag", kontext: { auftragId: "probe-ost", baustelle: "Musterprojekt Ost" }, eroeffnetAm: new Date().toISOString(),   // une chaîne du code qui attend un oui
    schritte: ["baustelle_anlegen", "machbarkeit_entscheiden", "posten_eroeffnen", "material_planen", "unterkunft_pruefen", "einweisung_vorbereiten"].map((code, i) => ({ code, stand: i ? i === 1 ? "zu_genehmigen" : "offen" : "erledigt", am: i ? null : new Date().toISOString() })) }];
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
  if (an && breite === 360 && drole === "chefin") { await p.click('[data-ansicht="mehr"]'); await p.waitForSelector("[data-cockpit]", { timeout: 15000 }).catch(() => {}); await s.ruhig(); console.log("Vorschläge:", await p.evaluate(() => document.querySelectorAll("[data-cockpit]").length), "Teile des alten Schirms"); await p.click('[data-ansicht="laufend"]'); await p.click('[data-ablauf="v3"]'); await p.waitForTimeout(400); console.log("Kopf nach dem Öffnen:", await p.evaluate(() => { const h = document.querySelector("header"), a = document.querySelector(".abn").getBoundingClientRect(); return { kopf: h && Math.round(h.getBoundingClientRect().top), schirm: Math.round(a.top) }; })); await s.bild(`${BILD}/app-detail-360.png`); const v = s.schreiben.length; await p.click('[data-anker="abn.jetzt"] [data-geste="abn-weitergeben"]'); await p.click('[data-anker="abn.jetzt"] [data-geste="abn-weitergeben-ja"]'); await s.ruhig(); console.log("Weitergeben:", (await p.locator(".abn-meldung").innerText().catch(() => "keine Meldung")), s.schreiben.slice(v).map((x) => x.pfad.split("/").pop()).join(",")); await s.bild(`${BILD}/app-weitergeben.png`); }
  if (an && breite === 390) {   // « Erledigt melden », « Neuer Ablauf », puis l'écran rouvert après un rechargement : le dernier résultat gardé d'abord
    const b1 = await p.evaluate(() => ({ band: Math.round(document.querySelector(".zentrale").getBoundingClientRect().height), ersteKarte: Math.round((document.querySelector("[data-karte]") || document.body).getBoundingClientRect().top) })); console.log("Band und erste Karte:", JSON.stringify(b1));
    await p.click('[data-ansicht="neu"]'); await p.waitForSelector('[data-anker="tagesbericht.ablauf.form"]', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300); await s.bild(`${BILD}/app-neu.png`); console.log("Neuer Ablauf:", await p.evaluate(() => { const f = document.querySelector('[data-anker="tagesbericht.ablauf.form"]'); return f && Math.round(f.getBoundingClientRect().top); }));
    await p.click('[data-ansicht="laufend"]'); await p.waitForTimeout(400);
    await p.reload(); await p.waitForSelector(".shell .content", { timeout: 60000 }); await s.geh("/tagesberichte_team"); await p.waitForSelector('[data-anker="zentrale.tagesbericht.ablauf"]', { state: "attached", timeout: 20000 });
    await p.route("**/rpc/zwilling_schirm_ablaeufe_lesen", async (x) => { await new Promise((f) => setTimeout(f, 1500)); await x.fallback(); }); await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const t2 = Date.now(); await r.evaluate((e) => e.click()); await p.waitForSelector("[data-ablauf]", { timeout: 30000 }); console.log("Wieder geöffnet, gleich nach dem Laden:", Date.now() - t2, "ms;", await p.locator('[data-anker="abn.stand"]').innerText().catch(() => "ohne Stand")); await s.bild(`${BILD}/app-stand.png`); await c.send("Emulation.setCPUThrottlingRate", { rate: 1 }); await p.waitForTimeout(2500); await s.ruhig(); console.log("danach:", await p.locator('[data-anker="abn.stand"]').count(), "Stand-Zeile");
    console.log("Bei dir:", await p.locator('[data-gruppe="mir"] [data-ablauf]').allInnerTexts()); await p.click('[data-ablauf="v7"]'); await p.waitForTimeout(300); const v = s.schreiben.length, k = p.locator('[data-geste="abn-erledigt"]').first();
    if (await k.count()) { console.log("Knopf:", await k.innerText()); await s.bild(`${BILD}/app-erledigt.png`); await k.click(); await p.waitForSelector(".abn-meldung"); await p.waitForFunction(() => !document.querySelector('[data-geste="abn-erledigt"]'), null, { timeout: 10000 }).catch(() => console.log("Schritt bleibt stehen")); console.log("Erledigt melden:", await p.locator(".abn-meldung").innerText().catch(() => "keine Meldung"), s.schreiben.length - v, "Schreibungen; jetzt:", await p.locator('[data-anker="abn.jetzt"]').innerText().catch(() => "?")); } else console.log("Erledigt melden: kein Knopf");
  }
  if (an && breite === 412) {   // le oui d'une chaîne, donné ici, puis retiré ; d'abord : l'étape finie en dernier : l'Ablauf quitte « Laufend » et se retrouve sous « Heute erledigt »
    console.log("Heute erledigt:", await p.locator('[data-anker="abn.fertig"]').innerText().catch(() => "keine Zeile"), "| nicht gelesen:", await p.locator(".abn .zn-hinweis").allInnerTexts());
    const kn = p.locator('[data-karte="neuer_auftrag:probe-ost"] [data-geste]').first(); console.log("Kette:", await kn.innerText().catch(() => "keine Karte")); await kn.click(); await p.waitForSelector('[data-anker="abn.ja"] [data-hand]:not([data-hand="liest"])', { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(500);
    const zeig = async (n) => { await p.locator('[data-anker="abn.ja"]').scrollIntoViewIfNeeded().catch(() => {}); console.log(n + ":", (await p.locator('[data-anker="abn.ja"]').innerText().catch(() => "weg")).replace(/\s+/g, " ").slice(0, 700)); await s.bild(`${BILD}/app-ja-${n}.png`); };
    await zeig("vorher"); await p.evaluate(() => { document.documentElement.dataset.theme = "dark"; }); await s.bild(`${BILD}/app-ja-dunkel.png`); await p.evaluate(() => { delete document.documentElement.dataset.theme; }); const v = s.schreiben.length, jaKnopf = p.locator('[data-anker="abn.ja"] button').filter({ hasText: /^\s*(Ja|Übernehmen)/ }).first(); console.log("Knopf:", await jaKnopf.innerText().catch(() => "?")); await jaKnopf.click(); await p.waitForTimeout(3500); await s.ruhig(); await zeig("nachher"); console.log(s.schreiben.length - v, "Schreibungen;", (await p.locator('[data-anker="abn.schritte"]').innerText()).replace(/\s+/g, " ").slice(0, 260));
    const z = p.locator('[data-anker="abn.ja"] button').filter({ hasText: /Rückgängig/ }).first(); if (await z.count()) { await z.click(); await p.waitForTimeout(3000); await zeig("zurueck"); }
  }
  if (an && breite === 1440) {   // le bouton qui débloque : l'ordre des groupes, puis chaque sorte de but, un vrai clic
    console.log("Gruppen:", JSON.stringify(await p.evaluate(() => [...document.querySelectorAll(".abn [data-gruppe]")].map((g) => [g.dataset.gruppe, g.querySelectorAll("[data-karte]").length, [...g.querySelectorAll("[data-geste]")].map((x) => x.innerText.replace(/\n/g, " "))]))));
    const v = p.locator('[data-geste="abn-vertretung"]').first(); if (await v.count()) { await v.click(); await s.ruhig(); console.log("Vertretung:", await p.evaluate(() => [!!document.querySelector(".abn"), (document.querySelector('[data-anker="zentrale.tagesbericht.vertretung"]') || {}).className || "", location.pathname])); await r.evaluate((e) => e.click()); await p.waitForSelector("[data-ablauf]"); } else console.log("Vertretung: keine Karte");
    for (const ziel of await p.evaluate(() => [...new Set([...document.querySelectorAll("[data-schirm]")].map((x) => x.dataset.schirm))])) { await p.locator(`[data-schirm="${ziel}"]`).first().click(); await s.ruhig(); console.log("Schirm", ziel, "→", await p.evaluate(() => [location.pathname, (document.querySelector("h1,h2") || {}).innerText])); await s.geh("/tagesberichte_team"); await s.ruhig(); await r.evaluate((e) => e.click()); await p.waitForSelector("[data-ablauf]"); }
  }
  await s.zu();
};
const profile = arg("profile", "chefin,einsatzleiter,teamleiter,qm").split(",");
const NUR = arg("nur");   // --nur 390,412 : ces largeurs seulement, clé allumée
if (NUR) { await b.kartePosen([KLE]); for (const w of NUR.split(",")) await lauf("chefin", Number(w), true); await b.zu(); process.exit(0); }
await lauf("chefin", 360, false);
await b.kartePosen([KLE]);
for (let i = 0; i < profile.length; i += 2) await Promise.all(profile.slice(i, i + 2).map((d) => lauf(d, 360, true)));
await lauf("chefin", 390, true); await lauf("chefin", 412, true); await lauf("chefin", 1440, true);
await b.zu(); process.exit(0);
