// T36 W1 · AUDIT3 A3-app-T6-03 (13.11.2026, M3.app37) — « Alle empfangenen Uploads löschen » sans perte silencieuse.
// Avant : la boucle effaçait les binaires sans try/catch. Au premier échec, l'exception sortait du clic : les LN gardaient un
// fileId vers un fichier effacé (« hochgeladen ✓ » sur du vide), sans aucun message. Et AU/Lohn repartaient d'une copie
// prise au clic. Ici, comme ses frères freigebenWoche/AU/Lohn : on note ce qui est VRAIMENT parti, on s'arrête au premier
// échec, et l'écran ne marque « freigegeben » que les entrées dont tous les fichiers sont partis (ou restent pour un autre LN).
/**
 * @param {{ garde: {entfernen:string[], behalten:string[]}, lnAll: {k:string, rec:object}[], auAlt: object[], lohnD: object[],
 *           vollzugriff: boolean, entfernen: (id:string)=>Promise<unknown> }} p
 *   garde : le résultat de lnFreigabeDateien(lnState, clés) (doku-d123 D-1), calculé par l'écran.
 * @returns {Promise<{ lnFrei: string[], auFrei: Set<string>, lohnFrei: Set<string>, fehler: unknown }>}
 *   lnFrei : clés LN à marquer ; auFrei / lohnFrei : ids d'AU / de lignes de paie dont le fichier est parti ; fehler : 1er échec ou null.
 */
export async function alleUploadsFreigeben({ garde, lnAll, auAlt, lohnD, vollzugriff, entfernen }) {
  const { entfernen: lnWeg, behalten } = garde;
  const weg = new Set(behalten);   // un binaire gardé pour un autre LN n'a pas à partir : l'entrée peut être marquée
  const auFrei = new Set(), lohnFrei = new Set();
  let fehler = null;
  try {
    for (const id of lnWeg) { await entfernen(id); weg.add(id); }
    if (vollzugriff) {
      for (const a of auAlt) { await entfernen(a.fileId); auFrei.add(a.id); }
      for (const l of lohnD) { await entfernen(l.fileId); lohnFrei.add(l.id); }
    }
  } catch (e) { fehler = e || new Error("unbekannt"); }
  const lnFrei = lnAll.filter((x) => !x.rec.fileId || weg.has(x.rec.fileId)).map((x) => x.k);   // succès complet : toutes, comme avant
  return { lnFrei, auFrei, lohnFrei, fehler };
}

// AUDIT-FIX modB 08.12.2026 · B06 — « Dateien freigeben » d'UNE semaine : le même chemin que le geste de masse.
// Avant, `freigebenWoche` (SpeicherView) effaçait en boucle puis marquait TOUTE la semaine ; au premier échec rien n'était
// marqué, et les LN déjà vidés gardaient un fileId vers un binaire effacé. Ici : on ne marque que ce qui est VRAIMENT parti.
/** @returns {Promise<{ lnFrei: string[], fehler: unknown }>} */
export async function lnWocheFreigeben({ garde, list, entfernen }) {
  const { lnFrei, fehler } = await alleUploadsFreigeben({ garde, lnAll: list, auAlt: [], lohnD: [], vollzugriff: false, entfernen });
  return { lnFrei, fehler };
}
