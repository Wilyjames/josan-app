// ============================================================
//  NUIT 21.11.2026 (M8.lohn) — LA CLOCHE « Anwesenheit gemeldet — bitte qualifizieren » SUIT LE FAIT.
//  OUI de M3 (bus 607w, point 5). Constat : M8.personal, bus 70q5.
//
//  `melden` (repository.js) fait sonner dispo:einsatzleiter quand le Sakra signale un absent
//  (cloche `zeitbefund:<id>`, wichtig). Rien ne la retirait : ni la qualification de l'Einsatzleitung,
//  ni la correction du Sakra en « anwesend ». Elle restait non lue chez CHAQUE Einsatzleiter.
//
//  Sous la clé : dès que la case qui portait « abwesend » est qualifiée (ou corrigée), la cloche est
//  retirée — EN TÂCHE DE FOND, le geste n'attend jamais la porte des cloches et n'en reçoit aucune
//  erreur (règle du train n°1). Une case dont on SAIT qu'elle ne portait pas d'absence n'appelle rien.
//
//  CE QUE LE SAKRA NE VOIT PAS (mesuré au monde PGlite, toutes les migrations) : le serveur ne rend à un
//  compte Mitarbeiter que SES lignes de state:anwesen — la case du collègue qu'il vient de signaler
//  absent lui revient vide. `melden` passe donc « case inconnue » quand il n'a rien lu, et la cloche est
//  alors retirée par prudence (un appel de fond par présence pointée ; retirer une cloche qui n'existe
//  pas ne change rien). L'Einsatzleitung, elle, lit la case entière : une case vierge n'appelle rien.
//
//  Ce fichier n'écrit AUCUN Zeitbefund et ne touche aucun calcul. repository.js est cité par numéro
//  de ligne : ses trois appels sont posés en fin de ligne existante, il garde ses 1567 lignes.
//  Fiche : docs/schalter/zeitbefund-qualifiziert-glocke-1121.md
//  Bancs : src/__tests__/m8-nuit-1121/zeitbefund-qualifiziert-glocke{,-tabellen-pglite}.test.js
// ============================================================
import { clean } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js";

export const QUALIFIZIERT_GLOCKE_SCHALTER = "zeitbefund:qualifiziert_glocke_1121";
/** Le seul lecteur de la clé ; seule la valeur "an" allume, toute erreur de lecture = AUS. */
export function qualifiziertGlockeAn() { try { return schalterAn(QUALIFIZIERT_GLOCKE_SCHALTER) === true; } catch { return false; } }

/** L'id de la cloche à retirer, ou null. Pur. `vorher` : la case de state:anwesen AVANT le geste ;
 *  `ortKey` : sa clé ("" = la porte n'a pas pu lire la case — on retire alors par prudence). */
export function qualifiziertGlockeId(id, vorher, ortKey) {
  const z = clean(id);
  if (!z) return null;
  const vSt = vorher && typeof vorher === "object" ? clean(vorher.st) : clean(vorher);
  return !ortKey || vSt === "abwesend" ? "zeitbefund:" + z : null;
}

/** Retire sans attendre. Ne lève jamais, ne rend rien. Clé éteinte : rien n'est appelé. */
export function qualifiziertGlockeAus(repo, id, vorher, ortKey) {
  if (!qualifiziertGlockeAn()) return;
  const gid = qualifiziertGlockeId(id, vorher, ortKey);
  if (!gid || !repo) return;
  void Promise.resolve().then(() => repo.zurueckziehenAlle([gid]))
    .catch((e) => { console.warn("[zeitbefund] Glocke « bitte qualifizieren »", e); });
}
