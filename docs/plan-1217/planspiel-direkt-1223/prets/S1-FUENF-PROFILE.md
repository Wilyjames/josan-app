# S1 : les questions de Lohn, Fuhrpark, Unterkunft, Verwaltung et LN-Management

Branche `c4/smart-josan-fragen-1223` @ 8ab8518f645 (base : `c4/app-gesamt-next-1223` @ d4aa082984e ; se réunit sans conflit avec la tête d'aujourd'hui). Aucune migration, aucune clé neuve : tout est sous `josan:zwilling_eins_1223`. Droits inchangés.

## 1. Document médical : jamais nommé sans le droit
Les cartes « Was liegt bei mir? », « Was brennt? » et les questions par sorte passent dans Josan par la même garde que Z0 (`dokumente.medizinisch.select`), étendue à toutes les règles de Nachweis et aux cas du Zwilling. Sans le droit : « Vor dem Einsatz fehlt ein Pflicht-Nachweis », jamais le nom.
- Banc des quinze profils, sur chaque chemin vers la réponse (`liegt.test.js`, `profile-eigene-1223.test.js`) : seuls Administrator, Geschäftsführung et Verwaltung lisent le nom.
- App montée, quinze profils, sept questions, un document médical inventé (`scripts/smart-fragen-1223/medizin.mjs`) : aucun nom. **Limite :** la Verwaltung ne le lit pas non plus, les cas du Zwilling ne portent pas ce nom. C'est donc le banc qui prouve la garde, pas cet essai.
- `liste.js` n'est pas touché (Z0).

## 2. Cent questions posées dans l'app montée, vingt par profil
Une quarantaine étaient répondues à côté. Exemples :

| Question | Avant | Maintenant |
|---|---|---|
| Wer hat am Sonntag gearbeitet? | le dimanche qui vient | le dimanche passé |
| Wann muss der Bus 5 zum TÜV? | tous les TÜV | ce bus seul |
| Wo ist der Bus 5? | pas compris | Werkstatt, à personne ; « Wo ein Fahrzeug steht, misst die App nicht » |
| Hat jedes Team morgen ein Auto? | pas compris | demain seulement, les autres jours à part |
| Wer reist diese Woche ab? | refus « Nachweise » | 3 personnes, avec date et maison |
| Welche Miete ist noch nicht bezahlt? | pas compris | les loyers ouverts, avec le reste ; Zahlungen pas lues : « nicht gelesen » |
| Bei wem fehlt ein Nachweis? | les absences | qui n'est pas planifiable, et pourquoi |
| Welche muss ich prüfen? (LN) | pas compris | 9 Leistungsnachweise |
| Von wem fehlt der LN? | refus « Abwesenheiten » | les LN qui manquent, avec la personne |
| **Wen muss ich erinnern? / Was wurde schon verschickt?** | **Josan préparait un message** (« Ja, ausführen » ou « Entwurf ») | une question ne prépare plus jamais rien |
| Was verdient …? | « Marge eines Auftrags » | « Was eine Person verdient, sage ich nicht. » |

Sept questions neuves au catalogue : plan-f12, pers-f10, pers-f11, ln-f7, fz-f8, unt-f8, unt-f9, et des réponses plus justes pour les anciennes.

## 3. Material pendant la Vertretung de Fuhrpark
Sa Lage montre le TÜV : Josan le dit (2 véhicules). Sa Lage ne montre pas les voitures libres : refus, comme hier. Lohn, sans Vertretung : refus.

## 4. Trouvé en regardant les images
Au téléphone, la réponse du jumeau arrivait sous le bord de l'écran (860 à 1359 pixels trop bas). La question est maintenant en haut (171 à 181).

## Reste
- « Welche Spesen sind offen? » donne encore un aperçu général ; « Welche Verträge laufen aus? » chez Verwaltung donne les documents, pas les contrats de travail ; « Welche Post ist noch offen? » donne le Baustellen-Postfach ; « Wer hat Geburtstag? » : dit honnêtement qu'il ne sait pas.
- « Welche Dokumente muss ich prüfen? » : chez Verwaltung, un document périmé et jamais vérifié compte ; la ville le range chez les périmés. La réponse le dit.

## Tests
3688 verts en UTC et à Berlin (Josan, assistant, planspielFassung, catalogue). 1 rouge, le même sans mes changements : `kern-seite.test.js` attend 42 clés, il y en a 38. Dans `src/__tests__`, 11 autres rouges, les mêmes sans mes changements ; cette série s'est arrêtée avant la fin (mémoire) : **la série entière n'est pas jouée**. Vu à 360, 768 et 1440 sombre ; pas chaque question à chaque taille.
Images : `compte4/captures/zwilling-1223/S1-tuev-vertretung-360`, `S1-ln-pruefen-360`, `S1-auszug-768`, `S1-auszug-1440-dunkel`.
