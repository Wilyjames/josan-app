# App du Mitarbeiter, Team, Chat et Profil : ce qui avait disparu (MA-TELEFON, 24.12.)

**Résultat : une ligne cachée et un nom changé, tous deux remis (c4/ma-tutorial-zurueck-1224 @ 5661b96ba88).** « Tutorial » dans le menu du portrait m'avait échappé : je n'avais pas ouvert ce menu, MA-3 l'a vu. Rien d'autre n'a disparu. Une chose est descendue de 54 px (Team), COORD4 la laisse.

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
| Profil › « Ersteinrichtung ansehen (erste Anmeldung) » | ouvre l'explication en 7 étapes | s'appelait « Diese Seite erklären » | nom changé (MA-3, a14846c274f) | **remis**, 5661b96ba88 |
| Menu du portrait › « Tutorial » | sous « Profil », ouvre l'explication de la page | cachée par une règle de feuille | une seule entrée, décision du 23.12. 15:11 (MA-3, 5895fe61d2e) | **remis**, 5661b96ba88 |

## Les trois cas qui manquaient (24.12., à 360, avant et après)
| Cas | Écrans | Résultat |
|---|---|---|
| Mitarbeiter non Sakra (325 BÜP) | les 8 pages | Team, Chat, Profil : tout est là. Seuls des textes ont changé. |
| Compte sans fiche, et compte dont la fiche n'existe plus | les 8 adresses | avant : « Kein Mitarbeiter-Datensatz » ; aujourd'hui : « Deine Akte fehlt noch. Bitte melde dich im Büro. », le mot de passe en plus, « Abmelden » toujours là. Rien de cassé. |
| Mode sombre | les 8 pages | tout se lit ; aucun texte mesuré sous 4,5 pour 1 (les textes posés sur un dégradé sont regardés à l'œil). |

Trouvé en passant, déjà vrai le 22.12. : en clair, les initiales dans le rond violet de Plan avaient 4,15 pour 1 ; corrigé, 4,75 (c4/ma-initialen-1224).
**Pas vu** : 1440, un vrai téléphone, Safari. Les 10 Abteilungen seulement à 390, contre le 22.12.
Captures : `docs/plan-1217/compte4/captures/ma-telefon-ecrans-1224/` (à gauche le 22.12., à droite aujourd'hui).
