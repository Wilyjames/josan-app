// ============================================================
//  Notices Josan Cockpit — masquage avant prise de vue.
//
//  Exigence de le propriétaire (10.09.2026) : certaines informations ne doivent
//  JAMAIS partir dans un document qui circule.
//    · les colonnes « Gemeldet als » et « Abgerechnet als » du Wochenplan,
//      qui nomment qui a travaille sous quel nom et sous quel nom c'est
//      facture ;
//    · tout ce qui touche au titre de sejour (« Aufenthaltstitel »,
//      « Aufenthalt & Arbeitserlaubnis ») : colonne, ligne ou entree.
//
//  Le masquage se fait par le TEXTE de l'en-tete, jamais par un numero de
//  colonne : l'ordre des colonnes change avec les droits du profil, un
//  index se serait decale en silence. La colonne entiere disparait
//  (`display:none`), en-tete et cellules : rien a rogner ensuite, rien qui
//  transparaisse sous un flou.
// ============================================================

/** Motifs interdits a l'image. Compares en minuscules, accents compris. */
export const VERBOTEN = [
  "gemeldet als",
  "abgerechnet als",
  "aufenthalt",
  "arbeitserlaubnis",
];

/**
 * Masque dans la page ouverte tout ce qui porte un motif interdit.
 * A rappeler avant CHAQUE cliche : l'application re-rend ses tableaux a
 * chaque changement d'ecran, et un noeud recree revient visible.
 * Renvoie le compte de ce qui a ete masque, pour le journal de campagne.
 */
export async function maskieren(page, motifs = VERBOTEN) {
  try {
    return await page.evaluate((MOTS) => {
      const norm = (s) => (s || "").toLowerCase().replace(/\s+/g, " ").trim();
      const touche = (s) => { const n = norm(s); return MOTS.some((m) => n.includes(m)); };
      let n = 0;
      const cacher = (el) => { if (el && el.style) { el.style.setProperty("display", "none", "important"); n++; } };

      // 1. Colonnes de tableau : on lit les en-tetes, on retire la colonne.
      for (const table of document.querySelectorAll("table")) {
        const entetes = [...table.querySelectorAll("thead th, tr:first-child th")];
        const index = [];
        entetes.forEach((th, i) => { if (touche(th.textContent)) index.push(i); });
        if (!index.length) continue;
        for (const rang of table.rows) {
          for (const i of index) if (rang.cells[i]) cacher(rang.cells[i]);
        }
      }

      // 2. Listes de definition et fiches : l'etiquette porte le motif.
      for (const el of document.querySelectorAll("dt, .lbl, .k, .feld-label")) {
        if (!touche(el.textContent)) continue;
        cacher(el);
        const suivant = el.nextElementSibling;
        if (suivant && (suivant.tagName === "DD" || suivant.classList.contains("val"))) cacher(suivant);
      }

      // 3. Entrees isolees : option de liste deroulante, ligne de document,
      //    resume depliable. On remonte au bloc qui porte la ligne entiere.
      const PORTEURS = "option, .doc-row, .dok-item, .antr-item, .liste-item, li, summary, .chip, .st-chip";
      for (const el of document.querySelectorAll(PORTEURS)) {
        if (!touche(el.textContent)) continue;
        if (el.querySelector("table")) continue;   // jamais un conteneur d'ecran
        cacher(el);
      }
      return n;
    }, motifs);
  } catch {
    return 0;   // page en cours de navigation : le prochain cliche remasquera
  }
}

/** Filet CSS pose une fois : ce qui porte deja une classe connue reste cache. */
export const MASK_CSS = `
[data-spalte="gemeldet"],[data-spalte="abgerechnet"],
[data-feld="aufenthalt"],[data-feld="arbeitserlaubnis"]{display:none!important}
`;
