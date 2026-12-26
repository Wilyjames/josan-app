# Schalter `ma:nachweis_zur_anfrage_1226` — ZWILLING-SMART-4, 26.12.2026

## Pourquoi
La Verwaltung demande un « SAKRA-Schein (Übung) ». Le Mitarbeiter dépose « Sakra Schein 2027 ». Quand la Verwaltung reprend la pièce, l'app créait un type de document neuf à ce nom : la demande restait ouverte, la carte restait rouge, et la Schicht restait sans Nachweis valable, alors que le papier était là.

## Schalter
- `app_config.read_from["ma:nachweis_zur_anfrage_1226"] = "an"` → EIN. Absent ou autre valeur → AUS : comme avant.

## Ce que EIN change
- Téléphone, Profil › Meine Nachweise : la carte « Dokument angefordert » a un bouton « Hochladen: SAKRA-Schein (Übung) ». Il écrit le nom et ouvre le choix du fichier.
- Un nom qui ne vise qu'UNE demande ouverte (même nom, ou un mot en commun) porte le type de cette demande (`typId` dans l'entrée de `state:qualis`). Deux possibles, ou aucun : comme avant.
- Une fois déposé : « … : hochgeladen. Die Verwaltung prüft es, du musst nichts mehr tun. » à la place de la carte rouge.
- Verwaltung, Dokumente & Befähigungen : tout en haut, « Eingereichte Nachweise » de toutes les personnes, avec le nom. Avant, il fallait ouvrir le dossier de la bonne personne pour les voir. Seulement pour qui a le droit de les reprendre.
- Verwaltung, « Eingereichte Nachweise » › « übernehmen » : la pièce prend le type demandé, la demande se ferme (`verwaltung:anforderung_erledigt_1121`).

## Règles
- Un type médical n'est jamais nommé ni deviné. Aucun droit neuf, aucune migration.
- Rien n'est accepté tout seul : la pièce entre « noch nicht kontrolliert », la Verwaltung contrôle.

## Aussi, sans clé
Le nom du papier n'est plus écrit deux fois sur la carte. Wily ne dit plus qu'un Nachweis échu interdit le travail : seulement si la Sperre est allumée.

## Banc
`src/modules/verwaltung/__tests__/nachweis-zur-anfrage-1226.test.js` ; dans l'app construite : `scripts/ma-nachweise-1223/kette-1226.mjs`. Retour : retirer la valeur.
