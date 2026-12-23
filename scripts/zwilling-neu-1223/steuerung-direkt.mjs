// Z2-STEUERUNG — deux postes et les 15 profils, dans l'APP MONTÉE (build local, base PGlite INVENTÉE, clés de la prod). Aucun hôte réel.
//  node scripts/zwilling-neu-1223/steuerung-direkt.mjs --karte <CLES-PROD.tsv> [--dist <build>] [--teil direkt|profile|rueck|stadt] [--aus <dossier>] [--nur chefin,qm]
//  rueck : un vrai ordre, exécuté par l'app, puis défait ici ; la valeur métier est relue dans la base. stadt : le Stopp demandé depuis la page du Planspiel.
//  direkt : un poste règle et arrête, l'autre le voit sans recharger. Le signal est le vrai chemin de la base (trigger → realtime.send), porté ici jusqu'au
//  canal « zwilling » du navigateur : seul Supabase Realtime lui-même manque. profile : qui entre, et qui voit un bouton qui règle.
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; }, teil = arg("teil", "direkt");
const b = await bankStarten({ karte: arg("karte"), dist: arg("dist") || undefined, an: ["zwilling:nach_planspiel_1223", ...(teil === "stadt" ? ["planspiel:fassung_1223", "planspiel:pupitre_stopp_1217", "planspiel:fassung_stopp_1223"] : [])] });
let gut = 0, rot = 0; const pruefe = (n, ok, mehr = "") => { if (ok) gut++; else rot++; console.log(`${ok ? "OK " : "ROT"} ${n}${mehr ? ` · ${mehr}` : ""}`); };
const hin = async (s) => { await s.page.evaluate(() => { history.pushState({ josanOrt: "/zwilling_regler" }, "", "/zwilling_regler"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/zwilling_regler" } })); }); };

const ohneBlase = async (p, path) => { const st = await p.addStyleTag({ content: ".jd-knopf{visibility:hidden!important}" }); await p.screenshot({ path }); await st.evaluate((x) => x.remove()); }; // Bilder ohne Josans Blase
if (teil === "direkt") {
  await b.db.exec("create schema if not exists realtime; create table if not exists public.bank_signal (n serial, thema text); create or replace function realtime.send(p jsonb, e text, t text, pr boolean) returns void language sql security definer as $$ insert into public.bank_signal (thema) values (t) $$;");
  const A = await b.sitzung({ breite: 360, hoehe: 780, planspiel: false }), B = await b.sitzung({ breite: 1440, hoehe: 900, planspiel: false });
  for (const s of [A, B]) { await hin(s); await s.page.waitForSelector("[data-anker='zst.lage']", { timeout: 40000 }); await s.ruhig(); }
  const kanal = () => [...A.kanaele].find(([t]) => t === "realtime:zwilling"); await A.page.waitForTimeout(500);
  pruefe("le poste A écoute le canal « zwilling »", !!kanal(), [...A.kanaele.keys()].join(", "));
  let letztes = (await b.db.query("select coalesce(max(n), 0) n from public.bank_signal")).rows[0].n, gesendet = 0;
  const post = setInterval(async () => { const r = (await b.db.query("select n, thema from public.bank_signal where n > $1 order by n", [letztes])).rows; for (const z of r) { letztes = z.n; const k = kanal(); if (z.thema !== "zwilling" || !k) continue; gesendet++;
    const p = { type: "broadcast", event: "geaendert", payload: {} }; k[1].ws.send(JSON.stringify(k[1].arr ? [k[1].jr, null, k[0], "broadcast", p] : { join_ref: k[1].jr, ref: null, topic: k[0], event: "broadcast", payload: p })); } }, 50);
  const zeile = (s, id) => s.page.textContent(`[data-bereich=${id}] small`), sehen = async (f, arg0) => { const t = Date.now(); return (await A.page.waitForFunction(f, arg0, { timeout: 15000 }).then(() => true, () => false)) ? Date.now() - t : null; };
  const vor = await zeile(A, "plan"), g = B.page; await g.click("[data-bereich=plan]"); await g.click("[data-bereich=plan] + .zst-auf [data-stufe='2']"); await g.click("[data-geste=zst-uebernehmen]"); await g.waitForSelector(".zst-meldung");
  let ms = await sehen((v) => document.querySelector("[data-bereich=plan] small").textContent !== v, vor); pruefe("un niveau posé sur B se voit sur A sans recharger", ms != null, `${vor} → ${await zeile(A, "plan")} · ${ms} ms après l'écriture`);
  pruefe("les deux postes disent pareil", (await zeile(A, "plan")) === (await zeile(B, "plan")));
  await g.click("[data-geste=zst-alles]"); await g.click("[data-geste=zst-alles-ja]"); ms = await sehen(() => /angehalten/.test(document.querySelector(".zst-lage h2").textContent)); pruefe("« Alles anhalten » sur B se voit sur A", ms != null, `${ms} ms`);
  await g.waitForSelector("[data-geste=zst-alles-start]"); await g.click("[data-geste=zst-alles-start]"); ms = await sehen(() => /arbeitet$/.test(document.querySelector(".zst-lage h2").textContent)); pruefe("« Wieder starten » sur B se voit sur A", ms != null, `${ms} ms`);
  // un ordre décidé ailleurs, et les règles du serveur : un poste ouvert entre-temps ne peut pas écraser
  await A.page.click("[data-bereich=res]"); await A.page.click("[data-bereich=res] + .zst-auf [data-stufe='1']"); const kA = kanal(); A.kanaele.delete("realtime:zwilling");   // A n'entend plus rien
  await g.click("[data-bereich=res]"); await g.click("[data-bereich=res] + .zst-auf [data-stufe='2']"); await g.locator("[data-bereich=res] + .zst-auf [data-geste=zst-uebernehmen]").click(); await g.waitForFunction(() => /Ressourcen/.test((document.querySelector(".zst-meldung") || {}).textContent || ""));
  await A.page.locator("[data-bereich=res] + .zst-auf [data-geste=zst-uebernehmen]").click(); await A.page.waitForSelector(".zst-meldung"); pruefe("A sourd et en retard : son geste n'écrase pas celui de B", /Jemand hat das gerade geändert/.test(await A.page.textContent(".zst-meldung")) && (await b.db.query("select public.zwilling_selbst_wert('ressourcen') w")).rows[0].w === 2, await A.page.textContent(".zst-meldung"));
  A.kanaele.set("realtime:zwilling", kA[1]); clearInterval(post); console.log(`   signaux de la base : ${gesendet}`);
} else if (teil === "rueck") {
  // Le geste « Wirtschafts-Regeln setzen » : une vraie écriture (seuil de qualité), et son vrai chemin de retour.
  const KEY = "state:statistik_wirtschaftregeln", wert = async () => { const r = (await b.db.query("select value from public.app_state where key = $1", [KEY])).rows[0]; try { const v = JSON.parse(r.value); return v.qualitaetMin ?? null; } catch { return null; } };
  const stand = async () => (await b.db.query("select status, ergebnis from public.zwilling_auftraege where schluessel = 'bank-rueck'")).rows[0], bis = async (f, max = 75000) => { const t = Date.now(); while (Date.now() - t < max) { if (await f()) return true; await new Promise((r) => setTimeout(r, 200)); } return false; };
  await b.db.query("insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status) values ('bank-rueck', 'gd.statistik.wirtschaftsAlarme.wirtschaftRegelnSetzen', 'D4.statistik.wirtschaftsAlarme', 'statistik.wirtschaftRegelnSetzen', $1, 4, 'faellig')", [JSON.stringify({ feld: "qualitaetMin", wert: "42" })]);
  const vor = await wert(), t0 = Date.now(), s = await b.sitzung({ breite: 360, hoehe: 780, planspiel: false, skala: 2, uhr: new Date() }), p = s.page; await s.geh("/mein_zwilling");
  await p.clock.fastForward(305000); await s.ruhig(8000); await p.clock.fastForward(21000);   // la file passe à chaque lecture des clés (5 min), après 20 s de calme
  pruefe("l'app exécute l'ordre échu", await bis(async () => (await stand()).status === "ausgefuehrt"), `${JSON.stringify(await stand())} · ${Math.round((Date.now() - t0) / 1000)} s · ${[...new Set(s.rufe.map((r) => r[1].split("/").pop()).filter((x) => /auftrag|auftraege/.test(x)))].join(", ")}`);
  if ((await stand()).status !== "ausgefuehrt") { console.log(s.http4.slice(-8).join("\n"), s.konsole.slice(-6).join("\n")); await b.zu(); process.exit(1); } const mitte = await wert(); pruefe("la valeur métier est écrite", mitte === 42, `${vor} → ${mitte}`);
  await hin(s); const knopf = p.locator("[data-geste=zst-auftrag-zurueck]").first(); pruefe("« Heute » le montre avec Rückgängig", await knopf.waitFor({ timeout: 25000 }).then(() => true, () => false), (await p.textContent("[data-anker='zst.heute']").catch(() => "")).slice(0, 200));
  await knopf.scrollIntoViewIfNeeded(); if (arg("aus")) await ohneBlase(p, `${arg("aus")}/app-rueck-1.png`); await knopf.click(); await p.waitForSelector(".zst-meldung");
  pruefe("Rückgängig : dit, noté au serveur", /Zurückgenommen/.test(await p.textContent(".zst-meldung")) && (await stand()).status === "rueckgaengig", `${await p.textContent(".zst-meldung")} · ${(await stand()).status}`);
  const vorher = ((await stand()).ergebnis || {}).vorher; pruefe("la valeur métier d'avant est revenue", (await wert()) === vorher && vorher !== 42, `${mitte} → ${await wert()}`);
  pruefe("la ligne dit « zurückgenommen », sans second bouton", /zurückgenommen/.test(await p.textContent("[data-anker='zst.heute']")) && !(await p.locator("[data-geste=zst-auftrag-zurueck]").count())); if (arg("aus")) await ohneBlase(p, `${arg("aus")}/app-rueck-2.png`);
} else if (teil === "stadt") {
  const A = await b.sitzung({ breite: 360, hoehe: 780, planspiel: false }), P = await b.sitzung({ breite: 1440, planspiel: false, skala: 2 }), p = P.page, K = "[data-geste='planspiel-reiter-planspiel']";
  await hin(A); await A.page.waitForSelector("[data-anker='zst.lage']", { timeout: 40000 });
  await P.geh("/mein_zwilling"); if (!(await p.waitForSelector(K, { timeout: 15000 }).then(() => true, () => false))) { console.log("   sans onglet :", (await p.evaluate(() => document.body.innerText)).slice(0, 700)); if (arg("aus")) await ohneBlase(p, `${arg("aus")}/app-stadt-0.png`); }
  await p.click(K, { timeout: 5000 }); const bis = async (f, max = 80000) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await new Promise((r) => setTimeout(r, 200)); } return null; };
  const stadt = () => bis(async () => { for (const f of p.frames()) if (/\/stadt(\.html)?(\?|$)/.test(f.url()) && await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return f; return null; });
  const f = await stadt(); pruefe("la page du Planspiel est ouverte", !!f); await P.ruhig(15000); await new Promise((r) => setTimeout(r, 4000)); await bis(async () => { await (await stadt()).evaluate(() => window.eval("act('mauto:2')")); return true; });   // la page se recharge une fois quand les données complètes arrivent
  const kn = (await stadt()).locator("[data-stopp=plan] button"); await kn.waitFor({ timeout: 25000 }); await kn.click(); await p.waitForSelector("[data-pfs-ja]", { timeout: 20000 });
  const frage = await p.locator("[data-pfs]").innerText(); pruefe("la feuille dit ce qui continue", /läuft trotzdem, bis du widersprichst/.test(frage) && /unter „Abläufe & Netz“/.test(frage), frage.replace(/\s+/g, " ").slice(0, 420)); if (arg("aus")) await ohneBlase(p, `${arg("aus")}/app-stadt-1.png`);
  await p.click("[data-pfs-ja]"); await bis(async () => (await b.db.query("select 1 from public.zwilling_bereich_stopp where domaene = 'plan'")).rows.length > 0, 15000);
  await A.page.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); pruefe("la Steuerung de l'autre poste le dit", await A.page.waitForFunction(() => /Angehalten/.test(document.querySelector("[data-bereich=plan] small").textContent), null, { timeout: 15000 }).then(() => true, () => false), await A.page.textContent("[data-bereich=plan] small"));
  await A.page.click("[data-bereich=plan]"); await A.page.click("[data-bereich=plan] + .zst-auf [data-stufe='4']"); await A.page.click("[data-geste=zst-uebernehmen]"); await A.page.waitForSelector(".zst-meldung");
  pruefe("repris depuis la Steuerung", !(await b.db.query("select 1 from public.zwilling_bereich_stopp")).rows.length, await A.page.textContent(".zst-meldung"));
  await p.keyboard.press("Escape"); const g = await stadt(); await g.evaluate(() => window.eval("act('stoppLesen')")); pruefe("la page du Planspiel relit : « läuft »", !!(await bis(async () => /läuft/.test(await g.locator("[data-stopp=plan]").innerText()), 15000)), await g.locator("[data-stopp=plan]").innerText());
} else {
  const { KONTEN } = await import("../r33/boot-bank/welt.mjs"), nur = arg("nur") && arg("nur").split(","), profile = [...new Set(KONTEN.map((k) => k.drole))].filter((d) => !nur || nur.includes(d));
  const eins = async (d) => { const s = await b.sitzung({ drole: d, breite: 360, hoehe: 780, planspiel: false }); await hin(s); await s.page.waitForSelector(".zst", { timeout: 9000 }).catch(() => {}); await s.ruhig(8000);
    const r = await s.page.evaluate(() => ({ da: !!document.querySelector(".zst"), ort: location.pathname, regelt: !!document.querySelector("[data-geste=zst-alles],[data-geste=zst-zurueck],[data-geste=zst-auftrag-zurueck]"), kopf: (document.querySelector(".zst-lage h2,.zst-lage p") || {}).textContent || "" }));
    const fehler = s.konsole.filter((x) => x.startsWith("pageerror")); await s.zu();
    pruefe(`${d} : ${r.da ? (r.regelt ? "voit et règle" : "voit, ne règle pas") : "pas d'accès"}`, r.regelt === (d === "chefin") && !fehler.length, [r.kopf, r.ort, ...fehler].filter(Boolean).join(" · ")); };
  const rest = [...profile]; await Promise.all([0, 1, 2].map(async () => { while (rest.length) { const d = rest.shift(); await eins(d).catch((e) => pruefe(d, false, String(e).slice(0, 160))); } }));
}
await b.zu(); console.log(`${gut} OK, ${rot} ROT`); process.exit(rot ? 1 : 0);
