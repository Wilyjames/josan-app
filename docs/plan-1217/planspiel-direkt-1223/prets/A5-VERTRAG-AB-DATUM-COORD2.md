# Pour COORD2 : `lohn:vertrag_ab_datum_1223`, juste ou faux ? (A5, 23.12.2026)

**Je n'ai pas les vraies données : aucun verdict de ma part.** La comparaison est à lancer chez vous. Elle lit deux fichiers et n'écrit rien dans l'app.

1. Prendre la branche `c4/lohn-rouges-1223` @ d3099a71c92 (outil : `scripts/lohn/vertrag-ab-datum-urteil.js`).
2. Deux fichiers, HORS du dépôt :
   - la sauvegarde de l'app (« Sicherung herunterladen »), avec les clés `plan:*`, `app:stammdaten`, `state:*` ;
   - la carte des clés : `select value from public.app_config where key = 'read_from'` (ou la valeur `read_from`), en JSON.
3. Lancer :
```
VAD_SICHERUNG=<sauvegarde.json> VAD_KARTE=<carte.json> VAD_MONAT=2026-12 VAD_AUS=<resultat.txt> \
  npx vitest run src/modules/lohn/__tests__/p7-vertrag-ab-datum-urteil-1223.test.js
```
4. Le résultat tient sur une ligne : `urteil` (JUST, FAUX, UNKLAR, KEIN FALL) et des nombres de personnes. Ni nom, ni montant.
   - `wechsel` devrait valoir 2, comme votre lecture C. `bewegt` : combien changent. `falsch` : combien de lignes sortent de la règle.
   - KEIN FALL ou `wechsel` différent de 2 : la sauvegarde ne contient pas ces deux cas, ce n'est pas un oui.
5. Effacer les deux fichiers après.

**Ce que JUST veut dire :** rien ne bouge pour les autres personnes ; le Feiertag suit le contrat du jour ; la limite Minijob ne vaut plus pour qui ne l'était pas le 1er ; heures, Grundlohn, Zuschläge et VMA ne bougent pas.
**Ce que JUST ne dit pas :** combien d'heures sont dues dans un mois à deux contrats (question ouverte au Chef, dans la fiche de la clé), ni l'effet sur le mois suivant. L'outil ne lit pas non plus la carte Anwesenheit de l'écran.
Essayé seulement sur un monde inventé (Vollzeit vers Minijob, l'inverse, sans changement, et une contre-épreuve FAUX).
