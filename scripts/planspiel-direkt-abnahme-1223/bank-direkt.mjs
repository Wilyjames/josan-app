// ============================================================
//  C2-PLAN-ABNAHME · 23.12.2026 — LE BANC DU DIRECT (contrat CONTRAT-DIRECT-1223, ligne 29) : l'app montée, la base d'essai PGlite,
//  PLUSIEURS comptes ouverts ensemble, et le TEMPS RÉEL. Chaque écriture d'un écran est poussée aux autres comme le fait Supabase :
//  table abonnée, et seulement les lignes que le compte a le droit de lire (idée et code de C2-LUECKEN-A, scripts/c2-montag-1222/socle.mjs).
//  Tout est inventé ; aucune requête hors 127.0.0.1.
// ============================================================
import { bankStarten, KONTEN } from "../planspiel-abnahme-1222/bank.mjs";
export { KONTEN };

export async function direktStarten(o) {
  const offen = new Set(), stand = new Map(), post = [];   // post : ce qui est parti, vers qui et quand
  let db = null, reihe = Promise.resolve();
  const q = (sql, p) => db.query(sql, p).catch(() => ({ rows: [] }));
  const binds = (s) => [...s.kanaele].flatMap(([topic, k]) => k.pg.map((b, i) => ({ topic, k, b, id: i + 1 })));
  async function einmal() {
    const tabellen = new Set([...offen].flatMap((s) => binds(s).map((x) => x.b.table)));
    for (const t of tabellen) {
      if (!/^[a-z0-9_]+$/.test(t)) continue;
      const jetzt = (await q(`select coalesce(max(xmin::text::bigint), 0)::text as m, count(*)::int as n from public."${t}"`)).rows[0]; if (!jetzt) continue;
      const da = stand.get(t); stand.set(t, jetzt); if (!da || (da.m === jetzt.m && da.n === jetzt.n)) continue;
      for (const s of offen) {
        const ziele = binds(s).filter((x) => x.b.table === t); if (s.stumm || !ziele.length) continue;
        const { rows } = await s.rest.alsKonto(s.konto.id, (tx) => tx.query(`select * from public."${t}" where xmin::text::bigint > $1 limit 60`, [da.m])).catch(() => ({ rows: [] }));
        for (const z of rows.length ? rows : jetzt.n < da.n ? [null] : []) for (const { topic, k, id } of ziele) {
          const data = { schema: "public", table: t, type: z ? "UPDATE" : "DELETE", commit_timestamp: new Date().toISOString(), columns: z && z.key ? [{ name: "key", type: "text" }] : [], record: z ? (z.key ? { key: z.key } : z) : {}, old_record: {}, errors: null }, payload = { ids: [id], data };
          try { k.ws.send(JSON.stringify(k.arr ? [k.jr, null, topic, "postgres_changes", payload] : { join_ref: k.jr, topic, event: "postgres_changes", ref: null, payload })); post.push({ wann: Date.now(), an: s.drole, tabelle: t }); } catch { /* canal fermé */ }
        }
      }
    }
  }
  /** Pousse ce qui a changé depuis le dernier passage (un passage à la fois). */
  const verteilen = () => (reihe = reihe.then(einmal, einmal));
  const bank = await bankStarten({ ...o, nachSchreiben: async () => { verteilen(); } });   // la réponse n'attend pas la distribution, comme en vrai
  db = bank.db;
  return { ...bank, post, verteilen, sql: async (s, p) => (await db.query(s, p)).rows,
    abonniert: (s) => [...new Set(binds(s).map((x) => x.b.table))].sort(),
    async sitzung(opt = {}) { const s = await bank.sitzung(opt); s.stumm = false; offen.add(s); await verteilen(); const zu = s.zu; s.zu = async () => { offen.delete(s); await zu(); }; return s; } };
}
