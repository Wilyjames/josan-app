// DECKT DAS SIGNAL JEDEN BILDSCHIRM ? (Z4, 26.12.2026) — je Bildschirm : welche Türen er beim Öffnen liest, welche klingelnden Tabellen dahinter stehen (aus den Funktionen der Datenbank gelesen),
// und ob er nach dem Signal einer solchen Tabelle binnen 3 s wieder liest. Eine Tabelle ohne Lesung = eine Lücke. Hintergrundlesungen (Zwilling, Schlüssel, app_state) zählen nicht.
//  KARTE=… DIST=… BANK_TMP=… [PROFIL=chefin] [BREITE=1440] node scripts/echtzeit-1226/decken.mjs <bericht.json> [/weg,/weg]
import fs from "node:fs"; import { weltMitEchtzeit } from "./geraete.mjs";
const [aus = "decken.json", nur = ""] = process.argv.slice(2), P = process.env.PROFIL || "chefin", B = Number(process.env.BREITE) || 1440;
const RUHE = /planspiel_buendel|kv_tabellen_lesen|planspiel_fassung|zwilling_katalog|profil_meins|app_state|system_status|read_from|event_log|verlauf_seite|melde|melden|_ticken|setzen|schreiben|fehler/;
const w = await weltMitEchtzeit({ an: true }), L = {};
const klingel = await w.q("select tabelle, thema, name from public.tabellen_klingel_liste()"), T = new Map(klingel.map((x) => [x.tabelle, x]));
const fns = await w.q("select p.proname n, string_agg(p.prosrc, ' ') s from pg_proc p join pg_namespace x on x.oid = p.pronamespace where x.nspname = 'public' group by 1"), F = new Map(fns.map((x) => [x.n, x.s]));
const HILFE = /^(rechte_je_konto|zuweisungen|standardwerte|sicherungen|papierkorb)$/;   // stehen in vielen Rechte- und Rechenhilfen : nur zählen, wenn die Tür sie selbst nennt
const liest = new Map(); const tabellen = (fn) => { if (liest.has(fn)) return liest.get(fn); const r = new Set(), gesehen = new Set(); let stufe = [fn];
  for (let i = 0; i < 3 && stufe.length; i++) { const neu = []; for (const f of stufe) { if (gesehen.has(f) || !F.has(f)) continue; gesehen.add(f); const q = F.get(f).replace(/--.*$/gm, ""); for (const m of q.matchAll(/(from|join)\s+(?:only\s+)?public\.([a-z0-9_]+)(\s*\()?/g)) { if (m[3]) neu.push(m[2]); else if (T.has(m[2]) && (i === 0 || !HILFE.test(m[2]))) r.add(m[2]); } for (const m of q.matchAll(/public\.([a-z0-9_]+)\s*\(/g)) neu.push(m[1]); } stufe = neu; }
  liest.set(fn, r); return r; };
const schon = new Set();   // ein Paar Tabelle + Tür wird einmal geprüft (ALLES=1 : auf jedem Bildschirm)
const nameVon = (pfad) => { const m = /^\/rest\/v1\/(rpc\/)?([a-z0-9_]+)/.exec(pfad); return m ? [m[2], !!m[1]] : null; };
const s = await w.auf({ drole: P, ...(P === "mitarbeiter" ? { rest: "" } : {}), breite: B }).catch(() => w.auf({ drole: P, breite: B })); await s.geh("/lage").catch(() => {}); await s.ruhig(20000, 1500);
let wege = nur ? nur.split(",") : await s.page.evaluate(() => [...document.querySelectorAll("[data-view]")].map((x) => "/" + x.dataset.view)); wege = [...new Set(wege)]; if (process.env.TEIL) { const [i, n] = process.env.TEIL.split("/").map(Number); wege = wege.filter((_, k) => k % n === i); } console.log("Wege", wege.length, wege.join(" "));
for (const weg of wege) {
  const E = (L[weg] = { tueren: {}, ok: {}, nie: {} });
  try {
    await s.geh("/konto").catch(() => {}); await s.ruhig(8000, 600); const n0 = s.rufe.length; await s.geh(weg); await s.ruhig(20000, 1500);
    const quelle = new Map(); for (const [m, pfad] of s.rufe.slice(n0)) { const x = nameVon(pfad); if (!x || RUHE.test(x[0])) continue; if (!x[1] && m !== "GET") continue; const t = x[1] ? tabellen(x[0]) : T.has(x[0]) ? new Set([x[0]]) : new Set(); if (t.size) { E.tueren[x[0]] = [...t]; for (const y of t) (quelle.get(y) || quelle.set(y, new Set()).get(y)).add(x[0]); } }
    for (const [t, alle] of quelle) {
      const tueren = new Set([...alle].filter((x) => process.env.ALLES || !schon.has(t + ' ' + x))); if (!tueren.size) continue; for (const x of tueren) schon.add(t + ' ' + x);
      const n1 = s.rufe.length, z = T.get(t); await w.q("select realtime.send($1::jsonb, 'geaendert', $2, true)", [JSON.stringify({ t: z.name }), z.thema]);
      const fehlt = () => { const da = new Set(s.rufe.slice(n1).map((x) => (nameVon(x[1]) || [])[0])); return [...tueren].filter((x) => !da.has(x)); };
      const ms = await w.warte(() => !fehlt().length, 3000); if (ms !== null) E.ok[t] = ms; else E.nie[t] = fehlt(); await s.ruhig(2500, 250);
    }
  } catch (e) { E.fehler = String(e && e.message).slice(0, 200); }
  console.log(weg, "Türen", Object.keys(E.tueren).length, "ok", Object.keys(E.ok).length, "max", Math.max(0, ...Object.values(E.ok)), "nie", JSON.stringify(E.nie), E.fehler || ""); fs.writeFileSync(aus, JSON.stringify(L, null, 1));
}
await w.zu(); process.exit(0);
