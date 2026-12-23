PRÊT · Prüfassistent : une seule source avec la clôture · A6-LEITUNG (compte 4) · branche `c4/smart-pruefassistent-1223` · base d596ed8f735, réunie avec la tête 6b01803a7a9 · **sha 81b290ef3f8**

App montée, monde inventé, `josan:zwilling_eins_1223` et `zwilling:nach_planspiel_1223` allumées au banc seulement. Aucune migration, aucune clé nouvelle.

## 1. « Alle Schichten sind bestätigt » : corrigé
Cause : il lisait les Schichten **payées**. Une Schicht non confirmée n'a pas d'heures payées, elle n'y est donc pas.
Maintenant les listes nommées vivent dans `src/modules/abschluss/offen.js`. La clôture, Josan et le Prüfassistent lisent les mêmes règles ; le nombre de l'écran est la longueur de la liste.

| Décembre, même écran | Écran (clôture) | Prüfassistent avant | après |
|---|---|---|---|
| Nicht bestätigt | 24 | « Alle Schichten sind bestätigt » | 24 (6 personnes), 1 abgelehnt dite à part |
| Ist-Zeiten nicht entschieden | 7 | « Es fehlen keine Ist-Zeiten » | 7 |
| Ist-Zeiten qui manquent (Josan) | 6 avant 14 h, 8 après | rien | 6, puis 8 (4 personnes) |
| Leistungsnachweise | 50 | absent | 50 |
| Ohne Feststellung der Durchführung | 4 | absent | 4 |
| Kein Stundensatz | 119 | 119 | 119 |
| Causes qui bloquent | 5 | « 1 Ursache » | 5 |

- **Non lu n'est plus « rien »** : confirmations, Ist-Zeiten et clôture disent chacune « hier nicht gelesen ». Une personne n'a « nichts offen » que si tout est lu.
- Ce qui est gemeldet mais pas tranché n'est pas redemandé à la personne : un bouton mène à la décision.

## 2. « Fülle die offenen Posten » (a23462a8efa) : bon
Josan → Ja → Planungsassistent : « 1 / 1 offene Posten haben einen Vorschlag », 360 et 1440 ; « von Testdorf BÜ » et « Fülle die KW 52 » aussi. Le plan n'est pas écrit. Écrite dans le Prüfassistent, la phrase renvoie au Wochenplan (avant : une réponse sur la clôture).

## 3. Gestes joués en entier, 360 et 1440
- **Demander les Ist-Zeiten** : rien avant le Ja ; 3 demandes écrites ; Dario Beispiel sans compte, dit ; un deuxième clic : « Heute schon gefragt », pas de doublon.
- **Rappeler la confirmation** : 3 demandes écrites, 3 personnes sans compte nommées. La Schicht refusée n'est pas redemandée.
- **« Schick das an Verwaltung »** : envoyé, sans montant.
- **Besatzung** : 3 messages dans la cloche des 3 personnes de la voiture ; le retour propose une deuxième Nachricht. Le banc ne pouvait pas réussir : `woche.mjs` écrit `bestaetigt`, l'app ne connaît que `Bestätigt`. Corrigé dans mon script d'essai seulement.

## 4. Chaque phrase contre l'écran
Quatre profils ont le Prüfassistent : Administrator, Geschäftsführung, Lohn, Teamleiter. Mêmes nombres pour les quatre. Le Teamleiter lit et n'a pas les demandes, comme prévu. QM n'a que le Büro ; les 10 autres profils essayés n'ont pas l'écran.
Autres phrases fausses, corrigées :
1. Tête du Prüfassistent : elle ne nommait que le Lohn, et disait « kann abgeschlossen werden » même avec des points ouverts à la clôture.
2. « Nichts wiederholt sich » alors que 10 personnes sont sans Stundensatz depuis 3 mois.
3. « Keine Schicht liegt unter dem Plan » : il dit maintenant que 7 Ist-Zeiten non tranchées ne sont pas comptées.
4. « Wie viel verdient … ? » : « Bei … ist nichts offen ». Maintenant : pas de montant ici, avec le chemin du Nachweis.
5. « 9.883,5 € » → « 9.883,50 € ».
6. « Ist der Monat fertig? », « Schließ den Monat ab » : compris. Il ne ferme toujours rien.
7. Ausfall bezahlt compté « nicht bestätigt » : la clôture ne le demande pas, lui non plus.
8. **Josan demandait ses heures à une personne malade** : 6 manquantes annoncées, 7 demandées. Maintenant 6 et 6 ; storniert, malade et absent sont écartés. Abwesenheiten non lues : la carte le dit.
9. **Wochenplan, bandeau Ist** : « Zu jeder beendeten Schicht sind die Ist-Zeiten da. 38 ohne lesbare Uhrzeit ». Il ne recevait pas la date. Maintenant 3 qui manquent, 31 pas encore finies.

10. **« bis gestern » ici, « beendet » là** : après 14 h, Josan disait 6 et en demandait 8. Une seule règle maintenant, « beendet » à l'heure de Berlin ; une nuit qui court encore ne doit rien. Réponse de Josan, Prüfassistent et demande : 8, 8, 8.

Les points 1, 2 et 7 sont corrigés sans clé (erreurs certaines) ; les réponses de Josan (8, 10) aussi ; le reste est derrière la clé. **Aucun montant de paie ne change** : clé éteinte, la seule différence de l'écran rendu du banc gros-1 est « 5 Leistungsnachweise fehlen » dans la phrase de tête.

## Vu, pas à moi
- Lohn-Monat, bande « Zwilling · Lohn » : « 0 Punkte warten, ruhig » sous une clôture à 204 points ouverts (zwillingRegler/etape5).
- `scripts/planspiel-abnahme-1222/woche.mjs` : statuts de Fahrgemeinschaft inconnus de l'app.

## Tests
- Avant la réunion : 2 977 fichiers, 29 626 verts, 16 rouges dans 14 fichiers. Rejoués seuls sur la base et sur ma branche : 14 et 14, les mêmes ; les autres étaient dus à la charge.
- Après la réunion : 544 fichiers, 7 107 verts, 4 rouges et un fichier qui ne se charge pas (`m8-1124/lohn-konto-profile`) : quatre étaient déjà sur la base, le cinquième (`entete-alle-1058-c`) est rouge sur la tête 6b01803a7a9 sans moi.
- Dernier commit : 2 879 verts, 1 rouge, ce même `entete-alle-1058-c`.
- Nouveaux : `planenSmart/pruefung/__tests__/a6-eine-quelle-1223.test.js` (8), un essai Chromium, un essai du Wochenplan. Clair et sombre 360 regardés, aucun débordement à 360 ni 1440.
**Pas joué** : la suite entière, Safari, un vrai téléphone, une vraie connexion, un vrai envoi.

## Pour qui fusionne
App.jsx : une ligne (11829, `IstLuecken` reçoit `montag` et `befund`), nommée dans `planenSmart/__tests__/_komplemente.js`. Empreinte de `fix-gros1-1208/lohn-schirm.test.jsx` reposée, raison écrite à côté.
Images : `inventaire/a6/pruef-*.jpg`
