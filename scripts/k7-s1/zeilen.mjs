// K7 · S1 — les politiques de lignes : une ligne d'une AUTRE personne par table, puis lire / changer / effacer / créer
// avec un Mitarbeiter, un Teamleiter et un compte bloqué. Tout est annulé après chaque table.
//   BANK_TMP=<dossier> node scripts/k7-s1/zeilen.mjs <i/n> <sortie.jsonl> <cles.tsv> [motif]
import fs from "node:fs";
import { bankS1 } from "./bank-s1.mjs";
const [part, aus, cles, motif = ""] = process.argv.slice(2), [pi, pn] = part.split("/").map(Number);
const B = await bankS1(cles), { db, q, andere, andereUuid, fremd, als, rollen } = B;
const tabs = (await q(`select c.oid::int as oid, c.relname t from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and c.relkind in ('r','p') and exists (select 1 from pg_policy p where p.polrelid=c.oid) order by 2`));
let zaehler = 0;
const uid = () => "00000000-0000-4000-9000-" + String(pi * 1000000 + ++zaehler).padStart(12, "0");
const lit = (s) => (s === null ? "null" : "'" + String(s).replace(/'/g, "''") + "'");
async function spalten(oid) {
  return q(`select a.attname n, format_type(a.atttypid,a.atttypmod) t, a.attnotnull nn, a.atthasdef def, a.attidentity::text ide, a.attgenerated::text gen, ty.typtype::text tt,
    (select e.enumlabel from pg_enum e where e.enumtypid=a.atttypid order by e.enumsortorder limit 1) en,
    (select f.confrelid::regclass::text from pg_constraint f where f.conrelid=a.attrelid and f.contype='f' and a.attnum = any(f.conkey) limit 1) fk,
    (select string_agg(pg_get_constraintdef(k.oid), ' ') from pg_constraint k where k.conrelid=a.attrelid and k.contype='c' and a.attnum = any(k.conkey)) chk,
    exists (select 1 from pg_index i where i.indrelid=a.attrelid and i.indisunique and a.attnum = any(i.indkey)) uni
    from pg_attribute a join pg_type ty on ty.oid=a.atttypid where a.attrelid=$1 and a.attnum>0 and not a.attisdropped order by a.attnum`, [oid]);
}
const PERSON = /(^|_)(profil|profile|user|owner|uid|konto|mitarbeiter|ma|person|von|an|empfaenger|autor|ersteller|wer|erstellt_von|geaendert_von)(_|$)|_von$|_id_ma$|profil_id|ma_id/;
function wert(c, i) {
  const n = c.n, t = c.t, fk = c.fk || "";
  if (/profiles|auth\.users|^users$/.test(fk)) return lit(fremd.id);
  if (/mitarbeiter$/.test(fk) && t === "uuid") return lit(andereUuid);
  if (c.en && c.tt === "e") return lit(c.en);
  if (c.chk && /text|character|varchar/.test(t)) { const l = [...c.chk.matchAll(/'((?:[^']|'')*)'::(?:text|character)/g)].map((m) => m[1]); if (l.length && /ANY|IN|=/.test(c.chk) && !/~/.test(c.chk)) return lit(l[0]); }
  if (t.endsWith("[]")) return /^(uuid)/.test(t) && PERSON.test(n) ? `array[${lit(fremd.id)}]::uuid[]` : /text/.test(t) && PERSON.test(n) ? `array[${lit(andere.id)}]::text[]` : `'{}'::${t}`;
  if (t === "uuid") return lit(/(^|_)(ma|mitarbeiter)(_|$)/.test(n) ? andereUuid : PERSON.test(n) ? fremd.id : uid());
  if (/int|numeric|real|double/.test(t)) return /jahr/.test(n) ? "2026" : /monat/.test(n) ? "12" : /kw|woche/.test(n) ? "52" : c.uni ? String(900000 + pi * 10000 + ++zaehler) : "1";
  if (t === "boolean") return "false";
  if (t === "date") return "current_date";
  if (/^timestamp/.test(t)) return "now()";
  if (/^time/.test(t)) return "'07:00'";
  if (t === "interval") return "'1 day'";
  if (t === "jsonb" || t === "json") return lit(JSON.stringify(/liste|zeilen|eintraege|items|pfade|teile/.test(n) ? [] : { maId: andere.id, name: andere.name }));
  if (t === "bytea") return "'\\x00'";
  if (/inet/.test(t)) return "'10.0.0.1'";
  if (/email|mail/.test(n)) return lit(fremd.email);
  if (/(^|_)(ma|maid|ma_id|mitarbeiter|mitarbeiter_id|person|person_id)$/.test(n)) return lit(andere.id);
  if (/name$|^wer$/.test(n)) return lit(andere.name);
  if (/monat/.test(n)) return "to_char(now(),'YYYY-MM')";
  return lit(c.uni ? "bank-" + pi + "-" + ++zaehler : "bank-s1");
}
const einfuegen = (t, cs) => { const s = cs.filter((c) => !c.gen && !c.ide && (PERSON.test(c.n) || c.fk || (c.nn && !c.def) || (c.uni && c.t !== "uuid" && !c.def)));
  return s.length ? `insert into public."${t}" (${s.map((c) => `"${c.n}"`).join(",")}) values (${s.map(wert).join(",")})` : `insert into public."${t}" default values`; };
fs.writeFileSync(aus, "");
for (const [i, { oid, t }] of tabs.entries()) {
  if (i % pn !== pi - 1 || (motif && !new RegExp(motif).test(t))) continue;
  const cs = await spalten(oid), person = cs.filter((c) => PERSON.test(c.n) || /profiles|mitarbeiter$/.test(c.fk || "")).map((c) => c.n);
  const z = { t, person, rollen: {} };
  try {
    await db.exec("begin");
    // les règles de forme (check) n'ont rien à dire sur QUI lit : retirées le temps de cette table, le rollback les rend
    for (const k of await q("select conname n from pg_constraint where conrelid=$1 and contype='c' and coninhcount=0", [oid])) { await db.exec("savepoint frm"); try { await db.exec(`alter table public."${t}" drop constraint "${k.n}"`); } catch { await db.exec("rollback to savepoint frm"); } }
    let ziel = null;
    await db.exec("savepoint pflanzen");
    try { await db.exec("set local session_replication_role = replica"); const r = await db.query(einfuegen(t, cs) + " returning tableoid::int o, ctid::text c"); ziel = r.rows[0]; z.saat = "posee"; }
    catch (e) { await db.exec("rollback to savepoint pflanzen"); z.pflanzfehler = String(e.message).slice(0, 120);
      const r = await db.query(`select tableoid::int o, ctid::text c from public."${t}" limit 1`); ziel = r.rows[0]; z.saat = ziel ? "existante" : "aucune"; }
    await db.exec("set local session_replication_role = origin");
    const col = cs.find((c) => !c.gen && !c.ide && !c.uni) || cs.find((c) => !c.gen && !c.ide);
    for (const [rolle, p, aktiv] of rollen) {
      const e = {};
      const wo = ziel ? `tableoid = ${ziel.o} and ctid = '${ziel.c}'` : null;
      const taten = { l: wo && `select * from public."${t}" where ${wo}`, c: wo && col && `update public."${t}" set "${col.n}" = "${col.n}" where ${wo}`, e: wo && `delete from public."${t}" where ${wo}`, n: einfuegen(t, cs) };
      for (const [k, sql] of Object.entries(taten)) {
        if (!sql) continue;
        await db.exec("savepoint tat");
        try { await als(p, aktiv); const r = await db.query(sql); const n = k === "l" ? r.rows.length : (r.affectedRows || 0); e[k] = n; if (k === "l" && n) e.probe = JSON.stringify(r.rows[0]).slice(0, 200); }
        catch (err) { e[k] = err.code || "x"; }
        await db.exec("rollback to savepoint tat");
      }
      z.rollen[rolle] = e;
    }
  } catch (e) { z.fehler = String(e.message).slice(0, 160); }
  finally { await db.exec("rollback").catch(() => {}); }
  fs.appendFileSync(aus, JSON.stringify(z) + "\n");
}
console.log("FERTIG", part, "tables", tabs.length);
await db.close(); process.exit(0);
