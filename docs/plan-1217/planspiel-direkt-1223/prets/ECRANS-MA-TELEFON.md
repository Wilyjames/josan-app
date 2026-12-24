# App du Mitarbeiter, Team, Chat et Profil : ce qui avait disparu (MA-TELEFON, 24.12.)

**Résultat : rien n'a disparu, rien n'est replié, rien n'est vide.** Une chose est descendue de 54 px (Team). Aucune réparation à poser.

AVANT : a638160e5ba, clés `_schluessel-prod.json` (22.12., 08:16). AUJOURD'HUI : e693a0bb127, clés de COMPTE-CLES-1224 en plus. Même base inventée, même Mitarbeiter (Sakra), même heure.
Comparé : chaque texte, titre et bouton visible, un par un, avec le nombre de fois. À 390 et 360 ; à 390 aussi avec 5dbcd8167ea (21.12.) et ccb6a8debbd (14.12.), et avec un an de données pour Team, Für dich, Archiviert, deux chats et Profil.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Team › Chats | la liste commence sous la carte du jour | 54 px plus bas, visible dès l'ouverture | « Schnell melden » (Krank, Unfall, Panne, Tausch, Vorschuss) posé au-dessus, 53d37a35920 (MA-3) | laissé, à trancher par COORD4 |
| Team › Abteilungen | « Direkt an die Abteilung » sous chaque nom | à quoi sert l'Abteilung | texte changé | rien à faire |
| Team › carte du jour | « Ich bin da » | « Vor Ort gemeldet », déjà annoncé | l'état se lit | rien à faire |
| Team › Für dich | « Alles erledigt · Nichts offen für dich. » | « Alles erledigt im Team · Deine Schichten bestätigst du im Plan. » | texte changé | rien à faire |
| Archiviert, chat d'une Baustelle, Disposition, Sakra-Kanal, Alle Mitarbeiter, les 10 Abteilungen, menu du chat, nouvelle discussion, Antrag | | tout est là ; « Vollbild » en plus dans le menu | | rien à faire |
| Profil, 16 blocs | titres en capitales | mêmes blocs, même ordre, titres normaux | css:v2_titel_normal_ma_1222 | rien à faire |
| Profil › « Ersteinrichtung ansehen » | ouvre l'explication en 7 étapes | s'appelle « Diese Seite erklären », ouvre la même explication | nom changé (MA-3) | rien à faire |

**Pas vu** : un Mitarbeiter qui n'est pas Sakra, un compte sans fiche, le mode sombre, 1440, un vrai téléphone, Safari. Les 10 Abteilungen seulement à 390, contre le 22.12.
Captures : `docs/plan-1217/compte4/captures/ma-telefon-ecrans-1224/` (à gauche le 22.12., à droite aujourd'hui).
