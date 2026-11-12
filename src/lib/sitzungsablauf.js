// ============================================================
//  LA SESSION QUI S'ÉTEINT TOUTE SEULE — vingt-cinq minutes sans un geste.
//
//  07.10.2026, le propriétaire : « il faut aussi que lorsque quelqu'un ouvre une
//  session et est inactif pendant 25 min, la session se déconnecte
//  automatiquement ». Un téléphone posé sur un tableau de bord, un écran de
//  bureau laissé ouvert pendant une réunion : la session reste ouverte, et
//  n'importe qui passe devant voit le plan, la paie, les dossiers.
//
//  CE FICHIER NE DÉCONNECTE PERSONNE. Il CALCULE, et c'est tout : à partir du
//  dernier geste et de l'heure qu'on lui donne, il dit s'il reste du temps,
//  s'il faut avertir, et si le délai est passé. La déconnexion est le geste de
//  l'écran (`components/SitzungsWache.jsx`), par la porte de la coque.
//
//  TROIS RÈGLES QUI ÉVITENT UNE DÉCONNEXION INJUSTE.
//
//  ① UNE HORLOGE ILLISIBLE NE DÉCONNECTE PAS. Sans dernier geste lisible, la
//    lecture rend `lesbar: false` et le garde ne fait RIEN. Déconnecter sur une
//    date qu'on n'a pas su lire serait jeter dehors quelqu'un qui travaille.
//
//  ② ON AVERTIT AVANT. La dernière minute est une minute d'avertissement, avec
//    un bouton pour rester. Une session qui tombe sans prévenir fait perdre ce
//    qu'on était en train de taper.
//
//  ③ LE DÉLAI EST UNE DONNÉE, PAS UNE CONSTANTE CACHÉE. Vingt-cinq minutes est
//    la valeur de le propriétaire ; elle est nommée ici, une fois, et l'appelant peut
//    la changer sans toucher à la règle.
// ============================================================

/** Le délai de le propriétaire, en minutes. */
export const SITZUNG_FRIST_MIN = 25;
/** Le même, en millisecondes. */
export const SITZUNG_FRIST_MS = SITZUNG_FRIST_MIN * 60 * 1000;
/** L'avertissement : la dernière minute avant la fin. */
export const SITZUNG_WARNUNG_MS = 60 * 1000;
/** Le battement du garde : assez court pour que la minute d'avertissement
 *  soit juste, assez long pour ne rien coûter. */
export const SITZUNG_TAKT_MS = 5000;

/**
 *  LES GESTES QUI COMPTENT COMME UNE PRÉSENCE.
 *
 *  Un mouvement de souris seul n'en est pas un : une souris bouge quand on
 *  pousse le bureau. Un clic, une touche, un défilement, un doigt, et le
 *  retour sur l'onglet : voilà quelqu'un qui est là.
 */
export const AKTIVITAET_EREIGNISSE = Object.freeze([
  "pointerdown", "keydown", "wheel", "touchstart", "focus", "visibilitychange",
]);

const zahl = (v) => {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.getTime();
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const s = String(v == null ? "" : v).trim();
  if (!s) return null;
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : null;
};

/**
 *  L'ÉTAT DE LA SESSION, à cet instant.
 *
 *  @param letzteAktivitaet  le dernier geste (Date, nombre ou ISO)
 *  @param jetzt             l'instant, donné par l'appelant (jamais pris ici)
 *  @param opt.fristMs       le délai, par défaut celui de le propriétaire
 *  @param opt.warnungMs     la fenêtre d'avertissement
 *  @returns `{ lesbar, restMs, restSekunden, warnt, abgelaufen }`.
 *           `lesbar: false` veut dire « on ne sait pas » : l'appelant ne fait
 *           alors RIEN, et surtout ne déconnecte pas.
 */
export function sitzungsLage(letzteAktivitaet, jetzt, opt = {}) {
  const o = opt && typeof opt === "object" ? opt : {};
  const fristMs = Number.isFinite(Number(o.fristMs)) && Number(o.fristMs) > 0
    ? Number(o.fristMs) : SITZUNG_FRIST_MS;
  const warnungMs = Number.isFinite(Number(o.warnungMs)) && Number(o.warnungMs) >= 0
    ? Number(o.warnungMs) : SITZUNG_WARNUNG_MS;
  const letzte = zahl(letzteAktivitaet);
  const nun = zahl(jetzt);
  if (letzte === null || nun === null) {
    return { lesbar: false, restMs: null, restSekunden: null, warnt: false, abgelaufen: false };
  }
  //  UNE HORLOGE QUI RECULE NE DÉCONNECTE PAS. Un appareil qui remet son heure
  //  à l'heure (ou un fuseau qui change) peut placer le dernier geste dans le
  //  futur : on tient alors la session pour fraîche, au lieu de la fermer sur
  //  un calcul négatif.
  const verbraucht = Math.max(0, nun - letzte);
  const restMs = Math.max(0, fristMs - verbraucht);
  return {
    lesbar: true,
    restMs,
    restSekunden: Math.ceil(restMs / 1000),
    warnt: restMs > 0 && restMs <= warnungMs,
    abgelaufen: restMs === 0,
  };
}

/** Le délai en minutes, pour une phrase d'écran : la valeur voyage à côté du
 *  texte, jamais dedans (une phrase qui porte un nombre n'est pas une clé). */
export const fristMinuten = (fristMs = SITZUNG_FRIST_MS) =>
  Math.max(1, Math.round(Number(fristMs) / 60000));
