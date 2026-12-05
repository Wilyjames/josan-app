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
//  M9 (05.12, audit Netz/Tagesbericht, tâche M3 07:55Z) — LE PRIMAIRE DU TAGESBERICHT (.tb-knopf-prim), même loi :
//   ③ SOMBRE : sous .tb-modul[data-design] (Abläufe, Lernen, Stamm, Vertretung, Aufträge, Zielgespräch, Stand), la règle
//      de tagesbericht.js écrit le texte en --tbd-ink (= --tinte, CLAIR en sombre) sur l'or --tbd-or (= --akzent, beige pâle) :
//      « Ja, machen », « Durchspielen », « Simulieren » à 1,53:1. Fond --nacht-gold, texte --akzent-tinte (7,4:1), partout en sombre.
//   ④ DÉSACTIVÉ : opacité .6 sur l'or (« Ja, machen » sans modèle : 3,1:1 en clair, 1,3:1 en sombre) → la forme ① (≥ 4,5:1).
//   (les graisses, la valeur des listes et les repères du Cockpit : tagesberichtNetz.js)
//  Banc : src/__tests__/m9-audit-netz-1205/ (l'app réelle, carte de prod exacte, 390/1280, clair/sombre).
// ============================================================
export const REFONTE_PRIMAER_KNOPF_CSS = `
[data-theme=dark] .shell .btn-prim:not(:disabled){background:var(--nacht-gold);background-image:none;border-color:var(--nacht-gold);color:var(--akzent-tinte)}
[data-theme=dark] .shell .btn-prim:hover:not(:disabled){background:color-mix(in srgb,var(--nacht-gold) 88%,var(--akzent-tinte))}
[data-theme=dark] .shell .tb-knopf-prim.tb-knopf-prim:not(:disabled){background:var(--nacht-gold);border-color:var(--nacht-gold);color:var(--akzent-tinte)}
[data-theme=dark] .shell .tb-knopf-prim.tb-knopf-prim:hover:not(:disabled){background:color-mix(in srgb,var(--nacht-gold) 88%,var(--akzent-tinte));border-color:color-mix(in srgb,var(--nacht-gold) 88%,var(--akzent-tinte))}
.shell .tb-knopf-prim.tb-knopf-prim.tb-knopf-prim:disabled{opacity:1;background:var(--flaeche-tief);border:1px solid var(--linie);color:var(--tx-muted);box-shadow:none;cursor:not-allowed}
.shell .btn-prim.btn-prim:disabled{opacity:1;background:var(--flaeche-tief);background-image:none;border:1px solid var(--linie);color:var(--tx-muted);box-shadow:none;text-shadow:none;transform:none;cursor:not-allowed}
`;
