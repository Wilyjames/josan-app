# fix:abschluss_ln_dokumente_1213 — la porte de clôture voit les LN-documents (Z1, lot N3, 13.12.2026)

**Constat (audit app-BUSINESS-1213, HAUT 8)** : le point de clôture « Leistungsnachweise vollständig » ne voyait pas les LN-documents (LN Büro nés du plan « abgeleitet / unterschrieben », LNW acceptés au Postfach) : l'écran LN disait « LN liegt vor », la clôture « LN fehlt ».

- **AN** : PORTE SEULEMENT — aucun calcul de paie, aucun chiffre du Schnappschuss ne bouge. Une Schicht n'est plus comptée « LN fehlt » quand :
  - un LNW rangé sous son Kasten a pour dernière décision « angenommen » (`kastenHatAngenommenesDokument`, la règle de R9) ;
  - ou un LN dérivé du plan (avec `sids`), ni archivé ni refusé, est rangé sous son Kasten (ou couvre le sid dérivé de la cellule) ;
  - et, quand l'hôte passe les semaines (`ln:vorbereitet_nur_auf_wunsch`), la box lit les documents exactement comme l'écran LN (`lnBaustellenboxen(…, dokumente)`, comme `ln/hooks.js:203`).
  - Les documents : passés par l'hôte (`dokumente`), sinon lus dans le cache de la Dokumentenablage (`src/modules/abschluss/lnDokumente1213.js`, même clé que l'écran LN ; cache vide → lecture lancée, la porte compte comme hier jusqu'au calcul suivant). Le Lohn-Monat (`src/modules/lohn/**`, intouchable) n'est pas modifié.
- **AUS** : la porte d'hier.
- **Retour** : `read_from["fix:abschluss_ln_dokumente_1213"]` ≠ « an ».

Banc : `src/__tests__/n3-circuits-1213/h-monatsabschluss-tor.test.js`.
