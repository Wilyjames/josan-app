// ============================================================
//  LENTEUR 06.11 · POINT 5a — L'ARCHIVE DES ENVOIS DE PLAN REMPLACÉS.
//  `planMitteilungenEinfuegen` (lib/planMitteilung.js) retire de `state:msgs`
//  l'envoi précédent, non lu, du même MA pour la même semaine. Ce qui est
//  retiré n'est JAMAIS effacé : il s'ajoute ici à `state:msgs_archiv`
//  (décision du coordinateur, 06.11 : écriture seule, aucune lecture au
//  démarrage, écrite seulement par Plan senden ; droits serveur = ceux de
//  state:msgs, MA fermé — banc PGlite l5a-archiv-rechte).
//  Le geste passe par la file sérialisée de la clé (sSeriell : un onglet à la
//  fois, rejeu sur collision CAS) ; un id déjà archivé ne l'est pas deux fois.
//  Banc : src/__tests__/lenteur-0611/l5a-msgs-archiv.test.js
// ============================================================
import { sGet, sSet, sSeriell } from "./storage.js";

export const MSGS_ARCHIV_KEY = "state:msgs_archiv";

/** Ajoute `ersetzt` à l'archive. Rend le nombre ajouté. `dep` : { sGet, sSet, sSeriell, jetzt } (bancs). */
export async function msgsArchivieren(ersetzt, dep = {}) {
  const liste = (Array.isArray(ersetzt) ? ersetzt : []).filter((m) => m && m.id != null);
  if (!liste.length) return 0;
  const lesen = dep.sGet || sGet, schreiben = dep.sSet || sSet, seriell = dep.sSeriell || sSeriell;
  const am = (dep.jetzt || (() => new Date().toISOString()))();
  let n = 0;
  await seriell(MSGS_ARCHIV_KEY, async () => {
    const alt = await lesen(MSGS_ARCHIV_KEY, []);
    if (alt != null && !Array.isArray(alt)) throw new Error("state:msgs_archiv ist keine Liste — nichts überschrieben");   // jamais écraser
    const vorher = Array.isArray(alt) ? alt : [];
    const da = new Set(vorher.map((m) => m && String(m.id)));
    const neu = liste.filter((m) => !da.has(String(m.id))).map((m) => ({ ...m, archiviertAm: am, archivGrund: "plan_ersetzt" }));
    n = neu.length;
    if (n) await schreiben(MSGS_ARCHIV_KEY, [...vorher, ...neu]);
  });
  return n;
}
