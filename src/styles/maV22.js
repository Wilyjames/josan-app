// ============================================================
//  ma-v19-angleich 2e · MA v22 (07.11.2026) — RESPONSIVE, TOUTES TAILLES.
//
//  La règle de B.design (maquettes v22 MA / v39 Team) : une seule définition de
//  la « vue mobile », la même dans le CSS et dans tout matchMedia JS :
//      (max-width:720px), (max-height:520px) and (max-width:1000px)
//  c'est-à-dire aussi le téléphone COUCHÉ (568×320, 844×390).
//
//  Ce que le CSS ajoute, bornes comprises (`.maapp` seulement, jamais global) :
//   · écran BAS (≤520 px de haut, ≤1000 px de large) : la barre du bas passe de
//     `position:fixed` à `position:sticky; bottom:0` — elle reste en bas de la
//     fenêtre, mais ne recouvre plus le contenu d'un écran de 320 px de haut ;
//     `order:99` la garde en dernier dans la colonne `.maapp`.
//  Ce qui n'y est PAS, avec la raison :
//   · « min-height fixe qui fait déborder la barre » : mesuré sur l'app réelle
//     à 320×568, la barre finit à 568 px = la hauteur de la fenêtre ;
//   · le bouton « Ich bin vor Ort » : le check-in est hors de ce lot (c).
//  Les écrans Team (dispoteam) relèvent de B.dispo.
// ============================================================

/** La « vue mobile », au mot près de B.design. À réutiliser par tout matchMedia. */
export const MA_MOBIL_QUERY = "(max-width:720px), (max-height:520px) and (max-width:1000px)";

/** L'écran bas : le téléphone couché et les fenêtres plates. */
export const MA_FLACH_QUERY = "(max-height:520px) and (max-width:1000px)";

export const MA_V22_CSS = `
@media ${MA_FLACH_QUERY}{
.maapp{display:flex;flex-direction:column}
.maapp .tabbar{position:sticky;bottom:0;order:99;left:auto;transform:none;margin:0 auto}
}
`;
