// ============================================================
//  Q7 · une ligne FACTICE par table, appartenant au Mitarbeiter ma1.
//  Posée hors session, déclencheurs et clés étrangères coupés
//  (session_replication_role = replica) : la ligne existe, que la table soit
//  vide ou non. Chaque texte porte le marqueur MARKE (détection de fuite),
//  chaque uuid vaut le compte de ma1, chaque `mitarbeiter_id` texte vaut son id.
// ============================================================
import { U, MA_ID } from "./_q7.js";

export const MARKE = "Q7GEHEIM";

function wert(spalte, typ, enumErst) {
  const n = spalte.toLowerCase();
  if (enumErst) return `$e$${enumErst}$e$::${typ}`;
  if (typ === "uuid") return `'${U.ma1}'::uuid`;
  if (/^(text|character varying.*|character.*|citext|name)$/.test(typ)) {
    if (/mitarbeiter_id|^ma_id$|^ma$/.test(n)) return `'${MA_ID.ma1}'`;
    if (/email/.test(n)) return "'ma1@q7.test'";
    return `'${MARKE}-${n}'`;
  }
  if (/^(integer|bigint|smallint|numeric.*|real|double precision)$/.test(typ)) return "1";
  if (typ === "boolean") return "true";
  if (typ === "date") return "current_date";
  if (/^timestamp/.test(typ)) return "now()";
  if (/^time/.test(typ)) return "'08:00'";
  if (typ === "interval") return "'1 hour'";
  if (typ === "jsonb" || typ === "json") return `'{"q7":"${MARKE}"}'::${typ}`;
  if (typ.endsWith("[]")) return `'{}'::${typ}`;
  if (typ === "bytea") return "decode('00', 'hex')";
  if (typ === "inet") return "'127.0.0.1'";
  if (typ === "tsvector") return "''::tsvector";
  if (typ === "daterange") return "daterange(current_date, current_date + 1)";
  if (typ === "tstzrange") return "tstzrange(now(), now() + interval '1 hour')";
  return null;
}

/** Des valeurs de repli pour une colonne qu'une contrainte refuse : les littéraux que la contrainte nomme, puis des formes courantes. */
function kandidaten(def, spalte, typ) {
  const lit = [...def.matchAll(/'((?:[^']|'')*)'::(?:text|character varying|bpchar)/g)].map((m) => m[1].replace(/''/g, "'"));
  const roh = [...def.matchAll(/'((?:[^']|'')*)'/g)].map((m) => m[1]);
  const istText = /^(text|character varying.*|character.*|citext)$/.test(typ);
  const istZahl = /^(integer|bigint|smallint|numeric.*|real|double precision)$/.test(typ);
  const out = [];
  if (istText) {
    for (const l of lit.length ? lit : roh) if (!/[\^\$\[\\]/.test(l)) out.push(`'${l.replace(/'/g, "''")}'`);
    out.push("to_char(current_date, 'YYYY-MM')", "to_char(current_date, 'YYYY')", "to_char(current_date, 'IYYY-\"W\"IW')",
      "'q7'", "'Q7-0001'", "'Q7'", "'a'", "'x'", "'1'", `'${spalte}'`, "'master'", "'chefin'", "'mitarbeiter'", "'manuell'");
  } else if (istZahl) {
    out.push("0", "2", "5", "10", "100", "2026", "12");
  } else if (typ === "date") out.push("date_trunc('month', current_date)::date", "current_date - 1");
  else if (typ === "jsonb" || typ === "json") out.push(`'[]'::${typ}`, `'{}'::${typ}`, `'"q7"'::${typ}`);
  else if (typ === "boolean") out.push("false");
  else if (typ.endsWith("[]")) out.push(`array['${lit[0] || "q7"}']::${typ}`);
  return out;
}

/** Rend { tabelle: { ok, insertSql, vorhanden } | { ok:false, fehler } } ; insertSql = l'insertion qui a réussi. */
export async function fuellen(db) {
  const q = async (s, p) => (await db.query(s, p)).rows;
  const spalten = await q(`select c.relname t, a.attname s, format_type(a.atttypid, a.atttypmod) typ, a.attnotnull nn,
      (a.atthasdef or a.attidentity <> '' or a.attgenerated <> '') def, a.attgenerated <> '' gen, a.attidentity <> '' ident,
      (select e.enumlabel from pg_enum e where e.enumtypid = a.atttypid order by e.enumsortorder limit 1) en
    from pg_attribute a join pg_class c on c.oid = a.attrelid join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r','p') and a.attnum > 0 and not a.attisdropped order by c.relname, a.attnum`);
  const kons = await q(`select k.conname n, pg_get_constraintdef(k.oid) d, k.contype ty,
      array(select a.attname::text from pg_attribute a where a.attrelid = k.conrelid and a.attnum = any (k.conkey)) cols
    from pg_constraint k join pg_namespace n on n.oid = k.connamespace where n.nspname = 'public' and k.contype in ('c','u','p')`);
  const kon = Object.fromEntries(kons.map((k) => [k.n, k]));
  const jeTab = {};
  for (const s of spalten) (jeTab[s.t] ||= []).push(s);
  const stand = {};
  await db.exec("begin; set local session_replication_role = replica");
  for (const [t, cols] of Object.entries(jeTab)) {
    if (t.startsWith("q7_")) continue;   // les tables de trace des correctifs Q7 eux-mêmes : jamais remplies
    const typ = Object.fromEntries(cols.map((c) => [c.s, c.typ]));
    const werte = {};
    for (const c of cols) if (!c.gen && !c.ident) { const w = wert(c.s, c.typ, c.en); if (w) werte[c.s] = w; }
    const versucht = {};   // spalte -> index du candidat suivant
    let letzte = "", dup = false;
    for (let runde = 0; runde < 40 && !stand[t]; runde++) {
      const paare = Object.entries(werte);
      const sql = paare.length
        ? `insert into public."${t}" (${paare.map(([s]) => `"${s}"`).join(", ")}) values (${paare.map(([, w]) => w).join(", ")})`
        : `insert into public."${t}" default values`;
      try {
        await db.exec("savepoint f");
        await db.exec(sql);
        await db.exec("release savepoint f");
        stand[t] = { ok: true, insertSql: sql, vorhanden: dup };
      } catch (e) {
        await db.exec("rollback to savepoint f");
        letzte = String(e.message || e).split("\n")[0];
        const k = e.constraint && kon[e.constraint];
        if (e.code === "23505" && k) {   // la table a déjà une ligne de cette clé : une autre clé
          dup = true;
          for (const c of k.cols) {
            const ty = typ[c] || "";
            if (ty === "uuid") werte[c] = "gen_random_uuid()";
            else if (/^(integer|bigint|smallint|numeric.*)$/.test(ty)) werte[c] = String(900 + runde);
            else if (/^(text|character varying.*)$/.test(ty)) werte[c] = `'${MARKE}-${c}-${runde}'`;
          }
          continue;
        }
        if (e.code === "23514" && k && k.cols.length) {
          // une colonne de la contrainte à la fois : la suivante quand les candidats de la première sont épuisés
          const c = k.cols.find((x) => (versucht[x] ?? 0) < kandidaten(k.d, x, typ[x] || "").length);
          if (!c) break;
          const kand = kandidaten(k.d, c, typ[c] || "");
          werte[c] = kand[versucht[c] ?? 0];
          versucht[c] = (versucht[c] ?? 0) + 1;
          continue;
        }
        if (e.code === "23514" && k) {   // contrainte sans colonne nommée (rare) : on retire les colonnes facultatives
          for (const c of cols) if (!c.nn) delete werte[c.s];
          continue;
        }
        break;
      }
    }
    if (!stand[t]) stand[t] = { ok: false, fehler: letzte };
  }
  await db.exec("commit");
  return stand;
}
