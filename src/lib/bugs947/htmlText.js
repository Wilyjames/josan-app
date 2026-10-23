// ============================================================
//  BUGS-947 · L01 · S018-5 — DU XSS STOCKE DANS LA FENETRE D'IMPRESSION.
//
//  CE QUI ETAIT FAUX. L'export/impression du plan fabrique du HTML a la
//  main et y colle, bruts, des champs que N'IMPORTE QUI pouvant editer le
//  plan a saisis : le nom de la Baustelle (`title`), `D.kunde`, `D.status`,
//  `D.ap`, l'URL du Treffpunkt et les noms des gens. Un nom de chantier
//  comme   <img src=x onerror=...>   devenait du script execute dans une
//  fenetre ouverte depuis l'origine de l'application — donc avec acces a
//  son stockage et a sa session. C'est du XSS stocke, et le vecteur est
//  un champ de saisie ordinaire.
//
//  La reparation est le minimum qui tienne : tout ce qui vient de la
//  donnee passe par `esc()`, et une URL n'est posee que si son schema est
//  http ou https — un `javascript:` dans un champ Treffpunkt serait sinon
//  un second vecteur, dans un attribut cette fois.
// ============================================================

const ZEICHEN={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};

/** Rend un texte sans danger dans du HTML, attribut compris. */
export function esc(v){
  if(v==null)return "";
  return String(v).replace(/[&<>"']/g,c=>ZEICHEN[c]);
}

/** Une URL qu'on accepte de poser dans un href : http(s) uniquement, et
 *  echappee. Tout le reste rend "" — donc aucun lien, plutot qu'un lien
 *  qui execute.
 */
export function sichereUrl(v){
  const s=String(v==null?"":v).trim();
  if(!/^https?:\/\//i.test(s))return "";
  return esc(s);
}
