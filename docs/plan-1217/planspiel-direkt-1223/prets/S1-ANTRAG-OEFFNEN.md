# S1 : « Antrag öffnen » s'ouvre sur la demande

Branche `c4/h98-antrag-oeffnen-1223` @ b951ba61511, avec `c4/h98-konto-1223` @ 509f9aad35b. Aucune clé, aucune migration, App.jsx pas touché.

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
| Tankanfrage (« Anfrage öffnen ») | corrigé : la première demande qui attend, 6 sur 6 |
| « Nachweis öffnen » après « Status der Aufgabe setzen » | correction d'A2 (c3dbb375b9c) réunie, rejouée en Teamleiter et Administrator, 360 et 1440 |
| « Belege öffnen » | pas corrigé : ouvre l'onglet Anfragen, pas Belege |

## Tests
zwillingNeu, Kraftstoff et les tests d'ancres : 3567 verts en UTC et à Berlin. Pas joués : la série entière, 768, sombre. Les 24 ouvertures et « Nachweis öffnen » datent de 828b0eb8b9f, pas rejoués après la Tankanfrage.

Réglé aussi : une carte dont la règle a une ancre (`ENTSCHEIDUNG_ANKER`) restait à la hauteur de la page quittée. Elle s'ouvre en haut, puis sur sa ligne, puis sur l'ancre si rien d'autre n'est trouvé.
