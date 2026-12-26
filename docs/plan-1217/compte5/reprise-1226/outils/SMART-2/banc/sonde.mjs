const { WURZEL, KARTE } = process.env;
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
async function weltFertig(db) {
  for (const t of ["plan_wochen", "plan_bloecke"]) {
    const c = await db.query("select column_name, data_type from information_schema.columns where table_name=$1 order by ordinal_position", [t]); console.log("COL", t, JSON.stringify(c.rows.map((r) => r.column_name + ":" + r.data_type)));
  }
  const r = await db.query("select * from public.plan_bloecke limit 1"); console.log("ROW", JSON.stringify(r.rows[0]).slice(0, 1500));
  const w = await db.query("select * from public.plan_wochen order by 1 desc limit 2"); console.log("WO", JSON.stringify(w.rows).slice(0, 700));
}
await bankStarten({ karte: KARTE, an: [], weltFertig }); process.exit(0);
