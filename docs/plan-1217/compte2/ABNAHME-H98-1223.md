# h98 dd54a2380d2 : « Mein digitaler Zwilling » · 23.12.2026, 18:40
App montée et base d'essai, données inventées, cartes de clés de la production, clé `zwilling:nach_planspiel_1223` allumée. 360 × 780, 390 et 1440.

**Verdict : PAS BON, deux points bloquants.**

## Ce qui bloque
1. **Mitarbeiter.** Il ouvre l'app sur « Plan », puis « Mein digitaler Zwilling » : « Deine Aufgaben werden gelesen … » reste, encore après 40 s. Hier, la même page lui montrait trois choses à faire (deux Schichten à confirmer, une Ist-Zeit). Cause lue dans le code : `mein/MaSeiteTor.jsx` prend la liste que l'écran « Heute » a rangée (`useBeiDirStand`), et ne la calcule pas. Personne n'est passé par « Heute » : rien n'arrive, et la phrase est fausse. Après « Heute » : pas vérifié.
2. **« Entscheidungen » de la Geschäftsführung**, dans la même page : c'est l'ancien formulaire (« Dossier mit Optionen speichern », « Option 1 », « Lokale Auswirkung », « Art nicht festgelegt »), suivi d'une longue liste de mots techniques. Aucune décision à prendre n'y est nommée.

## À corriger, petit
3. Pour le Chef, le cas de demain 07:00 vient après cinq cartes, sous « Eilig bei anderen ». Il doit passer avant « Das siehst du mit ».
4. « eine 200 HELFER fällt aus », « eine 100 SI fehlt » : écrire « Helfer », « Sicherungsposten ».
5. Le nombre ne tient pas : « Alle ansehen » dit 28 puis 161 (Einsatzleitung), 170 puis 175 (Geschäftsführung). Le Leitwerk en compte 18 pour la Geschäftsführung.
6. « Bis: 18.12.2026 », « Bis: 21.12.2026 » pour des dates passées : « Überfällig seit ».
7. « Zurück » depuis le Wochenplan ouvert sur une Baustelle : il faut deux retours. Après « Antrag öffnen » (Einsatzleitung), « Nachtrag prüfen » et « Nachweis öffnen » (Geschäftsführung), on revient sur la page, pas à la carte.
8. « Bus 5 Panne … Deine Aufgabe als Einsatzleitung » ouvre un écran « Nur-Lese-Zugriff ».
9. « RE-Haken (Rechnungsfreigabe) des Tages setzen » (LN) : mot de métier.

## Ce qui est bon
- Le build passe, et les cas calculés de la semaine arrivent (c'étaient les deux points de c22b3c0af98).
- Chaque carte : quoi, « Sonst », la date quand il y en a une, un bouton. Aucun « undefined », aucun débordement, plus rien de « Deine Schritte nach Profil » ni « trägst du … Schritte ».
- 20 boutons touchés (Einsatzleitung 10, Geschäftsführung 10) : chacun ouvre la bonne chose, aucune page blanche.
- Einsatzleitung sur cette tête ; Fuhrpark, Lohn et LN sur les têtes juste avant, avec la correction : clairs.
- Zwilling-Steuerung (Administrator) : s'ouvre, phrases simples.
- « Alle Funktionen und Abläufe » : s'ouvre et montre l'ancien contenu.
- Clé éteinte (Einsatzleitung, Mitarbeiter) : les anciens écrans reviennent. Pas comparé ligne à ligne avec h97d.

## Pas vu
Les neuf autres profils du bureau un par un ; l'écran neuf « Entscheidungen » par son menu ; l'écran neuf « Abläufe » ; le reste des boutons de la Geschäftsführung ; le vrai téléphone.

Images : `h98-bilder-1223/`. Rejouer : c2/direkt-abnahme-1223, `mein-zwilling.mjs`, `mz-knoepfe.mjs`, `schirme.mjs`, `kons.mjs`.

# Reprise : ce que la réception laisse ouvert
| Sujet | État |
|---|---|
| h97d 78127e36b35 (production) | BON : bandeau, 135 places ; première ouverture 7,9 s, pas plus rapide qu'avant sur ma machine |
| Boutons du Leitwerk | Geschäftsführung 934 et Einsatzleitung 849 à 1440 : 0 mort (h97c). Pas rejoué sur h97d, ni les autres profils, ni 390 |
| Zusage et Absage en direct | vu sur h96k, pas sur la nouvelle page |
| Droits, c2/rollen16-1223 | 48027e975cd BON ; délai « gilt sofort » à remesurer ; f188ef9811e (texte) pas vu |
| c2/stufe4-1223 | aabbf41e7be : 147700, 147800, 147900 BON (40 sur 42) ; pas jugé : raison d'une Absage à l'écran, TÜV, e2fbae40ca0 |
| Page : 4563401a8c6 | BON. ac0f86ce2f6 (« Der beste Plan ») : pas vu dans l'app |
| C2-SIM-FREI | fa20c82a449, 1ddd585c817, aee850bf1a9, 12a5842fd67, 98e36b234f2 : pas jugés |
| « Mein digitaler Zwilling » dans la barre de gauche | ne faisait rien depuis la ville (h97c) ; pas revu |
| 18 lignes « APP » du plan | à C2-SPERRE, pas jugées ici |
