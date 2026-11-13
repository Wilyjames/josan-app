// ============================================================
//  TUTORIAL · LES DÉCISIONS DE L'HÔTE, PURES. (Audit du 11.11.2026.)
//
//  Le document est INJECTÉ : un banc joue ces gestes sur un écran de poche,
//  sans navigateur (le dépôt n'a pas de DOM).
//
//  ① OUVRIR LA VUE D'UN CHAPITRE COMME UNE PERSONNE L'OUVRE.
//  MESURÉ le 11.11 en jouant les 82 chapitres dans le monde d'exercice :
//  l'hôte touchait l'entrée du menu (`menue-eintrag-<vue>`) et lançait le
//  lecteur 600 ms plus tard, sans regarder où l'app était arrivée. Or le menu
//  d'aujourd'hui est REGROUPÉ : l'entrée de tête d'une Zentrale ouvre son
//  onglet le plus urgent (`zentraleZiel`), pas la vue nommée. « Fahrzeugliste »
//  ouvrait « TÜV & Wartung » : le chapitre « Die Fahrzeuge führen » se jouait
//  sur un autre écran, quatre étapes sur quatre « nicht auf dem Bildschirm ».
//  Désormais la vue se VÉRIFIE (l'amorce de l'écran la porte, `data-sicht`),
//  et l'onglet de la Zentrale se touche quand il faut (`zentrale.<id>.<vue>`),
//  comme une personne le fait.
//
//  ② CE QUE LA FIN D'UNE VISITE PROPOSE. Une session qui n'est pas prête (un
//  Mitarbeiter en pleine première installation) ne choisit pas de chapitre :
//  la fin de la visite ne lui propose donc ni « Alle Kapitel » (le bouton ne
//  faisait RIEN : la liste attend une session prête) ni l'Übungsmodus.
// ============================================================
const txt = (v) => String(v == null ? "" : v).trim();

/** Combien de battements on laisse à l'écran pour arriver sur la vue. */
export const SICHT_GEDULD = 8;

/** La vue que l'écran montre : l'amorce la porte ; dans l'app du Mitarbeiter
 *  (son amorce vit dans le menu de l'avatar, fermé la plupart du temps),
 *  l'onglet courant de sa barre. `null` quand rien ne le dit. */
export function gezeigteSicht(doc) {
  try {
    const el = doc.querySelector('[data-anker="tutorial.anstoss"][data-sicht]');
    if (el) return txt(el.getAttribute("data-sicht")) || null;
    const tab = doc.querySelector('[data-anker^="ma-tab-"][aria-current="page"]');
    return tab ? txt(tab.getAttribute("data-anker")).slice("ma-tab-".length) || null : null;
  } catch { return null; }
}

/**
 *  ③ L'ÉCRAN A-T-IL CHANGÉ SOUS LA VISITE ? La zone montrée reste utilisable :
 *  un toucher dans la bande d'une Zentrale ou dans la barre du Mitarbeiter
 *  change d'écran. MESURÉ le 11.11 : la visite de « Auto ↔ Mitarbeiter »
 *  continuait sur « Führerscheine » sous son ancien titre, montrait une zone
 *  de l'autre écran et comptait l'ancienne page comme vue. `anfang` est la vue
 *  relevée à l'ouverture de la visite ; rend la NOUVELLE vue, ou `null`.
 */
export function sichtGewechselt(doc, anfang) {
  const a = txt(anfang);
  if (!a) return null;
  const jetzt = gezeigteSicht(doc);
  return jetzt && jetzt !== a ? jetzt : null;
}

/** L'onglet d'une Zentrale qui ouvre `sicht` : `zentrale.<id>.<vue>`, ou
 *  `zentrale.<id>.team.<vue>` pour les écrans rangés sous « Team ». */
export function zentraleReiter(doc, sicht) {
  const s = txt(sicht);
  if (!s) return null;
  let alle;
  try { alle = doc.querySelectorAll('[data-anker^="zentrale."]'); } catch { return null; }
  for (const el of alle) {
    const t = txt(el.getAttribute("data-anker")).split(".");
    if (t[t.length - 1] !== s) continue;
    if (t.length === 3 || (t.length === 4 && t[2] === "team")) return el;
  }
  return null;
}

/** La ligne « Profil » du menu de l'avatar du Mitarbeiter, quand ce menu est
 *  ouvert (MESURÉ le 11.11 : l'onglet `ma-tab-profil` n'existe plus au
 *  téléphone, et sur grand écran il ouvre ce menu ; les chapitres « Profil »
 *  ne démarraient pas, ou se jouaient par-dessus le menu ouvert). */
export function profilZeile(doc) {
  try {
    const menu = doc.querySelector('[data-anker="ma-kopf-gesten"]');
    return menu && typeof menu.querySelector === "function" ? menu.querySelector('[data-anker="ma-avatar"]') : null;
  } catch { return null; }
}

/**
 *  UN battement de l'ouverture. `stand` est la mémoire de l'ouverture (un
 *  objet vide au départ, gardé d'un battement à l'autre). Rend :
 *   · « fehlt »   l'entrée du menu (ou l'onglet du Mitarbeiter) n'est pas là ;
 *   · « getippt » un toucher vient d'être fait, l'écran doit suivre ;
 *   · « wartet »  l'écran n'est pas encore sur la vue ;
 *   · « offen »   la vue est ouverte (ou rien ne permet plus de le vérifier :
 *                 le lecteur dira alors lui-même ce qui manque).
 *  Chaque élément n'est touché qu'UNE fois : jamais de boucle de touchers.
 */
export function sichtOeffnen(doc, stand, { anker, sicht } = {}) {
  const s = txt(sicht);
  const maProfil = s === "profil" && txt(anker).startsWith("ma-tab-");
  if (!stand.getippt) {
    let el;
    try { el = doc.querySelector('[data-anker="' + txt(anker).replace(/"/g, "") + '"]'); } catch { el = null; }
    if (!el && maProfil) {
      // Au téléphone, la barre du Mitarbeiter n'a pas d'onglet « Profil » :
      // on ouvre le menu de l'avatar, puis sa ligne « Profil ».
      const zeile = profilZeile(doc);
      if (zeile) {
        stand.getippt = true; stand.zeile = true; stand.seit = 0;
        try { zeile.click(); } catch { /* le lecteur dira ce qui manque */ }
        return "getippt";
      }
      let knopf;
      try { knopf = doc.querySelector('[data-anker="ma-kopf-menu"]'); } catch { knopf = null; }
      if (!knopf || stand.menu) return "fehlt";
      stand.menu = true;
      try { knopf.click(); } catch { /* rien */ }
      return "getippt";
    }
    if (!el) return "fehlt";
    stand.getippt = true; stand.seit = 0;
    try { el.click(); } catch { /* le lecteur dira ce qui manque */ }
    return "getippt";
  }
  stand.seit = (stand.seit || 0) + 1;
  const jetzt = gezeigteSicht(doc);
  if (jetzt === s) return "offen";
  // Sur grand écran, « Profil » de la barre latérale ouvre le MENU de l'avatar,
  // pas le Profil : sa ligne « Profil » se touche alors, une fois.
  if (maProfil && !stand.zeile) {
    const zeile = profilZeile(doc);
    if (zeile) {
      stand.zeile = true;
      try { zeile.click(); } catch { /* le lecteur dira ce qui manque */ }
      return "getippt";
    }
  }
  const reiter = zentraleReiter(doc, s);
  if (reiter && reiter.getAttribute("aria-current") === "page") return "offen";
  if (reiter && !stand.reiter) {
    stand.reiter = true;
    try { reiter.click(); } catch { /* le lecteur dira ce qui manque */ }
    return "getippt";
  }
  // Ni amorce ni onglet : rien à vérifier, on joue comme avant.
  if (jetzt == null && !reiter) return "offen";
  return stand.seit >= SICHT_GEDULD ? "offen" : "wartet";
}

/** Ce que la fin d'une visite sur place propose, selon que la session est prête. */
export function fuehrungsAngebot({ bereit, hier = [], eigene = [], weitere = [] } = {}) {
  if (!bereit) return { ueben: [], alle: false };
  return { ueben: Array.isArray(hier) ? hier : [], alle: !!((eigene && eigene.length) || (weitere && weitere.length)) };
}

/**
 *  ④ UN ÉLÉMENT REPLIÉ N'EST PAS À L'ÉCRAN. MESURÉ le 11.11 : dans un
 *  `<details>` FERMÉ, le navigateur garde à son contenu une taille non nulle
 *  (le Kompass de la Lage, replié sous « Alle Aufgaben », mesurait 906 × 611).
 *  Le lecteur le croyait visible et entourait d'un halo une zone vide. Comme la
 *  visite sur place : seul le `<summary>` d'un `<details>` fermé se voit ; un
 *  élément sous `hidden` ou `inert` non plus.
 */
export function verborgen(el) {
  if (!el || typeof el.closest !== "function") return false;
  try {
    if (el.closest("[hidden],[inert]")) return true;
    // Un `<details>` fermé se VOIT lui-même (sa ligne de titre) : on cherche au-dessus de lui.
    let zu = el.closest("details:not([open])");
    if (zu === el) zu = el.parentElement && typeof el.parentElement.closest === "function" ? el.parentElement.closest("details:not([open])") : null;
    if (!zu) return false;
    const sum = el.closest("summary");
    return !(sum && sum.parentElement === zu);
  } catch { return false; }
}

/**
 *  ⑤ L'ÉLÉMENT MONTRÉ EST-IL SORTI DE L'ÉCRAN ? MESURÉ le 11.11 au téléphone :
 *  le lecteur amenait l'élément à l'écran UNE fois ; si la page finissait de se
 *  construire ensuite (un bloc qui arrive au-dessus), l'élément repartait hors
 *  de l'écran et l'étape restait sans halo, sans un mot. Hors de l'écran, on le
 *  ramène de nouveau. `r` est son rectangle, `b` et `h` la taille de l'écran.
 */
export function ausserSicht(r, b, h) {
  if (!r) return false;
  return r.bottom <= 0 || r.top >= h || r.right <= 0 || r.left >= b;
}

/**
 *  ⑥ CE QUE LE TUTORIAL TOUCHE QUAND IL MONTRE LE GESTE. MESURÉ le 11.11 : une
 *  étape « tippen » posée sur un `<details>` (la carte « Fakten und
 *  Entscheidung » de l'Unterkunft) ne dépliait rien quand le Tutorial faisait
 *  le geste : `details.click()` ne bascule pas, seul un toucher sur sa ligne de
 *  titre le fait. On touche donc son `<summary>`.
 */
export function tippZiel(el) {
  if (!el) return el;
  try {
    if (String(el.tagName || "").toUpperCase() !== "DETAILS") {
      // 13.11 (M3, poste 23) : un conteneur peut DÉSIGNER son geste par
      // `data-tut-tipp` (la ligne du Planungsassistent au téléphone, qui ouvre
      // le tiroir). Seulement s'il se voit ; sinon on touche l'élément lui-même.
      const k = typeof el.querySelectorAll === "function" ? el.querySelectorAll("[data-tut-tipp]") : [];
      for (const z of k) {
        const r = typeof z.getBoundingClientRect === "function" ? z.getBoundingClientRect() : null;
        if (r && r.width > 0 && r.height > 0 && !verborgen(z)) return z;
      }
      return el;
    }
    for (const k of el.children || []) if (String(k.tagName || "").toUpperCase() === "SUMMARY") return k;
  } catch { /* on touche l'élément lui-même */ }
  return el;
}

/**
 *  ⑦ LA PATIENCE D'UNE ÉTAPE. MESURÉ le 11.11 : l'horloge de l'attente n'était
 *  posée qu'UNE fois, à la première étape du chapitre. Six secondes plus tard,
 *  toute étape dont l'élément arrivait un battement après le toucher (un volet
 *  qui s'ouvre, une carte qui se déplie) affichait aussitôt « nicht auf dem
 *  Bildschirm ». L'horloge repart à chaque étape ; `seit` est son départ.
 */
export function geduldVorbei(seit, jetzt, ms) {
  const a = Number(seit), b = Number(jetzt);
  if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0) return false;
  return b - a > ms;
}
