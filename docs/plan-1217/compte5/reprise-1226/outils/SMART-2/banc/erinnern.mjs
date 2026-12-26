const { WURZEL, KARTE } = process.env;
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs"); let DB;
try {
  const bank = await bankStarten({ karte: KARTE, zusatz: `\nwindow.__lo = { A: () => import("./lib/zwilling/loesen/ausfuehren.js"), LE: () => import("./modules/planspiel1215/host/plan1222/hand/leihe.js") };\n`, an: ["zwilling:loest_alles_1224"], weltFertig: async (db) => { DB = db;
    await db.query("update public.app_state set value='{}'::jsonb, version=version+1 where key in ('state:conf','state:conf2')"); } });
  const s = await bank.sitzung({ drole: "einsatzleiter", breite: 1440, planspiel: false, uhr: new Date() }); await s.geh("/cockpit"); let da = null;
  for (let i = 0; i < 60 && !da; i++) { da = await s.page.evaluate(async () => { const A = await window.__lo.A(), LE = await window.__lo.LE(); return LE.leiheFuer("21.12-27.12.26") ? A.werJetzt().drole : null; }).catch(() => null); if (!da) await s.page.waitForTimeout(1000); }
  const stand = async (w) => { const t = (await DB.query("select table_name from information_schema.tables where table_schema='public' and table_name ~ 'notif|glocke|meldung'")).rows.map((r) => r.table_name), aus = {};
    for (const n of t) { const r = (await DB.query(`select to_jsonb(x)::text as j from public.${n} x`).catch(() => ({ rows: [] }))).rows.filter((x) => x.j.includes("zwilling-zusage")); if (r.length) aus[n] = r.map((x) => x.j.slice(0, 260)); }
    const k = (await DB.query("select key, value::text as v from public.app_state where value::text like '%zwilling-zusage%' or key ilike '%erinner%'")).rows.map((r) => [r.key, r.v.slice(0, 400)]); console.log(w, JSON.stringify(aus), JSON.stringify(k)); };
  await stand("VORHER");
  const dinge = [0, 1, 2, 3, 4, 5].flatMap((b) => [4, 5, 6].map((d) => ({ id: `schicht:${b}-${d}`, name: `Schicht ${b}-${d}` })));
  console.log("DA", da, JSON.stringify(await s.page.evaluate(async (dinge) => { const A = await window.__lo.A(), e = await A.ausfuehren({ ursache: "zusage", loesung: "zusage-erinnern", dinge }); window.__e = e; return e; }, dinge)).slice(0, 2500));
  await s.page.waitForTimeout(2500); await stand("NACHHER");
  console.log("ZURÜCK", JSON.stringify(await s.page.evaluate(async () => { const A = await window.__lo.A(); return window.__e.zurueck ? A.zuruecknehmen(window.__e.zurueck, window.__e.getan) : "kein Rückgängig"; })).slice(0, 700)); await s.page.waitForTimeout(2500); await stand("DANACH");
  await s.zu(); await bank.zu();
} catch (e) { console.log("ABBRUCH", String(e.stack || e).slice(0, 900)); } process.exit(0);
