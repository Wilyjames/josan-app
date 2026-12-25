// ZWILLING-SMART-3 · 25.12.2026 · T5 — LA NUIT : LE BUREAU MONTÉ À CÔTÉ DU SERVEUR, sur les mêmes données (monde inventé du banc). Le bureau ouvre la Lage et calcule
// demain ; ce qu'il garde sur l'appareil (merken.js : empreintes, sans nom) est comparé, panne par panne, à ce que rend le paquet du serveur. Écart attendu : 0.
//  Quatre jours : demain ; demain avec les 19 personnes et 11 absences de la donnée d'essai ; puis l'horloge du bureau et du serveur au lundi et au mardi suivants.
//  PROFIL (défaut : chefin). Avec PROFIL=einsatzleiter l'écart n'est pas 0 : ce profil ne reçoit pas les Nachweise (pièces médicales masquées), sa page calcule sans eux ; le serveur les lit.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [DIST=…] node scripts/zwilling-nacht-1224/nachtvergleich.mjs <dossier>   (code 1 si un écart ; du lundi au vendredi)
import fs from "node:fs";
import path from "node:path";
import { bankStarten, WURZEL } from "../planspiel-abnahme-1222/bank.mjs";
import * as N from "../../supabase/functions/zwilling-nacht/rechner.gen.js";
const [aus = "nachtvergleich"] = process.argv.slice(2), D = "scripts/zwilling-nacht-1224/testdaten-ersatz", TAG = 86400000, PROFIL = process.env.PROFIL || "chefin", reihen = [], sql = (n) => fs.readFileSync(path.join(WURZEL, n), "utf8");
const bank = await bankStarten({ karte: process.env.KARTE, ohne: ["autopilot:geld_1214"], ...(process.env.DIST ? { dist: process.env.DIST } : {}), an: ["zwilling:nacht_probe_1224", "zwilling:ersatz_server_1224"] });
const q = async (s, p) => (await bank.db.query(s, p)).rows, eins = async (t, p) => Object.values((await q(t, p))[0])[0], iso = (ms) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date(ms));
const db = { appState: async (k) => { const r = await q("select value from public.app_state where key = $1", [k]); return r.length ? r[0].value : null; }, tuer: async () => null,
  planWochen: () => q("select tag, to_char(monday,'YYYY-MM-DD') monday from public.plan_wochen where kopf is not null and deleted_at is null order by monday"), planWochenLesen: async (m) => (await eins("select public.netz_plan_wochen_lesen($1::date[])", [m])) || [] };
async function fall(name, uhr) {
  const T = uhr || Date.now(), heute = iso(T), tag = iso(T + TAG), s = await bank.sitzung({ drole: PROFIL, breite: 1440, planspiel: false, ...(uhr ? { uhr: new Date(uhr) } : {}) }); let seite = null;
  try {
    await s.geh("/lage");
    for (let i = 0; i < 90 && !seite; i++) { seite = await s.page.evaluate((t) => { for (const k of Object.keys(localStorage)) if (k.startsWith("josan.zwilling.nachtprobe.v1|")) { const m = JSON.parse(localStorage.getItem(k)); if (m && m.tag === t) return m; } return null; }, tag); if (!seite) await s.page.waitForTimeout(1500); }
  } finally { await s.zu(); }
  let n = 0; const srv = await N.nachtMessen({ karteLesen: () => eins("select value from public.app_config where key = 'read_from'"), standHolen: (x) => N.standLesen({ db, ...x }), heute, tag, vergleich: true, jetzt: () => T, uhr: () => (n += 0.01) });
  const f = (l) => new Set((l || []).map((p) => JSON.stringify([p.art, p.id, p.zustand, p.plan || ""]))), a = f(srv.plaene), b = f(seite && seite.plaene), arten = {}; for (const p of srv.plaene || []) arten[`${p.art}/${p.zustand}`] = (arten[`${p.art}/${p.zustand}`] || 0) + 1;
  const r = { fall: name, tag, pannen: srv.pannen, server: a.size, seite: seite ? b.size : null, nur_server: [...a].filter((x) => !b.has(x)).length, nur_seite: [...b].filter((x) => !a.has(x)).length, arten: JSON.stringify(arten) };
  reihen.push({ ...r, ok: !!seite && a.size > 0 && !r.nur_server && !r.nur_seite }); console.log(JSON.stringify(reihen.at(-1)));
}
try {
  const montag = Date.parse(`${await eins("select to_char(date_trunc('week', now() at time zone 'Europe/Berlin') + interval '7 days', 'YYYY-MM-DD')")}T17:00:00Z`);
  await fall("morgen"); await fall("montag", montag - TAG); await fall("dienstag", montag);
  await bank.db.exec(sql(`${D}.sql`)); await q("delete from public.zwilling_auftraege where schluessel like 'smart3-probe:%'"); await fall("morgen, mit Testdaten"); await bank.db.exec(sql(`${D}-weg.sql`));
} catch (e) { reihen.push({ fall: "Fehler", ok: false, satz: String((e && e.stack) || e).slice(0, 600) }); console.log(reihen.at(-1)); }
fs.mkdirSync(aus, { recursive: true }); fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify(reihen, null, 1)); await bank.zu(); process.exit(reihen.length === 4 && reihen.every((r) => r.ok) ? 0 : 1);
