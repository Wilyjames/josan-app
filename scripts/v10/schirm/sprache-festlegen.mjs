// ============================================================
//  12.09.2026 — LA LANGUE DU POSTE DE MESURE SE FIXE, ELLE NE SE SUBIT PAS.
//
//  CE QUI S'EST PASSÉ. Ce matin, sur ordre de le propriétaire (Wortlaut n°208, « la
//  langue se change aussi localement »), la langue est devenue propre à CHAQUE
//  poste : elle vit dans `localStorage["josan:anzeige"]`, et le choix personnel
//  l'emporte sur le standard de la maison. C'est le comportement voulu.
//
//  CE QUE ÇA A COÛTÉ LE SOIR MÊME. Le rejeu du 28.09 a rendu trois BLOCKED
//  « caméra : bouton « 📷 Scannen » introuvable ». Le bouton existe pourtant
//  sans condition (MaterialVerfolgung.jsx:755) — mais il s'écrit
//  `📷 {tt("Scannen")}`, donc « 📷 Numériser » sur un navigateur laissé en
//  français par une mesure précédente. La recette cherchait le mot allemand.
//
//  POURQUOI C'EST PLUS LARGE QUE TROIS ROUGES. Les recettes de la maison visent
//  des centaines de libellés allemands. Depuis ce matin, CHACUNE dépend de
//  l'état dans lequel une mesure antérieure a laissé son profil Chrome — un
//  état que personne ne remet à zéro et que rien n'affiche. C'est une dépendance
//  invisible entre deux campagnes séparées par des jours.
//
//  CE QU'ON FAIT. On fixe la langue UNE FOIS, à l'ouverture de la session, avant
//  que la recette ne joue. Une fois, et pas à chaque document : une recette qui
//  change la langue DANS l'app pour l'éprouver doit pouvoir le faire sans qu'on
//  la lui reprenne au rechargement suivant. `JOSAN_V10_SPRACHE=""` désarme.
// ============================================================

/** La clé du choix d'affichage personnel, telle que l'app la lit
 *  (src/lib/ui-schrift.js : UI_LOKAL_KEY). */
export const UI_LOKAL_KEY = "josan:anzeige";

/** Ce que devient le réglage local quand on y fixe la langue. Pure : le texte
 *  brut du magasin en entrée, le texte à y remettre en sortie (ou null si rien
 *  ne doit changer). Les autres champs du poste — thème, taille, police — ne
 *  sont jamais touchés : on fixe la langue, on ne remet pas le poste à neuf. */
export function mitSprache(roh, sprache) {
  if (!sprache) return null;
  let o = {};
  try { const p = JSON.parse(roh || "{}"); if (p && typeof p === "object" && !Array.isArray(p)) o = p; } catch { o = {}; }
  if (o.lang === sprache) return null;
  return JSON.stringify({ ...o, lang: sprache });
}

/** Fixe la langue de CE poste. Rend ce qui a été fait, pour que la ligne de la
 *  sonde puisse le porter : une mesure jouée dans une autre langue que celle
 *  qu'on croit doit pouvoir se relire. */
export async function spracheFestlegen(page, sprache) {
  if (!sprache) return { gesetzt: false, grund: "désarmée" };
  try {
    return await page.evaluate((k, s) => {
      const avant = localStorage.getItem(k);
      let o = {};
      try { const p = JSON.parse(avant || "{}"); if (p && typeof p === "object" && !Array.isArray(p)) o = p; } catch { o = {}; }
      const vorher = o.lang || null;
      if (vorher === s) return { gesetzt: false, vorher, nachher: s, grund: "déjà dans cette langue" };
      o.lang = s;
      localStorage.setItem(k, JSON.stringify(o));
      return { gesetzt: true, vorher, nachher: s };
    }, UI_LOKAL_KEY, sprache);
  } catch (e) {
    return { gesetzt: false, grund: String((e && e.message) || e).slice(0, 120) };
  }
}
