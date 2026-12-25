# 20 FAÇONS DE DIRE CHAQUE AUFTRAG (S5, 25.12.2026)

503 Aufträge × 20 = 10060 phrases, écrites par des rédacteurs qui n'ont pas vu le code : courtes, parlées, dialecte, fautes, sans le nom de la chose, peu d'allemand, deux demandes, donnée manquante. Noms inventés.
Phrases : `src/__tests__/wily-1224/redeweisen1225/<fichier>.tsv` sur `c4/wily-suite-1224` (id, genre, phrase, ce que la carte doit porter).
Ratés par fichier, avec ce que Wily fait aujourd'hui : dossier `redeweisen-1225/` à côté.

## Compte de départ (base zug53)

| Fenêtre | Fichier | Aufträge | Justes / dites, lecteur éteint | Autre carte | Justes / dites, lecteur allumé | Autre carte |
|---|---|---|---|---|---|---|
| A1 | A1a.tsv | 28 | 125 / 560 | 46 | 221 / 560 | 49 |
| A1 | A1b.tsv | 29 | 122 / 580 | 66 | 212 / 580 | 70 |
| A4 | A4a.tsv | 36 | 74 / 720 | 47 | 122 / 720 | 58 |
| A4 | A4b.tsv | 36 | 121 / 720 | 42 | 247 / 720 | 42 |
| A6 | A6.tsv | 48 | 230 / 960 | 97 | 344 / 960 | 99 |
| K7 | K7a.tsv | 42 | 115 / 840 | 57 | 220 / 840 | 59 |
| K7 | K7b.tsv | 42 | 105 / 840 | 29 | 299 / 840 | 25 |
| MA-3 | MA-3a.tsv | 32 | 229 / 640 | 81 | 315 / 640 | 66 |
| MA-3 | MA-3b.tsv | 28 | 206 / 560 | 53 | 263 / 560 | 48 |
| SMART-1 | SMART-1.tsv | 49 | 102 / 980 | 79 | 161 / 980 | 89 |
| Z1 | Z1a.tsv | 47 | 215 / 940 | 68 | 325 / 940 | 65 |
| Z1 | Z1b.tsv | 46 | 242 / 920 | 63 | 326 / 920 | 63 |
| Z2 | Z2.tsv | 40 | 85 / 800 | 47 | 161 / 800 | 48 |
| **Tout** | | 503 | **1971 / 10060** (19 %) | 775 | **3216 / 10060** (31 %) | 781 |

- « Juste » : la bonne carte, ou une question dont un bouton mène à la bonne carte. Les valeurs sont contrôlées depuis le soir du 25.12., voir plus bas.
- « Autre carte » : une carte qui écrirait autre chose. C'est à réparer en premier. Chez les Mitarbeiter, une phrase partie en message au bureau est comptée à part (« weiter »).
- Jugé dans l'essai, pas dans l'app montée.

## Contrôle des valeurs, 25.12. au soir (c4/wily-suite-1224 @ 0deee85c7a8, lecteur éteint)
L'essai lit maintenant la carte finie, avec la garde de l'app, et regarde si la personne, la Baustelle, la voiture et le jour seul y sont. **Pas contrôlé : heures, montants, quantités, périodes.**

| Fichier | Justes / dites | Autre carte, écrirait | Autre carte, arrêtée par la garde | Bonne carte, retenue par la garde | Bonne carte, une donnée manque |
|---|---|---|---|---|---|
| A1a | 149 / 560 | 45 | 2 | 1 | 11 |
| A1b | 120 / 580 | 66 | 4 | 1 | 6 |
| A4a | 74 / 720 | 43 | 5 | 0 | 2 |
| A4b | 121 / 720 | 34 | 9 | 1 | 7 |
| A6 | 225 / 960 | 87 | 10 | 5 | 6 |
| K7a | 118 / 840 | 50 | 7 | 2 | 1 |
| K7b | 101 / 840 | 23 | 5 | 0 | 0 |
| MA-3a | 230 / 640 | 69 | 12 | 3 | 3 |
| MA-3b | 202 / 560 | 45 | 8 | 7 | 5 |
| SMART-1 | 102 / 980 | 60 | 19 | 2 | 4 |
| Z1a | 213 / 940 | 64 | 2 | 7 | 1 |
| Z1b | 242 / 920 | 58 | 7 | 3 | 4 |
| Z2 | 86 / 800 | 36 | 10 | 2 | 4 |
| **Tout** | **1983 / 10060** | 680 | 100 | 34 | 54 |

- Au premier contrôle, 121 bonnes cartes perdaient une donnée. Les 54 qui restent sont à la fin de chaque fichier ; ce contrôle est plus sévère que le premier (il lit aussi ce que la carte demande).
- La garde demande au lieu d'écrire : ce qu'elle retient n'est pas compté juste.

## Rejouer
`WILY_REDEWEISEN=an NUR=Z1a BERICHT=/tmp/z1a.md npx vitest run src/__tests__/wily-1224/redeweisen-1225.test.js` (2 à 4 minutes par fichier ; `LESER=an` : avec le lecteur). Sans `WILY_REDEWEISEN=an`, il n'arrête aucun train.

## Phrases douteuses
Les rédacteurs ont signalé des cartes que personne ne distingue (Ersatz / « kann nicht », Uhrzeit d'une personne / d'une équipe, etc.) : l'essai accepte l'une pour l'autre (`NACHBARN` dans le fichier). Une phrase fausse ou ambiguë : dites-le-moi, je la change. Pour les Aufträge qui n'ont besoin d'aucune donnée, les lignes « fehlt » sont forcées.

## Examen à l'aveugle
Trois phrases de plus par Auftrag (1509) sont à part, pour Z0 seul : `wily-examen/S5-GEHEIM-1225.tar.gz.b64`. Personne d'autre ne l'ouvre.
