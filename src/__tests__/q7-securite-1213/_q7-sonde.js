// ============================================================
//  Q7 · la SONDE des tables : pour chaque table de public et chaque compte,
//  ce que la porte REST lui laisse faire, toujours dans une transaction
//  annulée (rien ne reste) :
//    lesen   : lignes visibles (select count(*)) ;
//    marke   : lignes visibles qui portent le marqueur de la ligne factice de ma1 ;
//    aendern : lignes touchées par un update sans effet (col = col) ;
//    loeschen: lignes touchées par un delete ;
//    anlegen : l'insertion de la ligne factice (ok / code d'erreur).
//  Un 23505 à l'insertion compte « passé » : l'unicité se juge APRÈS la RLS.
// ============================================================
import { versuch } from "./_q7.js";
import { MARKE } from "./_q7-fuellen.js";

export async function tabellenListe(db) {
  return (await db.query(`select c.relname t,
      (select a.attname from pg_attribute a where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
         and a.attgenerated = '' and a.attidentity = '' order by a.attnum limit 1) erste
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r','p') and not c.relispartition order by 1`)).rows;
}

const zahl = (r) => (r.ok ? Number(r.rows[0]?.n ?? r.n) : r.code);

export async function sonde(db, tabelle, erste, wer, insertSql) {
  const T = `public."${tabelle}"`;
  const lesen = await versuch(db, wer, `select count(*)::int n from ${T}`);
  const marke = await versuch(db, wer, `select count(*)::int n from ${T} x where x::text like '%${MARKE}%'`);
  const aendern = erste ? await versuch(db, wer, `update ${T} set "${erste}" = "${erste}"`) : { ok: false, code: "-" };
  const loeschen = await versuch(db, wer, `delete from ${T}`);
  let anlegen = "-";
  if (insertSql) {
    const r = await versuch(db, wer, insertSql);
    anlegen = r.ok || r.code === "23505" ? "ok" : r.code;
  }
  return {
    lesen: zahl(lesen), marke: zahl(marke),
    aendern: aendern.ok ? aendern.n : aendern.code,
    loeschen: loeschen.ok ? loeschen.n : loeschen.code,
    anlegen,
  };
}
