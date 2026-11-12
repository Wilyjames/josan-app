# RAPPORT — A.hotfix-dispo

## Hotfix 1 (a/hotfix-dispo-vollbild-1111) — en prod (express 31g/31h)
Bouton Team de la Kopfleiste → Team en Vollbild.

## Hotfix 2 (a/hotfix-dispo-standard-1111) — ordre de le propriétaire 14:55Z
« Team Dispo s'ouvre DE FAÇON STANDARD : le menu caché ; qui veut les menus du haut clique au préalable. »
- `KommVollbild.jsx` : `lesen = () => true` — chaque montage de Team (= chaque ouverture) part en Vollbild ; plus de sessionStorage ;
  « Zurück » / Échap montrent les menus pour CETTE ouverture seulement. Si la personne est déjà sur Team, rien n'est réinitialisé.
- `DispoTeamKopf.jsx` + `vollbildWunsch.js` : le retour « vers l'écran d'avant » du hotfix 1 est retiré (Zurück = montrer les menus, comme
  pour toute entrée) ; reste : bouton Kopf sur Team menus visibles (bureau) → Vollbild sur place.
- Téléphone : déjà équivalent (plein écran forcé à chaque ouverture depuis le HOTFIX 10.11) ; inchangé.
- Bancs adaptés : `hotfix-dispo-kopf-vollbild-1111-browser` remplacé par `hotfix-dispo-standard-1111-browser` ;
  scène `src/__tests__/hotfix-team-css-1111/browser/vollbild.jsx` (`?voll=aus` = clic Zurück au montage au lieu du sessionStorage) ;
  `komm-12-hotfix-1011` ⑪ : l'assertion de texte suit la nouvelle `lesen` (englobe la règle téléphone).
- Non touchés : App.jsx, styles.js, migrations. Scripts de capture `scripts/maquette/team-*.mjs` écrivent encore la clé (sans effet maintenant).

## Bancs (codes nus)
- hotfix-dispo-standard-1111-browser (Playwright local 1440×900, 1180×820, 390×844 ; entrées : menu latéral, bouton du haut,
  dispoteam:oeffnen vide (Team & Nachrichten) et avec adresse (carte), Échap, adresse de Team par Retour du navigateur) :
  rouge sur 5f5420910f (2 échecs), vert après (3/3).
- vitest src/modules/dispoteam src/modules/maTeamB1 src/__tests__/hotfix-team-css-1111 : 0 après l'adaptation de ⑪.
- npm run build 0 ; kontrollen.mjs 0 ; liens.mjs --plan --controle 0 ; refus-motif-leer.mjs 0.

## POINT D'ARRÊT
RENDU hotfix 2 envoyé à A. J'attends le VERDICT.
