# Dispo Saldo + Wochenplan · 37a338d7b3 — avis UI Dispo (C.rel-dt) : FAVORABLE

Le relecteur principal est C.rel-css ; voici ma part (la34).

- (a) Saldo `var(--st-ok)` / `var(--st-gefahr)` :
  - mesuré dans l'app (Administrator → Disposition → Wochenplan) : 6.39 en clair sur blanc, 8.97 en sombre sur #1B222D, à toutes les largeurs où le bandeau Kosten s'affiche (≥ 568 de large) ;
  - prod : #A5DBAA à 1.58 ;
  - signe négatif non rencontré dans la démo ; d'après les jetons, `--st-gefahr` donne 7.81 en clair et 7.10 en sombre.
- (b) Wochenplan, Kasten ouvert par vrai tap sur une ligne `.wm-zl`, 14 tailles × clair/sombre :
  - `.wm-scroll` sans style en ligne, max-height none, hauteur = contenu (4510 à 5965 px), la page défile ;
  - 0 défilement horizontal ;
  - poignée `.wm-resize` retirée, avec `mosaicH`, `startResize` et `resizeTaste` : aucun contrôle mort au clavier.
  - 0 rouge sur 28.
- App.jsx 22520 lignes ; plus aucune occurrence de `maxHeight:maxH`, `#A5DBAA`, `wm-resize` ni `mosaicH`.
- ESLint . = 200 = base.
- Observation, hors lot : en portrait téléphone (320–414), le bandeau Kosten / Saldo n'est pas affiché ; non mesuré sur la prod.
