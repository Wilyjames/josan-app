// les tâches du serveur, jouées dans la base inventée (PGlite), clés de production. Aucune base réelle.
import { pathToFileURL } from "node:url";
const S=process.env.S||"/tmp/claude-0/s/909545301215/scratchpad"; process.env.BANK_TMP = S + "/bank";
const { bankStarten } = await import(pathToFileURL("/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"));
const b = await bankStarten({ karte:`${S}/karte.tsv`, dist:`${S}/dist-j4`, bauen:false });
const jobs = ["vernetzung_tick()","stufe4_lauf(now())","zwilling_fenster_lauf(now())","zwilling_stau_ticken(now())","zwilling_tag_vorbei_schliessen(now())","zwilling_vertretung_ticken(now())","planspiel_prognose_festhalten()","zwilling_kette_woche_mahnen(now())","netz_perf_weiter()","zwilling_ueberwachung_waechter(now())","josan_wachen_pruefen()","komm_autopilot_1214_ticken()","signale_faelle_zu_1223(now())","v2_befund_l2_ticken(now())","v2_ereignisse_r10_ticken(now())","netz_motor_ticken()","geld_lexoffice_auto_freigeben()","netz_signal_digest()"];
const zaehl = async () => Object.fromEntries((await b.db.query("select 'notifications' t, count(*)::int n from public.notifications union all select 'zwilling_auftraege', count(*)::int from public.zwilling_auftraege union all select 'zwilling_fakten', count(*)::int from public.zwilling_fakten")).rows.map(r=>[r.t,r.n]));
let vor = await zaehl(); console.log("vor", JSON.stringify(vor));
for (const j of jobs) { const t=Date.now(); try { const r = await b.db.query(`select public.${j} as r`); const n = await zaehl(); const d = Object.entries(n).filter(([k,v])=>v!==vor[k]).map(([k,v])=>`${k} ${vor[k]}→${v}`).join(", "); vor = n; console.log("OK ", j, Date.now()-t+"ms", JSON.stringify(r.rows[0].r).slice(0,260), d?("| "+d):""); } catch(e) { console.log("ERR", j, String(e.message).slice(0,300)); } }
await b.zu(); process.exit(0);
