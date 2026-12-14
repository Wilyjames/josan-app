// ============================================================
//  Q7 · la SONDE des RPC : chaque fonction de public que `authenticated`
//  peut exécuter, appelée avec des arguments NULL (le pire cas d'un appelant
//  qui n'envoie rien), dans une transaction TOUJOURS annulée. On note :
//    ok / code d'erreur ; `schrieb` : une écriture a eu lieu avant l'annulation ;
//    `marke` : le résultat porte le marqueur de la ligne factice de ma1.
//  Les fonctions de déclencheur, d'agrégat et les procédures ne sont pas des
//  RPC PostgREST : elles sont écartées.
// ============================================================
import { versuch } from "./_q7.js";
import { MARKE } from "./_q7-fuellen.js";

export async function rpcListe(db) {
  return (await db.query(`select p.oid::int oid, p.proname n, p.oid::regprocedure::text sig, p.prosecdef sd, p.proretset rs,
      array(select format_type(t, null) from unnest(p.proargtypes::oid[]) t) typen
    from pg_proc p join pg_namespace s on s.oid = p.pronamespace
    where s.nspname = 'public' and p.prokind = 'f'
      and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)
      and has_function_privilege('authenticated', p.oid, 'execute')
    order by 3`)).rows;
}

export function aufrufSql(f) {
  const args = f.typen.map((t) => `null::${t}`).join(", ");
  return f.rs ? `select x::text t from public."${f.n}"(${args}) x limit 50` : `select public."${f.n}"(${args})::text t`;
}

export async function rpcSonde(db, f, wer) {
  const r = await versuch(db, wer, aufrufSql(f));
  if (!r.ok) return { ok: false, code: r.code, message: r.message };
  const text = r.rows.map((x) => x.t ?? "").join("\n");
  return { ok: true, schrieb: r.schrieb, marke: text.includes(MARKE), zeilen: r.rows.length, leer: r.rows.every((x) => x.t == null || x.t === "" || x.t === "[]" || x.t === "{}") };
}
