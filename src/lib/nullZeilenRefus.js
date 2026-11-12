// ============================================================
//  T6-S (SIM5, 23.10.2026) — UN UPDATE CONDITIONNEL QUI NE TOUCHE AUCUNE
//  LIGNE N'EST PAS FORCÉMENT UNE COLLISION.
//
//  DÉCISION DE LE PROPRIÉTAIRE (23.10, « décide selon ton vorschlag », tranchée par
//  la coordination). Le compare-and-swap de `supabase.js#set` envoie
//  `UPDATE … WHERE key = k AND version = v`. Zéro ligne touchée avait UNE
//  seule lecture : « quelqu'un a écrit entre-temps ». Il y en a une
//  seconde, et la production l'a payée (hotfix J-LOHN-BLOCK) : la policy
//  RLS d'UPDATE (USING) FILTRE la ligne pour un profil qui la VOIT sans
//  avoir le droit de l'ÉCRIRE (`qm` sur `state:lohnsaetze`). Postgres ne
//  lève alors aucune erreur — il ne trouve rien à mettre à jour. L'écran
//  disait « Daten wurden zwischenzeitlich geändert » à quelqu'un dont
//  personne n'avait touché les données : un mensonge, et un geste
//  (« prüfen », recharger, refaire) qui ne pouvait pas réussir.
//
//  LA RÈGLE. Zéro ligne touchée → `supabase.js` relit la ligne (il le
//  faisait déjà, S97, pour nommer l'état du serveur) :
//    (a) version relue ≠ version attendue → un tiers a écrit : COLLISION,
//        strictement comme avant ;
//    (b) version relue = version attendue → personne n'a écrit, la ligne
//        est là, et l'UPDATE ne l'a pas vue : le serveur a REFUSÉ. On le dit
//        sous la forme d'un refus de droit (`42501`, statut 403), que
//        `storage.js#istVerweigert` classe déjà `verweigert` (sSet ET rejeu
//        de la file, f0624b714) et que `istRechtRefus` reconnaît ;
//    (c) ligne illisible à la relecture (erreur, réseau, rien rendu) → on ne
//        devine pas : COLLISION, comme avant.
//
//  Le motif voyage avec le refus (doctrine « un refus exige son motif ») :
//  la phrase dit ce que la relecture a établi — lire, oui ; écrire, non.
//
//  Ce fichier est NEUF parce que `supabase.js` est cité par numéro de ligne :
//  il n'y gagne qu'un import et un appel, posés sur des lignes existantes.
//  Banc : src/lib/__tests__/sim5-t6s-refus-ist-kein-konflikt.test.js
// ============================================================

export const NUR_LESEN_REFUS_TEXT =
  "Keine Berechtigung: der Server hat diese Änderung abgelehnt — dieses Profil darf die Daten lesen, aber nicht ändern.";

/** Le compare-and-swap n'a touché aucune ligne : est-ce un REFUS (cas b) ?
 *  `stand` = la ligne relue ({ version, … } ou null), `erwartung` = ce que
 *  l'écriture attendait ({ da: true, v }). Seule une ligne relue PORTANT la
 *  version attendue dit « refus » ; tout le reste reste une collision. */
export function nullZeilenIstRefus(stand, erwartung) {
  if (!erwartung || erwartung.da !== true || erwartung.v == null) return false;
  if (!stand || stand.version == null) return false;            // (c) on ne devine pas
  return Number(stand.version) === Number(erwartung.v);          // (b) ; sinon (a)
}

/** Le refus, sous la forme que la maison reconnaît déjà : `istVerweigert`
 *  (code 42501, statut 403 — jamais une session morte) et `istRechtRefus`.
 *  Il ne porte PAS le drapeau `kollision` : ni les dix reprises de
 *  `mitWiederholung`, ni la garde du n°428 ne s'y appliquent. */
export function nurLesenRefus(key) {
  const f = new Error(NUR_LESEN_REFUS_TEXT);
  f.code = "42501";
  f.status = 403;
  f.verweigert = true;
  f.nullZeilen = true;
  f.key = key;
  return f;
}
