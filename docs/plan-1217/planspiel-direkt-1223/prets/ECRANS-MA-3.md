# Écrans du Mitarbeiter : Anträge, Tank, Material, Nachweise (MA-3, 24.12.2026)

Comparé dans l'app montée : a638160e5ba avec les clés du 22.12. et e693a0bb127, puis h109, avec les clés de production de ce matin (liste de COORD2 ; la première liste prise était en retard de 24 clés), mêmes données inventées, 390 et 360. Cinq personnes (conducteur Sakra, Nachweis dépassé, équipe de nuit, sans Schicht, compte neuf), environ 100 écrans ouverts par le doigt.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Anträge › Leistungsnachweise, « Akzeptiert » | toutes les lignes (112 au banc) | dix lignes, le reste derrière « Alle zeigen » | commit 821cf1db41d, sans clé | **0d98beafd11**, réuni avec h109 en **8a9d5909807** : toutes les lignes, dans la boîte qui défile |
| Anträge : Kraftstoff, Urlaub, Krank, Gespräch, Sonstiger Antrag, Tausch, Vorschuss, Check-in | là | là, à la même place ; une phrase d'aide et la réponse en plus | — | rien à remettre |
| Tank et Material, sous `ma:platz_1223` | titre « Erst anfragen, dann tanken. » / « Alles im Blick. » ; explication visible | titre parti, explication fermée tout en bas | clé allumée avec h104, 8036fd18588 | **e01ed41bd90** : titre en haut, explication en bas mais ouverte |
| Tank : Neue Anfrage (cinq étapes), Meine Anfragen, détail, Konto, Woche, Archiv | là | là, même ordre ; « Ohne Anfrage getankt? », « Betrag korrigieren », « Zurückziehen » en plus | — | rien à remettre |
| Material : scan, Noch bei mir, Baustellen, Prüfung, Verlauf, Zurückbringen | là | là, même ordre ; « Verlust melden » en plus | — | rien à remettre |
| Profil › Meine Nachweise, Unterweisungen, Lohnabrechnungen, Unterschriften | là | là, mêmes boutons ; la raison en plus | — | rien à remettre |
| « Josan denkt mit » en bas | « Vorschau », deux fois la même carte | une carte, plus de geste (« Neuen Nachweis schicken ») | — | mieux, reste |

## Vu en passant, pas à moi
- MA-1, Heute : la carte « Fahrgemeinschaft: Ich komme? » (Fr., 25.12.) n'est plus là pour un conducteur dont le véhicule est bloqué (TÜV dépassé).
- MA-TELEFON : « Tutorial » n'est plus dans le menu du portrait ; « App installieren » y est venu. Dans le Profil, « Ersteinrichtung ansehen (erste Anmeldung) » s'appelle maintenant « Diese Seite erklären » : même bouton, même place, rien de perdu.

## Réponse à la liste de RECETTE (prets/ECRANS-RECETTE.md), mes lignes
- ma/material « Alles im Blick. », ma/tank « dann tanken. » : remis, voir plus haut.
- ma/material « Alles sauber zurück. » : l'écran dit maintenant « Noch nicht alles zurück. » quand il reste quelque chose ; sinon la phrase d'avant. Juste, reste.
- ma/profil « Ersteinrichtung ansehen » : même bouton, nouveau nom.
- ma/antr « Ich bin vor Ort » : le bouton est là tant que la personne ne s'est pas annoncée ; après, l'écran dit « Vor Ort gemeldet » et le jour.
