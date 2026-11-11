// ============================================================
//  BÜRO-PERSONAL — LES RÈGLES D'ÉCRAN, PURES (11.11.2026 · revue complète
//  lohn, M1.c-lohn2). Lues par BueroPersonal.jsx et par le banc
//  `lohn2-buero-personal-schirm`.
// ============================================================

// P-1 · LES KONDITIONEN NON LUES S'ÉCRIVAIENT EN BLANC. Le formulaire se
// préremplit depuis `konfig` (bueroRepository.konfigListe). Tant que cette
// lecture n'était pas arrivée — ou quand elle tombait, ce que l'écran ne
// disait nulle part — `konfig` valait `{}` : Fixgehalt et Soll s'ouvraient
// VIDES. Or la porte `bueroKonditionenSetzen` n'écrit pas « le champ changé » :
// elle écrit le jeu ENTIER (modus, fixgehalt, stundenTag/Woche/Monat). Changer
// un seul Soll renvoyait donc les autres à `null` — un Fixgehalt effacé de la
// paie du bureau, sans un mot.
// La règle : les Konditionen d'une fiche EXISTANTE ne s'éditent que si elles
// ont été LUES au moment où le formulaire s'est ouvert. Une personne neuve
// n'a rien à lire : elle n'est jamais retenue. Aucun droit ne bouge — c'est un
// verrou d'état, il nomme son motif et tombe à la réouverture.
export const KONDITIONEN_LIEST = "Büro-Konditionen werden gelesen …";
export const KONDITIONEN_LESEFEHLER = "Die Büro-Konditionen konnten nicht gelesen werden — sie bleiben gesperrt, damit kein Fixgehalt und kein Soll leer überschrieben wird. Formular schließen und erneut öffnen.";

export const konfigStand = (q) =>
  (q && q.data !== undefined ? "gelesen" : q && q.isError ? "fehler" : "liest");

/** `""` = éditable ; sinon le motif du verrou (clef de texte). */
export const konditionenSperre = ({ neu = false, gelesenBeimOeffnen = false, stand = "liest" } = {}) => {
  if (neu || gelesenBeimOeffnen) return "";
  return stand === "liest" ? KONDITIONEN_LIEST : KONDITIONEN_LESEFEHLER;
};

// P-2 · UN GESTE TOMBÉ SE TAISAIT. « Austreten » n'avait pas de `catch` (un
// rejet de la porte restait une promesse rejetée, formulaire ouvert, aucun
// mot) ; « Wiederherstellen » posait son erreur dans `fehler`, qui ne se rend
// que DANS le formulaire — or ce bouton vit dans la liste, formulaire fermé.
// Le texte d'un refus, quelle que soit sa forme.
export const fehlerText = (e) => (e && e.message ? e.message : String(e == null ? "" : e)) || "Fehler";
