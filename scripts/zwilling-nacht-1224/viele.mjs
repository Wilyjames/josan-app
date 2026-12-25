// ZWILLING-SMART-3 · 25.12.2026 · T5 — TREIZE ORDRES, L'APP MONTÉE À CÔTÉ DU SERVEUR (monde inventé du banc) : la donnée d'essai du TEST (testdaten-ersatz.sql) est posée,
// le serveur juge d'abord (à blanc), puis un bureau s'ouvre et l'app exécute ou refuse. Les deux doivent dire la même chose, et la même que l'attendu. À la fin tout est retiré.
//  SCHREIBT=1 : personne n'a l'app ouverte ; le serveur inscrit lui-même (20261224016800, dans le banc seulement), puis la direction ouvre l'app, le lit et reprend le tout d'un bouton par ordre.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [DIST=…] node scripts/zwilling-nacht-1224/viele.mjs <dossier>   (code 1 si un contrôle est faux ; du lundi au vendredi)
import fs from "node:fs";
import path from "node:path";
import { bankStarten, WURZEL } from "../planspiel-abnahme-1222/bank.mjs";
import { NICHT_GESCHRIEBEN } from "../../src/modules/zwillingNacht/ersatzTun.js";
import * as F from "../../supabase/functions/zwilling-ersatz/rechner.gen.js";
const [aus = "viele"] = process.argv.slice(2), ID = "D1.app.ersatzKette", z = {}, pruef = {}, sql = (n) => fs.readFileSync(path.join(WURZEL, n), "utf8"), D = "scripts/zwilling-nacht-1224/testdaten-ersatz", SCHREIBT = process.env.SCHREIBT === "1", B = Number(process.env.BREITE) || 1440;
const bank = await bankStarten({ karte: process.env.KARTE, ohne: ["autopilot:geld_1214"], ...(process.env.DIST ? { dist: process.env.DIST } : {}),
  an: ["zwilling:nacht_probe_1224", "zwilling:schon_ausgefallen_1224", "zwilling:autopilot_bericht_1224", "zwilling:ersatz_stufe_1224", "zwilling:loest_alles_1224", "zwilling:ersatz_server_1224", ...(SCHREIBT ? [F.ERSATZ_SCHREIBT_SCHALTER] : [])] });
await bank.db.exec(sql("supabase/migrations/20261224011100_ersatz_deckel_hoch_1224.sql"));
await bank.db.query("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, 4, 'eigen') on conflict (ablauf_id) do update set stufe = 4, quelle = 'eigen'", [ID]);
const q = async (s, p) => (await bank.db.query(s, p)).rows, eins = async (t, p) => Object.values((await q(t, p))[0])[0];
const schreib = () => { fs.mkdirSync(aus, { recursive: true }); fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify({ pruef, ...z }, null, 1)); };
const sag = (k, v) => { z[k] = v; schreib(); }, gut = (k, ok) => { pruef[k] = !!ok; schreib(); console.log(ok ? "ok  " : "ROT ", k); };
const plan = async () => JSON.stringify(await q("select w.tag, b.block_index, s.wochentag, z.zeilen_index, z.roh from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id join public.plan_bloecke b on b.id = s.block_id join public.plan_wochen w on w.id = b.woche_id where w.deleted_at is null order by 1, 2, 3, 4"));
const db = { appState: async (k) => { const r = await q("select value from public.app_state where key = $1", [k]); return r.length ? r[0].value : null; }, tuer: async () => null, planWochen: () => q("select tag, to_char(monday,'YYYY-MM-DD') monday from public.plan_wochen where kopf is not null and deleted_at is null order by monday"), planWochenLesen: async (x) => (await eins("select public.netz_plan_wochen_lesen($1::date[])", [x])) || [] };
const server = () => F.ersatzLauf({ karteLesen: () => eins("select value from public.app_config where key = 'read_from'"), standHolen: (x) => F.standLesen({ db, ...x }), nehmen: () => eins("select public.zwilling_ersatz_nehmen()"), speichern: (x, p) => eins("select public.zwilling_ersatz_speichern($1, $2::jsonb)", [x, JSON.stringify(p)]) });
let s = null;
try {
  const vorher = await plan(); await bank.db.exec(sql(`${D}.sql`)); const gelegt = await plan();
  await q("update public.zwilling_auftraege set einspruch_bis = now() - interval '1 minute' where schluessel like 'smart3-probe:%'");
  sag("server", [await server(), await server(), await server()]); gut("der Server hat nur geurteilt, nichts geschrieben", gelegt === (await plan()));
  sag("tick", await eins("select public.vernetzung_tick()"));
  if (SCHREIBT) {
    await q("update public.zwilling_auftraege set einspruch_bis = now() - interval '6 minutes' where schluessel like 'smart3-probe:%'");
    const teile = { karteLesen: () => eins("select value from public.app_config where key = 'read_from'"), standHolen: (x) => F.standLesen({ db, ...x }), kettenLesen: async () => { const t = await db.appState("state:ketten"); return t == null ? null : JSON.parse(t); },
      reifen: () => eins("select public.zwilling_ersatz_reifen()"), schreiben: (a, m, p) => eins("select public.zwilling_ersatz_schreiben($1, $2, $3::jsonb)", [a, m, JSON.stringify(p)]), ablehnen: (a, m, g, t) => eins("select public.zwilling_ersatz_ablehnen($1, $2, $3, $4)", [a, m, g, t]), loslassen: (a, m) => eins("select public.zwilling_ersatz_loslassen($1, $2)", [a, m]) };
    sag("geschrieben", [await F.ersatzSchreiben(teile), await F.ersatzSchreiben(teile), await F.ersatzSchreiben(teile)]); gut("ohne Büro: vier eingesetzt, neun abgelehnt", z.geschrieben.reduce((n, x) => n + x.eingesetzt, 0) === 4 && z.geschrieben.reduce((n, x) => n + x.abgelehnt, 0) === 9);
  }
  const bild = async (n) => { for (const d of [false, true]) { await s.page.evaluate((x) => { if (x) document.documentElement.dataset.theme = "dark"; else delete document.documentElement.dataset.theme; }, d); await s.page.waitForTimeout(300); await s.bild(path.join(aus, `${B}-${d ? "dunkel" : "hell"}-${n}.png`)); } await s.page.evaluate(() => { delete document.documentElement.dataset.theme; }); };
  s = await bank.sitzung({ drole: SCHREIBT ? "chefin" : "einsatzleiter", breite: B, planspiel: false, skala: 2 }); await s.geh("/antr");
  for (let i = 0; i < 100; i++) { if (!(await eins("select count(*)::int from public.zwilling_auftraege where schluessel like 'smart3-probe:%' and status in ('einspruch_frist', 'faellig')"))) break; await s.page.waitForTimeout(1500); }
  await s.ruhig(20000, 900); const r = await q(sql(`${D}-vergleich.sql`)); sag("vergleich", r); console.table(r.map((x) => ({ nr: x.nr, soll: x.soll, server: x.server, app: x.app, satz: String(x.app_satz || "").slice(0, 90) })));
  gut("dreizehn Aufträge", r.length === 13); gut("der Server urteilt wie erwartet", r.every((x) => x.server_soll === "wie erwartet")); gut("die App hat jeden Auftrag erledigt oder abgelehnt", r.every((x) => x.app_server !== "wartet"));
  gut("App und Server sind sich bei jedem einig", r.every((x) => x.app_server === "gleich")); gut("die App nennt denselben Grund", r.every((x) => x.app === "ausgefuehrt" || x.app_satz === NICHT_GESCHRIEBEN[x.server])); sag("summe", await eins("select public.zwilling_ersatz_vergleich()"));
  if (SCHREIBT) {
    await s.geh("/lage"); await s.ruhig(20000, 900); const o = s.page.locator('[data-anker="lage.autopilot-bericht"]').first(); await o.waitFor({ timeout: 60000 }).catch(() => {}); await o.locator('[data-geste="autopilot-bericht-ansehen"]').click().catch(() => {}); await s.page.waitForTimeout(500); await o.scrollIntoViewIfNeeded().catch(() => {});
    sag("lage", (await o.innerText().catch(() => "")).replace(/\s+/g, " ")); gut("die Lage gibt Rechenschaft", /allein erledigt/.test(z.lage) && !/noch nichts allein/.test(z.lage)); await bild("ohne-buero-lage");
    await s.geh("/zwilling_regler"); await s.ruhig(20000, 900); const knopf = s.page.locator('[data-geste="zst-auftrag-zurueck"]'); await knopf.first().waitFor({ state: "attached", timeout: 60000 }).catch(() => {}); await s.page.locator('[data-anker="zst.unten"] > summary').click().catch(() => {}); await s.page.waitForTimeout(500);
    await s.page.locator('[data-anker="zst.heute"]').first().scrollIntoViewIfNeeded().catch(() => {}); await bild("ohne-buero-steuerung"); const alle = async () => { await s.page.getByText(/^Alle von heute/).first().click({ timeout: 3000 }).catch(() => {}); await s.page.waitForTimeout(500); }; await alle(); sag("knoepfe", await knopf.count());
    for (let i = 0; i < 4; i++) { if (!(await knopf.count())) await alle(); if (!(await knopf.count())) break; await knopf.first().click(); await s.page.waitForTimeout(2500); await s.ruhig(20000, 900); }
    const st = await q("select status, count(*)::int n from public.zwilling_auftraege where schluessel like 'smart3-probe:%' group by 1 order by 1"); sag("nachRueckgaengig", st); gut("jeder eingesetzte ist mit dem Knopf der App zurückgenommen", st.some((x) => x.status === "rueckgaengig" && x.n === 4));
    gut("der Plan ist wieder wie vor dem Server", (await plan()) === gelegt);
  }
  sag("konsole", s.konsole.slice(0, 10)); gut("keine Anfrage nach draußen", s.fremd.length === 0); await s.zu(); s = null;
  await bank.db.exec(sql(`${D}-weg.sql`)); gut("zurückgenommen: der Plan ist wie vorher", vorher === (await plan()));
} catch (e) { gut("durchgelaufen", false); sag("fehler", String((e && e.stack) || e).slice(0, 700)); console.log(z.fehler); }
if (s) await s.zu().catch(() => {}); await bank.zu(); process.exit(Object.values(pruef).every(Boolean) ? 0 : 1);
