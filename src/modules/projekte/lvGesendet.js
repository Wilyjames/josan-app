// m1/ba-04 (11.11.2026, revue H2) : `gesendet` n'était jamais purgé — une alarme rangée (Nachtrag genehmigt)
// qui REVIENT dans la même session (Nachtrag abgelehnt ou storniert) n'était plus posée : cloche muette.
// Ce qui n'est plus attendu sort de la mémoire ; il repartira s'il redevient vrai.
export function gesendetBereinigen(gesendet, soll) {
  const bleibt = new Set(soll || []);
  for (const id of [...gesendet]) if (!bleibt.has(id)) gesendet.delete(id);
  return gesendet;
}
