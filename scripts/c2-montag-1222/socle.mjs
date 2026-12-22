// ============================================================
//  C2-LUECKEN-A · 22.12.2026 — LE SOCLE DU LUNDI DE 05:40 (audit du Chef, § 10) : l'app montée, la base d'essai PGlite, une horloge
//  réglable (processus, base et navigateurs ensemble), PLUSIEURS rôles ouverts en même temps, et le TEMPS RÉEL : chaque écriture
//  est poussée aux autres écrans comme le fait Supabase (table abonnée, seulement les lignes que le compte a le droit de lire).
//  Personnes, chantiers et adresses inventés ; aucune requête hors 127.0.0.1.
//    import { montagStarten } from "./socle.mjs";
//    const M = await montagStarten({ karte, an: [...] });
//    const chef = await M.sitzung({ drole: "chefin", breite: 1440 });
//    await M.uhr("05:43");                      // tous les écrans ouverts et la base
//    const antraege = await M.kv("state:antraege");   // relire la BASE après un geste
//    chef.stumm = true;                         // ce canal ne reçoit plus rien (écran en retard)
//    chef.stoerung = (pfad, m) => …;            // panne 503 choisie
// ============================================================
import { MONTAG, stellen, zeit } from "./uhr.mjs";   // d'abord l'horloge
import { bankStarten, KONTEN } from "../planspiel-abnahme-1222/bank.mjs";
import { P, KONTO_ERSATZ } from "./welt.mjs";
import fs from "node:fs";
export { MONTAG, zeit, KONTEN, P, KONTO_ERSATZ };
for (const k of KONTO_ERSATZ) if (!KONTEN.some((x) => x.id === k.id)) KONTEN.push(k);   // les remplaçants ont chacun leur téléphone

/** Toutes les clés du 22.12 de la ville et des correctifs, lues dans src (version de contrôle : tout AN). */
export function schluessel1222() {
  const aus = new Set(), lauf = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) { if (n.name === "__tests__" || n.name === "node_modules") continue; const p = `${d}/${n.name}`; if (n.isDirectory()) lauf(p); else if (/\.jsx?$/.test(n.name)) for (const m of fs.readFileSync(p, "utf8").matchAll(/["'`]((?:planspiel|fix|concept):[a-z0-9_]+_1222)["'`]/g)) aus.add(m[1]); } };
  lauf("src"); return [...aus].sort();
}

export async function montagStarten({ karte, an = schluessel1222(), ohne = [], dist, welt = null, ab = null, abUhr = null } = {}) {
  if (abUhr) stellen(abUhr);
  const offen = new Set(), stand = new Map();
  const { weltMontag } = await import("./welt.mjs");
  let db = null;
  const tabellen = () => [...new Set([...offen].flatMap((s) => s.kanaele.flatMap((k) => k.binds.map((b) => b.table))))];
  /** Les lignes changées depuis le dernier passage, par table abonnée (numéro de transaction de la ligne). */
  async function verteilen() {
    for (const t of tabellen()) {
      const da = stand.get(t); const q = (sql, p) => db.query(sql, p).catch(() => ({ rows: [] }));
      const jetzt = (await q(`select coalesce(max(xmin::text::bigint), 0)::text as m, count(*)::int as n from public."${t}"`)).rows[0]; if (!jetzt) continue;
      stand.set(t, jetzt); if (!da || (da.m === jetzt.m && da.n === jetzt.n)) continue;
      for (const s of offen) {
        if (s.stumm) continue;
        const { rows } = await s.rest.alsKonto(s.konto.id, (tx) => tx.query(`select * from public."${t}" where xmin::text::bigint > $1 limit 60`, [da.m])).catch(() => ({ rows: [] }));
        const zeilen = rows.length ? rows : jetzt.n < da.n ? [null] : [];
        for (const k of s.kanaele) for (const b of k.binds.filter((x) => x.table === t)) for (const z of zeilen) {
          const data = { schema: "public", table: t, type: z ? "UPDATE" : "DELETE", commit_timestamp: new Date().toISOString(), columns: z && z.key ? [{ name: "key", type: "text" }] : [], record: z ? { key: z.key } : {}, old_record: {}, errors: null };
          const payload = { ids: [b.id], data };
          try { k.ws.send(JSON.stringify(k.arr ? [k.jr, null, k.topic, "postgres_changes", payload] : { topic: k.topic, event: "postgres_changes", ref: null, payload })); } catch { /* canal fermé */ }
        }
      }
    }
  }
  const bank = await bankStarten({ karte, an, ohne, dist, weltDatei: ab, weltFertig: async (d) => { await weltMontag(d); if (welt) await welt(d); }, nachSchreiben: async () => verteilen() });
  db = bank.db;
  const roh = async (sql, p) => (await db.query(sql, p)).rows;
  const kv = async (key, leer = null) => { const r = await roh("select value from public.app_state where key = $1", [key]); if (!r.length) return leer; const v = r[0].value; try { return typeof v === "string" ? JSON.parse(v) : v; } catch { return leer; } };
  return { ...bank, sql: roh, kv, verteilen,
    async sitzung(o = {}) { const s = await bank.sitzung({ uhr: new Date(), ...o }); s.stumm = false; offen.add(s); await verteilen(); const zu = s.zu; s.zu = async () => { offen.delete(s); await zu(); }; return s; },
    /** Garde la base telle qu'elle est maintenant (point de reprise : `ab` + `abUhr`). */
    async sichern(datei) { fs.writeFileSync(datei, Buffer.from(await (await db.dumpDataDir("none")).arrayBuffer())); },
    /** Qui arrive à la place de qui, lu dans la TABLE du plan : [{ tag, gemeldet, arbeitet }] pour une ligne d'un chantier. */
    async zeile(b, pi, woche = "28.12-03.01.27") { const r = await roh("select source_key k, gemeldet_name g, abgerechnet_name a from public.schicht_zeilen where source_key like $1", [`plan:${woche}:b${b}:t%:p${pi}`]); return r.filter((x) => x.g || x.a).map((x) => ({ tag: Number(/:t(\d):/.exec(x.k)[1]), gemeldet: x.g, arbeitet: x.a || x.g })).sort((x, y) => x.tag - y.tag); },
    /** Avance l'heure partout. Les minuteries dues partent une fois, comme au réveil d'un écran. */
    async uhr(hhmm, tag) { const ms = stellen(hhmm, tag); if (ms > 0) for (const s of offen) await s.page.clock.fastForward(ms); for (const s of offen) await s.ruhig(8000); },
  };
}
