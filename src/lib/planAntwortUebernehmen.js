// ============================================================
//  K07.1 (Cockpit-Test, 30.10.2026) — LA RÉPONSE D'UNE ÉCRITURE NE
//  RECOUVRE PAS UNE SAISIE PLUS RÉCENTE.
//
//  Mesuré au staging (Einsatzleiter, KW45) : douze champs d'un Kasten tapés à
//  300 ms d'intervalle, trois perdus sans un mot (aucun à 2,5 s). La réponse
//  de `writeWeekZusammengefuehrt` remplaçait la semaine de l'écran même quand
//  une saisie plus récente y était déjà ; la saisie suivante partait de cet
//  état ancien et chassait l'attente de la file (`schreibfile.js`, la
//  dernière valeur gagne).
//
//  Règle : la semaine du serveur ne remplace l'écran que s'il montre ENCORE
//  l'objet envoyé (`updateWeek` crée un objet neuf à chaque saisie). Sinon
//  l'écran garde la saisie récente ; son écriture, déjà en file, relit le
//  serveur et fusionne (W2), et c'est SA réponse qui reviendra à l'écran.
// ============================================================
export function serverWocheUebernehmen(d, tag, gesendet, serverWoche) {
  if (!d || !d.weeks || !serverWoche) return d;
  const i = d.weeks.findIndex((x) => x && x.tag === tag);
  if (i < 0) return d;
  if (gesendet && d.weeks[i] !== gesendet) return d;
  const weeks = d.weeks.slice(); weeks[i] = serverWoche; return { ...d, weeks };
}
