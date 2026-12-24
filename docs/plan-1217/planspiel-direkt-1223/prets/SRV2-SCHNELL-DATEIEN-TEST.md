# Lire les fichiers dans le stockage : l'essai en base de TEST
SRV2-SCHNELL, 24.12.2026. Seulement la base de test. La production garde `dateien_file` = `dual`. Rien n'est effacé : la base garde chaque fichier.

## À faire d'abord : le lot « stockage muet »
Branche `c4/lot-stockage-muet-1224` (app seule, sans migration). **Ne pas allumer `storage` sans lui.**
Le défaut : quand le stockage refuse ou tombe, l'app lit la base. Mais quand il ne répond pas du tout, elle attendait 30 s puis affichait une erreur, sans relire la base. L'enregistrement a un défaut voisin, aussi en `dual`, donc en production : le fichier est dans la base, mais l'app attend 30 s, le garde « en attente » sur l'appareil et le renvoie sans fin.
Avec le lot : la lecture passe à la base après 5 à 6 s de silence, puis directement pendant une minute ; l'enregistrement attend 10 s au plus et le dépôt est refait plus tard.

## Les pas (COORD2)
| # | Pas | Attendu |
|---|---|---|
| 1 | `SRV2-SCHNELL-sonde-dateien.sql` en base de test (transaction « read only ») ; résultat dans `SRV2-SCHNELL-sonde-dateien-test.txt` | aucun « UNGLEICH », aucun « FEHLER », « ohne objekt » à 0 |
| 2 | Le lot en ligne dans l'app de test | |
| 3 | Depuis la branche du lot : `node scripts/w4-storage/retest-dual.mjs --ref <base de test> --modus storage --konten <comptes de test>` | tout vert ; il n'accepte que la base de test |
| 4 | Clé `dateien_file` = `storage`, base de test seulement (Edge Function `konfig`) | relue `storage` |
| 5 | Pas 1 et 3 encore une fois, puis `select public.kv_dateien_paritaet()` | comme avant ; 0 écart |
| 6 | Dans l'app de test, ouvrir un fichier de chaque sorte (tableau dessous) | il s'ouvre |
| Retour | Clé `dateien_file` = `dual` | effet immédiat |

Le pas 3 écrit un petit fichier d'essai par profil dans la base de test, puis le vide. L'objet vidé reste dans le stockage.

## Pas 6 : une sorte, un profil qui doit voir, un profil qui ne doit pas voir
| Sorte | Où l'ouvrir | Doit voir | Ne doit pas voir |
|---|---|---|---|
| LN | Leistungsnachweise | direction | un Mitarbeiter non concerné |
| Tankbeleg | Kraftstoff | direction, le Mitarbeiter lui-même | un autre Mitarbeiter |
| Krankmeldung | Anträge | qui la voit aujourd'hui | qui ne la voit pas aujourd'hui, et un autre Mitarbeiter |
| Photo | Material ou LN, avec plusieurs vignettes | direction | un autre Mitarbeiter |
| PDF de paie | Lohn | qui la voit aujourd'hui | un autre Mitarbeiter, un profil sans droit Lohn |

Les droits ne changent pas : le stockage pose la même question que la base (`app_state_lesbar`). Le pas 1 le compare, profil par profil.
`dateien_foto` reste comme elle est : les clés `foto:` ne sont pas touchées par cet essai.

**Stockage muet :** le pas 3 l'essaie avec chaque profil qui peut écrire (« Speicher stumm » doit rendre la valeur « aus der Basis »). Aucune panne n'est provoquée.

## Pas encore prouvé
- Rien n'a tourné contre la vraie base de test : je n'y ai pas accès.
- Ce qu'un téléphone lent gagne ou perd à l'ouverture d'un gros fichier.
