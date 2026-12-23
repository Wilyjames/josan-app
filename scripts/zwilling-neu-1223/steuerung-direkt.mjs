// Z2-STEUERUNG — deux postes et les 15 profils, dans l'APP MONTÉE (build local, base PGlite INVENTÉE, clés de la prod). Aucun hôte réel.
//  node scripts/zwilling-neu-1223/steuerung-direkt.mjs --karte <CLES-PROD.tsv> [--dist <build>] [--teil direkt|profile] [--nur chefin,qm]
//  direkt : un poste règle et arrête, l'autre le voit sans recharger. Le signal est le vrai chemin de la base (trigger → realtime.send), porté ici jusqu'au
//  canal « zwilling » du navigateur : seul Supabase Realtime lui-même manque. profile : qui entre, et qui voit un bouton qui règle.
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; }, teil = arg("teil", "direkt");
const b = await bankStarten({ karte: arg("karte"), dist: arg("dist") || undefined, an: ["zwilling:nach_planspiel_1223"] });
let gut = 0, rot = 0; const pruefe = (n, ok, mehr = "") => { if (ok) gut++; else rot++; console.log(`${ok ? "OK " : "ROT"} ${n}${mehr ? ` · ${mehr}` : ""}`); };
const hin = async (s) => { await s.page.evaluate(() => { history.pushState({ josanOrt: "/zwilling_regler" }, "", "/zwilling_regler"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/zwilling_regler" } })); }); };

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
} else {
  const { KONTEN } = await import("../r33/boot-bank/welt.mjs"), nur = arg("nur") && arg("nur").split(","), profile = [...new Set(KONTEN.map((k) => k.drole))].filter((d) => !nur || nur.includes(d));
  const eins = async (d) => { const s = await b.sitzung({ drole: d, breite: 360, hoehe: 780, planspiel: false }); await hin(s); await s.page.waitForSelector(".zst", { timeout: 9000 }).catch(() => {}); await s.ruhig(8000);
    const r = await s.page.evaluate(() => ({ da: !!document.querySelector(".zst"), ort: location.pathname, regelt: !!document.querySelector("[data-geste=zst-alles],[data-geste=zst-zurueck],[data-geste=zst-auftrag-zurueck]"), kopf: (document.querySelector(".zst-lage h2,.zst-lage p") || {}).textContent || "" }));
    const fehler = s.konsole.filter((x) => x.startsWith("pageerror")); await s.zu();
    pruefe(`${d} : ${r.da ? (r.regelt ? "voit et règle" : "voit, ne règle pas") : "pas d'accès"}`, r.regelt === (d === "chefin") && !fehler.length, [r.kopf, r.ort, ...fehler].filter(Boolean).join(" · ")); };
  const rest = [...profile]; await Promise.all([0, 1, 2].map(async () => { while (rest.length) { const d = rest.shift(); await eins(d).catch((e) => pruefe(d, false, String(e).slice(0, 160))); } }));
}
await b.zu(); console.log(`${gut} OK, ${rot} ROT`); process.exit(rot ? 1 : 0);
