// PS-01 : l'écriture du MA par le chemin RÉEL de l'arbre où le banc tourne.
//  · base sans droits-fuites : la ligne lui est visible → update REST de la valeur entière ;
//  · avec droits-fuites (B1, 20261106120000) : la ligne lui est CACHÉE (un update REST
//    toucherait 0 ligne, en silence) → app_state_eigen_schreiben(key, wert, version),
//    la porte qui fond sa part dans la valeur entière, puis les gardes jugent comme avant.
//  `als(fn)` exécute fn dans la session du MA.
export async function maSchreiben(db, als, key, wert) {
  const sichtbar = await als(async () => (await db.query("select 1 from public.app_state where key = $1", [key])).rows.length > 0);
  if (sichtbar) {
    await als(() => db.query("update public.app_state set value = $1 where key = $2", [JSON.stringify(wert), key]));
    return;
  }
  await als(async () => {
    const r = (await db.query("select public.app_state_eigen_lesen($1) r", [key])).rows[0].r;
    await db.query("select public.app_state_eigen_schreiben($1, $2, $3)", [key, JSON.stringify(wert), r ? Number(r.version) : null]);
  });
}
