// ============================================================
//  UN MOT COUPE EN DEUX SE MESURE, IL NE SE DEVINE PAS.
//
//  13.09.2026, ordre de le propriétaire : « corrige également tous les endroits qui ont
//  ce genre de défaut dans l'app », capture à l'appui — la matrice des documents
//  affichait « GESPERR / T FÜR / BÜP ».
//
//  POURQUOI UN INSTRUMENT ET PAS UNE RELECTURE DU CSS. La feuille porte
//  soixante et une règles qui autorisent la coupure n'importe où. Les trier de
//  tête serait deviner : certaines portent des mots (une pastille de statut,
//  un nom de chantier), d'autres portent des jetons insécables (un nom de
//  fichier, une route, un identifiant) pour lesquels couper partout est juste.
//  Et surtout, « anywhere » ne change RIEN au rendu tant que la boîte n'est pas
//  dimensionnée par son contenu : la même règle est inerte ici et fautive là.
//  Seule la mesure à l'écran tranche — c'est la règle de cette maison, payée
//  deux fois (n°301, n°438).
//
//  COMMENT ON MESURE UNE COUPURE. On ne lit pas le style : on lit la POSITION.
//  Pour chaque feuille de texte, on demande au navigateur le rectangle de
//  chaque caractère. Quand deux caractères voisins ne sont plus sur la même
//  ligne, il y a retour à la ligne. Si AUCUN des deux n'est un espace ni un
//  trait d'union, le retour est tombé au milieu d'un mot : c'est le défaut.
//
//  CE QUE L'INSTRUMENT NE COMPTE PAS, ET POURQUOI.
//   · les jetons sans espace plus longs que leur boîte (un nom de fichier, une
//     adresse) : là, couper est la seule issue, et l'interdire ferait déborder ;
//   · le texte en police à chasse fixe (journaux, empreintes) : il porte des
//     identifiants, pas des phrases.
// ============================================================

/** Les caractères aux abords desquels une coupure est LÉGITIME. */
const SEPARATEURS = " \t\n   ​-‐‑–—/\|·•,;:()[]{}";

export function MESURE_WORTBRUCH() {
  const sep = new Set(" \t\n   ​-‐‑–—/\|·•,;:()[]{}".split(""));
  const out = [];
  const rng = document.createRange();
  let examines = 0;

  for (const e of document.querySelectorAll("span,b,strong,em,small,div,td,th,li,a,p,label,summary,h1,h2,h3,h4")) {
    if (examines > 4000 || out.length >= 40) break;
    if (e.children.length) continue;                 // seulement la feuille qui PORTE le texte
    const n = e.firstChild;
    if (!n || n.nodeType !== 3) continue;
    const txt = n.nodeValue || "";
    if (!txt.trim() || txt.length > 120) continue;
    const r = e.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const st = window.getComputedStyle(e);
    if (/mono/i.test(st.fontFamily || "")) continue;  // identifiants, pas des phrases
    examines++;

    rng.selectNodeContents(e);
    if (rng.getClientRects().length < 2) continue;    // une seule ligne : rien a dire

    const coupures = [];
    let precedent = null;
    for (let i = 0; i < txt.length; i++) {
      rng.setStart(n, i);
      rng.setEnd(n, i + 1);
      const rc = rng.getBoundingClientRect();
      if (rc.width === 0 && rc.height === 0) continue;
      const haut = Math.round(rc.top);
      if (precedent !== null && haut > precedent + 2) {
        const avant = txt[i - 1], apres = txt[i];
        if (avant && apres && !sep.has(avant) && !sep.has(apres)) {
          // Le MOT entier, pour que le verdict le nomme.
          let d = i, f = i;
          while (d > 0 && !sep.has(txt[d - 1])) d--;
          while (f < txt.length && !sep.has(txt[f])) f++;
          const mot = txt.slice(d, f);
          // Un jeton plus long que sa boite n'a pas d'autre issue que de se
          // couper : ce n'est pas le defaut qu'on cherche.
          if (mot.length > 1) coupures.push({ mot, ou: mot.length - (f - i) });
        }
      }
      precedent = haut;
    }
    if (!coupures.length) continue;

    out.push({
      mots: coupures.map((c) => c.mot.slice(0, c.ou) + "|" + c.mot.slice(c.ou)).slice(0, 3),
      classe: String(e.className || e.tagName).slice(0, 60),
      parent: String((e.parentElement && e.parentElement.className) || "").slice(0, 60),
      largeur: Math.round(r.width),
      wrap: st.overflowWrap || st.wordWrap,
      wordbreak: st.wordBreak,
      texte: txt.replace(/\s+/g, " ").trim().slice(0, 60),
    });
  }
  return out;
}

export { SEPARATEURS };
