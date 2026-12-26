# Les Abläufe « es fehlt noch etwas » : 12 → 0 (FONCTIONS-1, 26.12.2026)

Relu dans l'historique de `docs/ablaeufe-1217/ALLEIN-1225.md` et dans le code de `c4/zug67-halb-1148`. Cette page est tirée du code : l'essai `src/lib/vernetzung/__tests__/allein-1225.test.js` devient rouge si elle ne correspond plus, ou si un Ablauf avec un Anlass reste sans raison. Compte : 12 (`824cb560213`) → 9 (`feb2f95dc9e`) → 1 (`0abee84ec80`) → 0 (`f9366db092c`). Les trois derniers shas sont dans le 67.

| Ablauf | Sha | Ce qui se passe maintenant |
|---|---|---|
| D5.fahrgemeinschaft.neuZusammensetzen | ba6f10b8fac, contenu dans feb2f95dc9e | a sa porte ; seul si son niveau le dit |
| D5.q2.aushangRisiko | ba6f10b8fac, contenu dans feb2f95dc9e | pas de porte à lui : le rappel part par « Aushang noch nicht von allen bestätigt », après un Ja |
| projekte.ablauf.nachtragNachweisTerrain | ba6f10b8fac, contenu dans feb2f95dc9e | pas de porte à lui : « Nachtrag ohne Nachweis » donne la tâche au LN-Management ; une personne choisit la pièce |
| D2.tagesbericht.fristErledigen | 0abee84ec80 | le serveur rappelle chaque jour ouvré, la Geschäftsführung après trois jours (migration 20261224019200) |
| D5.bestaetigung.erinnerungUndRisiko | 0abee84ec80 | le serveur rappelle le lendemain de l'envoi, puis deux jours plus tard |
| D5.leitstand.vorwarnungMelden | 0abee84ec80 | le serveur prévient quatre fois par heure (migration 20261224019100) |
| D5.zwillingRegler.ablaufKontrolle | 0abee84ec80 | le serveur rappelle : porteur, remplaçant, direction |
| D5.diagnose.vorhersageFesthalten | 0abee84ec80 | une fois par jour, dès qu'une personne de la direction a l'app ouverte |
| D5.zwillingRegler.prognoseFotoMerken | 0abee84ec80 | pareil |
| D5.leitstand.wocheSichernUndLernen | 0abee84ec80 | pareil ; les semaines manquantes sont rattrapées |
| projekte.ablauf.projektDoku | 0abee84ec80 | brouillon de la semaine, après un Ja : une feuille créée ne s'efface pas |
| D5.ketten.ersatzAbgelehnt | f9366db092c | la personne suivante est proposée, après un Ja (niveau 3, tranché par COORD) |

**Reste, dit clairement :**
- Les trois lignes « une fois par jour » ne tournent pas si personne de la direction n'ouvre l'app ce jour-là.
- Contrôlé dans le code et l'historique, pas en production : ni les passages du serveur, ni les clés, ni les migrations n'ont été lus.
