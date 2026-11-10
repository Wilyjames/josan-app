// ============================================================
//  10.10.2026 · Wortlaut 531 — « arrange la cloche interne, la
//  synchronisation, notification dans l app ».
//
//  Ce que Wilfrid avait dit la veille (526 ②) : « la notification es bewegung
//  dans l app lorsque je suis dans mon profil ». Une cloche qui arrivait
//  pendant qu'on travaillait changeait le chiffre de la pastille, et rien
//  d'autre : pas un mouvement, pas une ligne. Il fallait regarder la pastille
//  au bon moment pour savoir qu'il s'était passé quelque chose.
//
//  Ici, la part PURE : reconnaître ce qui vient d'ARRIVER. Une arrivée est une
//  cloche non lue que cet écran n'a pas encore vue. La première liste lue ne
//  compte pas (ce qui était là au chargement n'est pas une arrivée), et une
//  cloche REMPLACÉE (même id, contenu changé : la porte `sende` lui donne une
//  nouvelle date et efface son « lu », S-085) en est une, parce que c'est une
//  nouvelle information.
// ============================================================

/** L'identité d'une cloche pour l'œil : son id ET sa date d'émission. */
export function ankunftSchluessel(n) {
  return n && n.id != null ? String(n.id) + "|" + String(n.created_at || "") : "";
}

/**
 * `gesehen` : l'ensemble rendu par l'appel précédent, ou `null` au premier.
 * Rend `{ gesehen, neu }` : le nouvel ensemble à garder, et les arrivées, la
 * plus récente d'abord. Ne modifie pas l'ensemble reçu.
 */
export function neueAnkuenfte(gesehen, liste) {
  const alle = (Array.isArray(liste) ? liste : []).filter((n) => n && n.id != null);
  const naechste = new Set(gesehen || []);
  const neu = [];
  for (const n of alle) {
    const s = ankunftSchluessel(n);
    if (naechste.has(s)) continue;
    naechste.add(s);
    if (gesehen && !n.gelesen_am) neu.push(n);
  }
  neu.sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
  return { gesehen: naechste, neu };
}

/** Le titre de l'onglet avec le nombre de non lus devant, « (3) Josan ».
 *  Un ancien préfixe est retiré d'abord : le titre ne s'empile jamais. */
export function titelMitZahl(titel, anzahl) {
  const roh = String(titel || "").replace(/^\(\d+\+?\)\s+/, "");
  if (!(anzahl > 0)) return roh;
  return `(${anzahl > 99 ? "99+" : anzahl}) ${roh}`;
}

// ------------------------------------------------------------
//  Audit 11.11.2026 · mod-notifications — LA MÉMOIRE DES ARRIVÉES APPARTIENT
//  À UN DESTINATAIRE. La cloche de la Disposition reste montée quand on change
//  de profil (Lohn → Verwaltung, App.jsx `setSession`) : elle gardait
//  l'ensemble « déjà vu » du profil d'AVANT, et toute la liste non lue du
//  profil d'APRÈS passait pour arrivée à l'instant — la cloche se balançait et
//  annonçait « 12 neue Benachrichtigungen » pour des avis vieux de trois jours.
//  `schluessel` = la clé du destinataire (notifKey). Autre clé : la première
//  liste lue de CE destinataire n'est pas une arrivée, exactement comme au
//  chargement.
// ------------------------------------------------------------
export function ankunftFuer(gemerkt, schluessel, liste) {
  const gleich = !!gemerkt && gemerkt.schluessel === schluessel;
  const r = neueAnkuenfte(gleich ? gemerkt.gesehen : null, liste);
  return { schluessel, gesehen: r.gesehen, neu: r.neu };
}
