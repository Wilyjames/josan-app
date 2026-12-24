# S1 · Josan, « Warum ist … nicht planbar? » (deux défauts d'ABNAHME-3)

- Branche `c4/josan-warum-planbar-1224`, base `c4/h98-naechste-1224` @ 802bae9121a. Aucune migration, aucune lecture nouvelle.
- Clé neuve `fix:josan_planbar_frage_1224`, éteinte. `josan:zwilling_eins_1223` allumée vaut aussi. Éteinte : l'écran d'hier.

| | Avant | Avec la clé |
|---|---|---|
| « Warum ist Falk Demowski nicht planbar? » | une carte d'ordre « Im Plan schreiben » | « … nur teilweise planbar, nicht als 100 SI: SiPo-Schein (abgelaufen 19.12.2026) » |
| « Wer ist nicht planbar? » | tous les papiers expirés, « deshalb nicht planbar » | seulement les personnes bloquées et le papier qui bloque (la règle du radar) |
| Pièce médicale | jamais dite, un autre papier à la place | Geschäftsführung et Verwaltung : son nom ; Qualität : « Pflichtnachweis (abgelaufen) », sans date |
| Teamleiter, Projektmanager | carte d'ordre | « gehört nicht zu deinem Bereich », et qui peut le voir |

- Une phrase qui commence par Warum, Wer, Wann, Wie viele (six langues) ne prépare jamais un ordre. « Plane … ein », « Kannst du … einplanen? », « Quand le LN est là, dis-le-moi » restent des ordres.
- Joué : 10 tests neufs ; Josan, Smart et Verwaltung, 4827 tests, en UTC et à l'heure de Berlin ; app montée avec les clés de production chez Geschäftsführung, Qualität, Teamleiter, Projektmanager. L'app montée a montré une faute que mes tests ne voyaient pas (« alle planbar » faux, la source était un extrait) : corrigée, avec son test.
- Non joué : la pièce médicale dans l'app montée (mon monde n'en a pas qui bloque) ; elle l'est en test seulement. Un fichier de test rouge dans ce conteneur : `integration-josan-reiter-1213-browser`, le navigateur manque.
