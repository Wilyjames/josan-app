// ============================================================
//  M9 (05.12.2026) · LE BOUTON PRIMAIRE DE LA MAISON (défaut #17 relevé par M12, tâche M3 05:36Z). Jetons seulement.
//   ① DÉSACTIVÉ : il n'est plus le primaire à 48 % d'opacité (.shell :is(.btn-prim,…):disabled{opacity:.48}), dont le
//      texte tombait à 2,0:1 en clair et 3,0:1 en sombre (« Unterschrift Bauüberwacher vorhanden ✓ » sans LN choisi).
//      Il prend la forme déjà en usage dans la maison pour un primaire indisponible (.sd-raster .sd-neu, .maapp) :
//      fond --flaeche-tief, filet --linie, texte --tx-muted — visiblement éteint (gris, pas d'or), mais lisible
//      (≥ 4,5:1 en clair et en sombre). Curseur « interdit ».
//   ② SOMBRE : le primaire ne prend plus --akzent du thème sombre (#D4BC85, beige pâle qui a l'air désactivé :
//      « Zur Unterschrift freigeben ») mais l'or de la maison --nacht-gold (jeton de :root, palette sombre), texte --akzent-tinte (7,3:1), comme les
//      modules qui l'avaient déjà ramené (Projekte, LN-Versand). Le jeton --akzent du thème ne change pas.
//  Banc : src/__tests__/m9-primaire-1205/ (DokumentAnsicht, LN-Versand, Projekte ; 390/1280 ; clair/sombre ; clés de prod).
// ============================================================
export const REFONTE_PRIMAER_KNOPF_CSS = `
[data-theme=dark] .shell .btn-prim:not(:disabled){background:var(--nacht-gold);background-image:none;border-color:var(--nacht-gold);color:var(--akzent-tinte)}
[data-theme=dark] .shell .btn-prim:hover:not(:disabled){background:color-mix(in srgb,var(--nacht-gold) 88%,var(--akzent-tinte))}
.shell .btn-prim.btn-prim:disabled{opacity:1;background:var(--flaeche-tief);background-image:none;border:1px solid var(--linie);color:var(--tx-muted);box-shadow:none;text-shadow:none;transform:none;cursor:not-allowed}
`;
