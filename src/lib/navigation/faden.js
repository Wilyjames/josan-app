// ============================================================
//  NAVIGATION · LE FIL D'ARIANE. (Clause 407, lot N2 ; clause 417 : 6A,
//  « toujours visible sous le titre », réduit au parent au téléphone.)
//
//  Gruppe › Schirm › Woche › Sache, par exemple
//  « PLANUNG › Wochenplan › KW 41 › Rheinbrücke ». Les mots du groupe et de
//  l'écran sont ceux du MENU, lus dans le menu lui-même (`NAVG`) : le fil ne
//  renomme rien (menus sacrés, n°60), et un écran que le menu ne nomme pas
//  n'a pas de groupe inventé.
//
//  Le dernier morceau est l'endroit où l'on est : il ne se clique pas. Les
//  autres ramènent à leur niveau ; celui du groupe ouvre le menu sur ce
//  groupe.
// ============================================================
import { isoWeek, revDate } from "../dates.js";
import { ohneKlammer } from "../menue.js"; import { eintragWort } from "../navOrdnungPremium1214.js";

/** « KW 41 » pour un lundi (le mot « KW » traduit par l'appelant) ; "" quand la date ne se lit pas. */
export function kwText(montag, wort = "KW") {
  const m = revDate(montag);
  return m ? `${wort} ${isoWeek(m)}` : "";
}

/**
 *  Les morceaux du fil.
 *  @param navg   le menu, `[[gruppe, [[view, label, icon], …]], …]`
 *  @param view   l'écran ouvert
 *  @param woche  le texte de la semaine (écrans de semaine seulement), ou ""
 *  @param sache  `{ art, text }` de la chose ouverte, ou null
 *  @returns `[{ art: "gruppe"|"schirm"|"woche"|"sache", text, wert?, hier }]`
 */
export function fadenBauen({ navg = [], view = "", woche = "", sache = null } = {}) {
  const teile = [];
  for (const g of Array.isArray(navg) ? navg : []) {
    const items = Array.isArray(g && g[1]) ? g[1] : [];
    const it = items.find((x) => Array.isArray(x) && x[0] === view);
    if (it) {
      teile.push({ art: "gruppe", text: String(g[0]), wert: String(g[0]) });
      // Le nom tel que le menu l'affiche : sans la parenthèse, qui vit dans
      // l'infobulle de l'entrée (règle ⑥ du menu).
      teile.push({ art: "schirm", text: ohneKlammer(eintragWort(view, it[1])).name, wert: view });   // hotfix 14.12 : nav:ordnung_premium_1214 (AUS : le libellé de NAVG)
      break;
    }
  }
  if (!teile.length) return [];
  if (woche) teile.push({ art: "woche", text: String(woche) });
  if (sache && String(sache.text || "").trim()) {
    teile.push({ art: "sache", text: String(sache.text).trim(), sacheArt: String(sache.art || "") });
  }
  return teile.map((t, i) => ({ ...t, hier: i === teile.length - 1 }));
}

/** Le niveau parent, celui que le téléphone montre seul derrière « ‹ ». */
export function fadenEltern(teile) {
  return Array.isArray(teile) && teile.length >= 2 ? teile[teile.length - 2] : null;
}
