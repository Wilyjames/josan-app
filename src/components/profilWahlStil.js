// ============================================================
//  06.11.2026 · Fenêtre DESIGN — « PROFIL WÄHLEN » (tracés et feuille ;
//  les composants vivent dans ProfilWahlZier.jsx), concept validé par
//  Proprietaire (docs/DESIGN/logo-accueil/, maquettes 4).
//   · des icônes AU TRAIT dorées à la place des émojis (DROLE_IC reste le
//     repli d'un rôle sans tracé, rien ne disparaît) ;
//   · le DERNIER mot du titre en or (« Profil » blanc, « wählen » or), quelle
//     que soit la langue : la phrase reste UNE clé tt(), aucun mot nouveau ;
//   · la feuille propre à l'écran (PW_STIL) : logo à gauche du titre sur
//     ordinateur, descriptions sur deux lignes, « Abmelden » cerclé d'or en
//     haut à droite (ordinateur) et toujours visible en bas (téléphone).
// ============================================================

export const PW_STRICH = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" };
export const PW_ZUEGE = {
  master: [["path", { d: "M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" }]],
  chefin: [["rect", { x: 3, y: 7, width: 18, height: 13, rx: 2 }], ["path", { d: "M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 13h18" }]],
  teamleiter: [["circle", { cx: 12, cy: 12, r: 9 }], ["circle", { cx: 12, cy: 12, r: 5 }], ["circle", { cx: 12, cy: 12, r: 1.5 }]],
  einsatzleiter: [["circle", { cx: 12, cy: 12, r: 9 }], ["path", { d: "M15.5 8.5L13 13l-4.5 2.5L11 11z" }]],
  unterkunft: [["path", { d: "M3 11l9-7 9 7" }], ["path", { d: "M5 10v10h14V10M10 20v-6h4v6" }]],
  fahrgemeinschaft: [["path", { d: "M3 15l2-5.5A2 2 0 017 8h10a2 2 0 012 1.5L21 15v3H3z" }], ["circle", { cx: 7.5, cy: 18, r: 1.8 }], ["circle", { cx: 16.5, cy: 18, r: 1.8 }]],
  lohn: [["rect", { x: 2, y: 6, width: 20, height: 12, rx: 2 }], ["circle", { cx: 12, cy: 12, r: 3 }]],
  verwaltung: [["rect", { x: 3, y: 5, width: 18, height: 14, rx: 2 }], ["circle", { cx: 9, cy: 11, r: 2 }], ["path", { d: "M6 16c.6-1.5 1.7-2 3-2s2.4.5 3 2M15 10h3M15 13h3" }]],
  lnb: [["rect", { x: 4, y: 3, width: 16, height: 18, rx: 2 }], ["path", { d: "M8 12l3 3 5-6" }]],
  statistiker: [["path", { d: "M4 20V10M10 20V4M16 20v-7M22 20H2" }]],
  projektmanager: [["path", { d: "M4 20V4l16 16z" }], ["path", { d: "M8 16h4v-4" }]],
  kraftstoff: [["path", { d: "M4 20V5a2 2 0 012-2h6a2 2 0 012 2v15M3 20h12M14 9h2l3 3v6a1.5 1.5 0 01-3 0v-3h-2M7 7h4" }]],
  fuhrpark: [["path", { d: "M2 16V8a2 2 0 012-2h10l4 4h2a2 2 0 012 2v4z" }], ["circle", { cx: 7, cy: 17, r: 1.8 }], ["circle", { cx: 17, cy: 17, r: 1.8 }]],
  material: [["path", { d: "M3 7l9-4 9 4v10l-9 4-9-4z" }], ["path", { d: "M3 7l9 4 9-4M12 11v10" }]],
  qm: [["circle", { cx: 11, cy: 11, r: 7 }], ["path", { d: "M20 20l-4-4M8 11l2 2 4-4" }]],
  akte: [["circle", { cx: 12, cy: 8, r: 3.5 }], ["path", { d: "M5 20c.9-3.6 3.6-5.5 7-5.5s6.1 1.9 7 5.5" }]],
};

export const PW_ROLLEN_MIT_ZUG = Object.keys(PW_ZUEGE);

export const PW_STIL = `
.pw-h1-gold{color:#E8BE5C}
.pw-kopf .pw-logo{margin:0 auto 10px;filter:drop-shadow(0 8px 18px rgba(0,0,0,.5))}
.pw-ic{color:#E3C47F;background:radial-gradient(circle at 30% 25%,rgba(217,179,106,.24),rgba(217,179,106,.05));border-color:rgba(217,179,106,.38)}
.pw-tile:hover .pw-ic{background:linear-gradient(135deg,#F0D48E,#C29A4B);color:#131A26;border-color:transparent}
.pw-zug{display:block}
.pw-tile{padding-right:30px}
.pw-desc{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;color:#B6C1CE}
.pw-out{color:#F3E3B8;border-color:rgba(217,179,106,.40);background:rgba(7,14,23,.30)}
@media(min-width:900px){
  .pw-kopf{display:grid;grid-template-columns:auto 1fr;column-gap:26px;align-items:center;text-align:left;padding-right:170px}
  .pw-kopf .pw-logo{grid-row:1/4;margin:0}
  .pw-kopf .pw-h1,.pw-kopf .pw-sub{text-align:left}
  .pw-kopf .pw-sub{margin-bottom:6px}
  .pw-out{position:absolute;top:34px;right:30px;margin:0;min-height:44px}
}
@media(max-width:899px){.pw-out{min-height:48px}}
/* 26.12.2026 · CSS-BUERO : was ein Profil darf, steht ganz da (vorher « … » nach zwei Zeilen) ; die Unterzeile berührt am Telefon den Rand nicht mehr */
.pw-root .pw-tile .pw-desc{display:block;-webkit-line-clamp:none;overflow:visible;text-overflow:clip;hyphens:auto}
@media(max-width:899px){.pw-root .pw-kopf .pw-sub{letter-spacing:.06em}}
`;
