// =============================================================================
//  H-CSS-POSTFACH · 12.11.2026 — DENSITÉ TÉLÉPHONE DU BAUSTELLEN-POSTFACH.
//
//  Le propriétaire, sur un téléphone Android d'environ 412 px et avec l'échelle
//  de texte du système (l'app est alors au cran 125–130 %), voit un écran
//  « trop grossier » : chiffres de 26 à 33 px, « KW 46 » en 24 px, champ de
//  recherche de 49 px, barre du bas sur deux lignes, ligne de contact qui sort
//  de sa pilule. La cause n'est pas un lot récent (les trois CSS du train 33a
//  ne touchent que komm, planung et maapp) : c'est une densité pensée pour le
//  bureau, que le cran de texte emporte.
//
//  Ce fichier pose une densité téléphone pour CET écran et son cadre, entre 360
//  et 480 px. Trois choix, tous volontaires :
//   · la feuille est une CHAÎNE posée une fois dans <head> (patron stilEinsetzen,
//     comme modulSucheStil.js) : aucun chunk CSS de plus dans dist/assets ;
//   · tout est scopé par `html[data-schirm-postfach]`, un marqueur que l'écran
//     pose en se montant et retire en se démontant. Le cadre (bandeau Ressort,
//     barre du bas) est donc repris SUR CET ÉCRAN SEULEMENT : Wochenplan et Mehr
//     gardent exactement leur densité d'aujourd'hui ;
//   · la zone de tap des boutons ramenés à 40 px est tenue par un ::after de
//     44 px, JAMAIS par la taille de la police — c'est précisément la confusion
//     qui avait grossi l'écran.
//
//  Pas de `:has` (interdit sur ce lot), pas de `!important`, pas de sniff.
// =============================================================================

export const POSTFACH_TELEFON_CSS = `
@media (max-width:480px){
  /* ---- L'ECHELLE, RECALIBREE POUR CE SEUL ECRAN -------------------------------
     La maison n'autorise une taille brute en px que dans src/styles/refonte/
     (banc design.schrift-einheitlich) : partout ailleurs on passe par l'echelle
     --fs-*. Elle ne disparait donc pas ici — elle est RECALIBREE, exactement
     comme src/lib/ui-schrift.js recalibre la sienne au cran telephone. On la
     pose sur l'ecran ET sur son cadre, pas sur la racine : le tiroir du menu
     lateral n'est pas de ce lot et garde sa densite.
     Au cran 130 %, schriftAnwenden pose --fs-3xl a 28,6 px EN LIGNE sur la
     racine ; une redefinition sur un ancetre plus proche gagne pour tout son
     sous-arbre, style en ligne de la racine compris. C'est la seule prise. */
  html[data-schirm-postfach] [data-anker="postfach"],
  html[data-schirm-postfach] nav.mobbar,
  html[data-schirm-postfach] .zentrale,
  html[data-schirm-postfach] .mainbar,
  html[data-schirm-postfach] .nav-faden{
    --fs-3xs:10px;--fs-xxs:11px;--fs-xs:12px;--fs-sm:13px;--fs-md:15px;--fs-lg:16px;
    --fs-xl:18px;--fs-2xl:19px;--fs-3xl:20px;--fs-4xl:20px;--fs-5xl:20px}

  /* ---- titres et chiffres : le corps reste lisible, rien ne dépasse 20 px ---- */
  /* dispo.js pose '.ln-mgmt.rf-dispo-postfach .kpi .kv{font-size:26px}' (0-4-0) sous 620 px :
     il faut donc porter la racine de l'ecran dans le selecteur, sinon la regle ne passe pas. */
  html[data-schirm-postfach] .ln-mgmt.rf-dispo-postfach .kpi .kv,
  html[data-schirm-postfach] [data-anker="postfach"] .kv,
  html[data-schirm-postfach] .kv{font-size:var(--fs-3xl);line-height:1.12;letter-spacing:-.2px}
  html[data-schirm-postfach] .wm-kw{font-size:var(--fs-3xl)}
  /* BaustellenPostfach.jsx pose 'style={{fontSize:"var(--fs-xl)"}}' EN LIGNE sur ce titre, et
     un style en ligne bat toute regle de la feuille. On ne se bat donc pas contre lui : on
     redefinit --fs-xl SUR LE NOEUD, et la valeur en ligne atterrit elle-meme a 18 px. */
  html[data-schirm-postfach] [data-anker="postfach"] .ln-card-t,
  html[data-schirm-postfach] .ln-card-t{--fs-xl:18px;font-size:var(--fs-xl);line-height:1.25}
  html[data-schirm-postfach] [data-anker="postfach"]{font-size:var(--fs-md)}
  html[data-schirm-postfach] [data-anker="postfach"] .fns{font-size:var(--fs-sm)}

  /* ---- champs : 44 px de haut, pas plus ; 16 px de police (pas de zoom iOS) ---- */
  html[data-schirm-postfach] [data-anker="postfach"] input.inp,
  html[data-schirm-postfach] [data-anker="postfach"] .datum-feld,
  html[data-schirm-postfach] [data-anker="postfach"] select.inp,
  html[data-schirm-postfach] [data-anker="postfach"] input[type=date],
  html[data-schirm-postfach] [data-anker="postfach"] input[type=text]{
    height:44px;min-height:44px;font-size:var(--fs-lg);padding-top:0;padding-bottom:0;line-height:44px}
  /* HOTFIX 07.12.2026 (HF-PW) — le sélecteur JosanWahl (.jw.inp) SORT de la règle ci-dessus. Sous 620 px,
     refonte/basis.js fait passer sa valeur (.jw-wert) à la ligne pour qu'on la lise en entier ; la hauteur
     FIXE de 44 px et l'interligne de 44 px la faisaient déborder du cadre, centrée : 1re ligne sur l'étiquette
     « 🗂 Baustelle », la fin sous le cadre (mesuré : lignes à 100 et 144 px pour un cadre 110–154). Le cadre
     garde 44 px de MINIMUM et 16 px de police, mais grandit avec sa valeur, interligne normal. */
  html[data-schirm-postfach] [data-anker="postfach"] .jw.inp{min-height:44px;font-size:var(--fs-lg);line-height:normal}
  html[data-schirm-postfach] [data-anker="postfach"] .jw.inp>.jw-knopf{padding-top:6px;padding-bottom:6px;line-height:1.3}

  /* ---- boutons : 40 à 44 px, la zone de tap vient du ::after, jamais de la police ---- */
  html[data-schirm-postfach] [data-anker="postfach"] .btn-ghost,
  html[data-schirm-postfach] [data-anker="postfach"] .btn-prim,
  html[data-schirm-postfach] [data-anker="postfach"] .btn-dark,
  html[data-schirm-postfach] [data-anker="postfach"] .linkbtn,
  html[data-schirm-postfach] [data-anker="postfach"] .wm-navi-knopf{
    position:relative;min-height:40px;font-size:var(--fs-md);padding:8px 12px;line-height:1.2}
  html[data-schirm-postfach] [data-anker="postfach"] .btn-ghost::after,
  html[data-schirm-postfach] [data-anker="postfach"] .btn-prim::after,
  html[data-schirm-postfach] [data-anker="postfach"] .btn-dark::after,
  html[data-schirm-postfach] [data-anker="postfach"] .linkbtn::after,
  html[data-schirm-postfach] [data-anker="postfach"] .wm-navi-knopf::after{
    content:"";position:absolute;left:0;right:0;top:50%;height:44px;transform:translateY(-50%);pointer-events:none}

  /* ---- Akte / Checkliste / Kontrolle : une rangée qui passe à la ligne proprement ---- */
  html[data-schirm-postfach] .kf-lt-akt{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch}
  html[data-schirm-postfach] .kf-lt-akt>*{flex:1 1 auto;justify-content:center;max-width:100%}

  /* ---- ligne de contact : elle ne sort jamais de sa pilule ---- */
  html[data-schirm-postfach] .team-pill{max-width:100%;min-width:0;overflow:hidden;flex-wrap:nowrap}
  html[data-schirm-postfach] .team-pill .bp-name{min-width:0;flex:1 1 auto;overflow-wrap:break-word;white-space:normal;padding-inline-start:6px}
  html[data-schirm-postfach] .team-pill .bp-name em{white-space:nowrap}
  html[data-schirm-postfach] .team-pill .kontakt-akt{flex:0 0 auto;display:inline-flex;gap:4px}
  html[data-schirm-postfach] .team-pill .kontakt-akt .contact-actions{display:inline-flex;flex-wrap:nowrap;gap:4px;width:auto}   /* 📞, 💬 et ✉ : trois liens dans UNE enveloppe ; 40 px de large les coupaient (26.12.2026) */
  html[data-schirm-postfach] .team-pill .kontakt-akt .ca-btn.ca-btn{position:relative;width:44px;height:44px;min-width:44px;padding:0;display:inline-flex;align-items:center;justify-content:center;font-size:var(--fs-xl);line-height:1;border-radius:999px}

  /* ---- bandeau Ressort : pilule compacte. Le bord dégradé vient de la barre elle-même (data-ueberlauf), dans sa couleur ;
     le masque d'ici le rendait blanc et mangeait la barre (26.12.2026, MA-TELEFON) ---- */
  html[data-schirm-postfach] .zentrale .zentrale-glied{font-size:var(--fs-sm);padding:6px 12px;min-height:40px;position:relative}
  html[data-schirm-postfach] .zentrale .zentrale-glied::after{content:"";position:absolute;left:0;right:0;top:50%;height:44px;transform:translateY(-50%);pointer-events:none}

  /* ---- barre du bas : une seule ligne, pastille compacte ---- */
  html[data-schirm-postfach] nav.mobbar>button{height:54px;min-height:54px;padding:4px 2px;font-size:max(12px,var(--fs-xxs))}
  /* styles.js tient le libelle sur DEUX lignes ('-webkit-line-clamp:2' et une hauteur
     plancher de 2 em) : c'est la clause 270 ③, qui prefere une fin coupee a un mot coupe.
     Sur CET ecran seulement, la barre revient a une ligne — il faut donc defaire les deux,
     la hauteur plancher comme le clamp, sans quoi la boite garde ses 28 px. */
  html[data-schirm-postfach] nav.mobbar>button>span{display:block;max-width:100%;font-size:max(12px,var(--fs-xxs));line-height:14px;
    white-space:nowrap;overflow:hidden;text-overflow:ellipsis;-webkit-line-clamp:1;min-height:0}
  html[data-schirm-postfach] nav.mobbar .mobbar-n{font-size:var(--fs-3xs);min-width:16px;height:16px;line-height:16px;padding:0 4px}

  /* ---- ECART AU CONCEPT, tranche par chef-css le 12.11 a 08:31Z ----------------
     Le concept disait « Postfach » sous 400 px. La bascule vaut ici jusqu'a 480 px,
     tout l'intervalle telephone. Raison : le telephone du proprietaire fait 412 px,
     et le but est UNE LIGNE SANS ELISION sur ce telephone-la ; le seuil « < 400 »
     etait un exemple, pas une borne. Sans cet elargissement, entre 400 et 480 px
     le libelle long s'elidait — ce que la clause 270 ③ refuse justement. */
  html[data-schirm-postfach] nav.mobbar>button[data-anker="mobbar-postfach"]>span{font-size:0;line-height:14px}
  html[data-schirm-postfach] nav.mobbar>button[data-anker="mobbar-postfach"]>span::after{content:"Postfach";font-size:max(12px,var(--fs-xxs));line-height:14px}
}
`;

export const STIL_ID = "postfach-telefon-stil";

/** Pose la feuille une fois dans <head>. Rend true si elle vient d'être posée. */
export function stilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById(STIL_ID)) return false;
  const st = doc.createElement("style");
  st.id = STIL_ID;
  st.textContent = POSTFACH_TELEFON_CSS;
  doc.head.appendChild(st);
  return true;
}

/** Le marqueur de l'écran : posé au montage, retiré au démontage, pour que le
 *  cadre ne soit repris QUE sur le Baustellen-Postfach. */
export function schirmMarkieren(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.documentElement) return () => {};
  doc.documentElement.setAttribute("data-schirm-postfach", "1");
  return () => { try { doc.documentElement.removeAttribute("data-schirm-postfach"); } catch { /* document parti */ } };
}
