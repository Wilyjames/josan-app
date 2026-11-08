// ============================================================
//  R3.4 · 27.10.2026 — EIN WERKZEUG, DAS plan:week:<tag> SCHREIBT, SCHREIBT
//  AUCH DIE TABELLEN.
//
//  Bis 3.3 brachte der Read-Repair beim Lesen (planung.js#tabellenAbgleichen,
//  „der KV gewinnt“) jede nur in den KV geschriebene Woche in die Tabellen.
//  Er ist abgeschaltet (keine Schreibung beim Öffnen; die Karlsruhe-
//  Wiederauferstehung vom 27.10). Ein Werkzeug, das nur den KV ersetzt, bliebe
//  also unsichtbar (read_from.planung = tables). Darum schreibt es die Woche
//  danach durch DIESELBE Transaktion wie die App: plan_woche_lesen (für die
//  Abdrücke), dann plan_woche_schreiben — unter der Identität eines Profils,
//  das plan.write hält (die RPC prüft authorize('plan.write')). Kein neues Recht.
//
//  06.11.2026 (Relecture des Koordinators, R6 « C ») : KEIN « erster Master »
//  mehr. Das Profil wird vom Aufrufer GENANNT (--akteur=<uuid>, geprüft mit
//  akteurPruefen : existiert, aktiv, kein Testkonto). Ohne Akteur schreibt
//  planTabellenSchreiben nichts ({ ok: false, code: "akteur_fehlt" }).
//
//  `sql(welt, text)` = die Tür des Werkzeugs (scripts/v10/balayage/sql-mondes.mjs) ;
//  die Bank r34-werkzeug-kv-gleich-tabellen-pglite.test.js spielt dieselben
//  zwei Sätze auf PGlite.
// ============================================================

const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;

/** Die SQL-Sätze (einzeln ausführbar, je eine Anweisung). */
export function planTabellenSaetze(tag, wocheGepackt, akteurId, gelesen = null) {
  const claims = lit(JSON.stringify({ sub: String(akteurId), role: "authenticated" }));
  const mit = `with c as materialized (select set_config('request.jwt.claims', ${claims}, true) as x)`;
  return {
    lesen: `${mit} select public.plan_woche_lesen(${lit(tag)}) as r from c`,
    schreiben: `${mit} select public.plan_woche_schreiben(${lit(tag)}, ${lit(JSON.stringify(wocheGepackt))}::jsonb, ${gelesen ? lit(JSON.stringify(gelesen)) + "::jsonb" : "null"}) as r from c`,
  };
}

const ersteZeile = (l) => (Array.isArray(l) ? l[0] : l && l.rows ? l.rows[0] : null);
const json = (v) => (typeof v === "string" ? JSON.parse(v) : v);

/** Schreibt die Woche in die Tabellen. Rend `{ ok, code }` ; lève nur bei einem Fehler der Tür. */
export async function planTabellenSchreiben(sql, welt, tag, wocheGepackt, akteurId) {
  if (!akteurId || akteurId === "-") return { ok: false, code: "akteur_fehlt" };
  const a = { id: akteurId };
  const s = planTabellenSaetze(tag, wocheGepackt, a.id);
  const gelesen = json((ersteZeile(await sql(welt, s.lesen)) || {}).r);
  const s2 = planTabellenSaetze(tag, wocheGepackt, a.id, gelesen && gelesen.gelesen);
  const r = json((ersteZeile(await sql(welt, s2.schreiben)) || {}).r) || {};
  return { ok: r.ok === true, code: r.code || null };
}
