# S1 : « Antrag öffnen » s'ouvre sur la demande

Branche `c4/h98-antrag-oeffnen-1223` @ 5eb013596a0, base `reprise/c2-h98-1223` @ ddf6e4d22f1. Aucune clé, aucune migration, App.jsx pas touché.

## Cause
Après « Öffnen », l'écran cherche des mots de la carte (lieu, personne, véhicule). Un Schichttausch n'en porte aucun : l'écran restait en haut. La carte connaissait pourtant le numéro de l'Antrag.

Deuxième défaut trouvé : « Eine Abwesenheit ist nicht geklärt » et « Abwesenheit entscheiden » ouvraient « Abwesenheiten », qui ne montre que ce qui est accordé. La demande n'y est pas.

## Ce qui change
- La carte transmet la clé de l'objet (`such`). L'écran se pose sur cette ligne, la marque et ouvre la liste repliée qui la cache. Les mots ne servent qu'ensuite.
- Une absence sans réponse ouvre « Anträge ». Le fait partagé ne dit que le nombre, sans nom : l'écran montre alors sa première demande sans réponse qui touche une Schicht. Qui n'a pas « Anträge » (Unterkunft) garde « Abwesenheiten ».
- Une demande plus haute que son cadre se pose par le haut : le nom reste visible.
- « Nach Thema » et « Was als Nächstes kommt » font pareil. Ce dernier ne montrait jamais la ligne.

## Mesuré dans l'app montée (monde inventé)
Einsatzleitung, Verwaltung, Geschäftsführung, à 360 et 1440 : 24 ouvertures sur 24 sur la bonne demande, marquée. Avant : 0. Sonde : `scripts/antrag-oeffnen-1223/probe.mjs`. Images : `S1-antrag-oeffnen-360.jpg` et `-1440.jpg`.

| Bouton | Résultat |
|---|---|
| Schichttausch | corrigé |
| Krankmeldung, Urlaub | corrigé |
| Vorschuss, Ausgleich | aucune carte n'existe dans « Mein digitaler Zwilling » : rien à ouvrir |
| Tankanfrage (« Anfrage öffnen ») | pas corrigé, ouvre l'écran en haut : le fait ne dit que le nombre |

## Tests
zwillingNeu et les 26 fichiers qui touchent ces lignes : 592 verts en UTC et à Berlin. Rouge : un test de `mz-1218` (MeinZwilling.jsx épinglé), rouge aussi sur la base. `r33-checkin-nur-am-schichttag` aussi. Pas rejoué : la série entière.

À savoir : une carte dont la règle a une ancre (`ENTSCHEIDUNG_ANKER` : Zusagen, LN, Kraftstoff, Beleg) dit « l'app se pose elle-même », mais l'ouverture par l'adresse n'envoie pas l'ancre. Ces écrans s'ouvrent donc en haut. C'est peut-être la cause du défaut d'A2. Pas touché.
