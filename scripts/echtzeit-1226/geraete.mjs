// TEMPS RÉEL POUR TOUS LES PROFILS (Z4, 26.12.2026) — zwei Geräte an der montierten App, mit einem Double des Supabase-Realtime :
//  · realtime.send schreibt wie im Dienst in realtime.messages ; zugestellt wird nur, wer das Thema hören DARF (die echten Policies, gefragt mit dem Konto des Geräts) und es abonniert hat ;
//  · app_state_signal klingelt wie postgres_changes. Alles in der erfundenen Welt (PGlite), nichts verlässt die Maschine.
import fs from "node:fs";
import { bankStarten, KONTEN } from "../planspiel-abnahme-1222/bank.mjs";
export { KONTEN };
export const SCHALTER = "echtzeit:tabellen_1226";
export const PROD = ["notifications=tables", "lohn=tables", "planung=tables", "verwaltung=tables", "verlauf=tables"];   // wie in Produktion (die Karte der Bank überspringt Werte, die nicht « an » sind)
const POLICIES = ["20261030040000_ext04_realtime_kanaele", "20261103140000_dispo_praesenz_kanal", "20261106150100_dispoteam_gruppe", "20261213730500_zwilling_echtzeit", "20261216100000_zwilling_echo_still", "20261224019300_zwilling_einstellung_sofort_1225", "20261224022400_live_signal_1225", "20261224024000_tabellen_klingel_1226"];

export async function weltMitEchtzeit({ an = true, dist = process.env.DIST, karte = process.env.KARTE, mehr = [] } = {}) {
  const bank = await bankStarten({ karte, dist, bauen: false, ohne: ["autopilot:geld_1214", ...(an ? [] : [SCHALTER])], an: [...PROD, "zwilling:live_1225", "josan:wily_plattform_1224", ...(an ? [SCHALTER] : []), ...mehr] });
  const { db } = bank, q = async (x, a) => (await db.query(x, a)).rows;
  await db.exec(`create schema if not exists realtime; grant usage on schema realtime to authenticated;
    create table if not exists realtime.messages (id bigserial, topic text, extension text, event text, payload jsonb, private boolean, inserted_at timestamptz default now());
    alter table realtime.messages enable row level security; grant select, insert on realtime.messages to authenticated;
    create or replace function realtime.topic() returns text language sql stable as $$ select nullif(current_setting('realtime.topic', true), '') $$; grant execute on function realtime.topic() to authenticated;
    create or replace function realtime.send(payload jsonb, event text, topic text, private boolean default true) returns void language sql security definer as $$ insert into realtime.messages (topic, extension, event, payload, private) values ($3, 'broadcast', $2, $1, $4) $$;
    create table if not exists realtime.klingel (nr bigserial, key text, version bigint, art text);
    create or replace function realtime.klingeln() returns trigger language plpgsql security definer as $$ begin insert into realtime.klingel (key, art) values (coalesce(new.key, old.key), tg_op); return null; end $$;
    drop trigger if exists zz_bank_klingel on public.app_state_signal; create trigger zz_bank_klingel after insert or update or delete on public.app_state_signal for each row execute function realtime.klingeln();`);
  for (const f of POLICIES) { try { await db.exec("set search_path = public"); await db.exec(fs.readFileSync(`supabase/migrations/${f}.sql`, "utf8")); } catch (e) { console.error("[echtzeit]", f, e.message); } }
  const geraete = [], darf = new Map(), gesendet = [], verweigert = [];
  /** Darf dieses Konto das Thema hören ? Die Policies entscheiden, wie im Dienst. */
  const hoert = async (konto, topic) => {
    const k = konto.id + "|" + topic; if (darf.has(k)) return darf.get(k); let ja = false;
    await db.transaction(async (tx) => { await tx.query("insert into realtime.messages (topic, extension, event, private) values ($1, 'broadcast', 'probe', true)", [topic]);
      await tx.query("select set_config('realtime.topic', $1, true), set_config('request.jwt.claims', $2, true), set_config('request.jwt.claim.sub', $3, true)", [topic, JSON.stringify({ sub: konto.id, role: "authenticated", email: konto.email }), konto.id]); await tx.query("set local role authenticated");
      ja = (await tx.query("select count(*)::int n from realtime.messages where topic = $1", [topic])).rows[0].n > 0; await tx.rollback(); }).catch((e) => { if (!/rollback|closed/i.test(e.message)) console.error("[echtzeit] Recht", topic, e.message); });
    darf.set(k, ja); return ja;
  };
  let laeuft = false;
  const zustellen = async () => {
    if (laeuft) return; laeuft = true;
    try {
      const m = await q("delete from realtime.messages where event <> 'probe' returning topic, event, payload"), k = await q("delete from realtime.klingel returning key");
      for (const x of m) { gesendet.push({ t: Date.now(), topic: x.topic, was: x.payload && x.payload.t }); for (const s of geraete) { const t = "realtime:" + x.topic, c = s.kanaele.get(t); if (!c) continue; if (!(await hoert(s.konto, x.topic))) { verweigert.push([s.konto.drole, x.topic]); continue; } const p = { type: "broadcast", event: x.event, payload: x.payload }; c.ws.send(JSON.stringify(c.arr ? [null, null, t, "broadcast", p] : { topic: t, event: "broadcast", payload: p, ref: null })); } }
      for (const x of k) for (const s of geraete) s.klingel(x.key);
    } finally { laeuft = false; }
  };
  const uhr = setInterval(() => { zustellen().catch((e) => console.error("[echtzeit]", e.message)); }, 80);
  const auf = async (o) => { const s = await bank.sitzung({ planspiel: false, ...o }); geraete.push(s); s.ab = () => { const i = geraete.indexOf(s); if (i >= 0) geraete.splice(i, 1); return s.zu(); };
    /** Eine Tür des Servers, so wie die App sie ruft (ihr eigener Client, also auch mit der Zeile für das Live-Band). */
    s.tuer = async (name, args = {}) => { const r = await s.page.evaluate(async ([n, a]) => { if (!window.__sb) { for (const e of performance.getEntriesByType("resource").map((x) => x.name).filter((x) => /\/assets\/supabase[^/]*\.js/.test(x)).concat([...document.querySelectorAll("link[rel=modulepreload],script[type=module]")].map((x) => x.href || x.src))) { try { const m = await import(e); const c = Object.values(m).find((x) => x && typeof x === "object" && typeof x.rpc === "function" && typeof x.from === "function"); if (c) { window.__sb = c; break; } } catch { /* weiter */ } } }
        if (!window.__sb) return { error: { message: "Client nicht gefunden" } }; const r = await window.__sb.rpc(n, a); return { data: r.data, error: r.error ? { message: r.error.message, code: r.error.code } : null }; }, [name, args]); if (r.error) throw new Error(`${name}: ${r.error.code || ""} ${r.error.message}`); return r.data; };
    return s; };
  const warte = async (f, ms = 8000, takt = 60) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return Date.now() - t; await new Promise((r) => setTimeout(r, takt)); } return null; };
  return { bank, db, q, auf, geraete, gesendet, verweigert, hoert, warte, zu: async () => { clearInterval(uhr); await bank.zu(); } };
}
