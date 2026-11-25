# Étape 2 : lots de M8.ersatz-m3 (préparé 13:13Z, lecture seule)

Prérequis : l'étape 1 est posée (tête f9f1e7c698), D1 (200000) comprise. Toutes les clés restent AUS.

## Migrations, dans l'ordre (md5 sur 12 caractères)
| Ordre | Migration | md5 | inverse | Branche source | Votes |
|---|---|---|---|---|---|
| 1 | 20261125260000_tagesbericht_auftrag | d819683cf274 | 9ee522feed9d | ersatz/tb-g1-auftrag-r4 @58e5c41ec4 | **TB.2 à revoir** : son vote portait sur 55ef6fb44fc5, et R-c voie 1 a retiré erstellt_von |
| 2 | 20261125270000_tagesbericht_ablauf | 7b62e41ac14f | 72c3b19cd72d | ersatz/tb-g2-ablauf-r5 @eec1f9970e | M3 OUI (nmpr) ; M8 OUI (1sdd) ; levée TB.2 attendue |
| 3 | 20261125340000_tagesbericht_auftrag_auskunft | 11ddf0b05c85 | 03822567be69 | g1-r4 | TB.2 OUI s.r. (kgor) ; R2 Meine Daten livrée @58e5c41ec4 |
| 4 | 20261125350000_tagesbericht_auskunft_vorschlag | ef2b73bb59c3 | 05a6ed778da3 | ersatz/tb-f2-auskunft @44ed9b829c | M3 OUI, R-a levée |
| 5 | 20261125360000_tagesbericht_purge_zielgespraech | dc6fd7e8eb82 | ac10cc4c7464 | ersatz/tb-purge-e4-g1 @6614bb8ba4 | M3 OUI, R-a/b/c levées ; vote DELETE M8 OUI |
| 6 | 20261125370000_tagesbericht_purge_auftrag_empfang | f3b31672be29 | 2d9f915b7204 | purge @6614bb8ba4 | idem ; NIT : commentaire l.17 périmé |
| 7 | 20261125380000_tagesbericht_auskunft_zielgespraech | 11119bd4bbed | aef620e19ff4 | ersatz/tb-e4-auskunft @6aa0926503 | M3 OUI (68zi) |

Retour : appliquer les inverses dans l'ordre exactement inverse (7 → 1). L'inverse de 270000, ou la clé ablauf AUS, passe AVANT l'inverse de D1.

## Client seul (pas de migration)
- F3/F4 r5 : ersatz/tb-f3f4-josan-diktat-r5 @c299e7decb. CMP-PAIE de M3 : OUI (oxn3).
- G1 écran r4 et Meine Daten : dans g1-r4 @58e5c41ec4.
- G2 écran r5 : dans g2-r5 @eec1f9970e.

## Branche à intégrer
La tête la plus complète pour les migrations est e4-auskunft @6aa0926503, qui contient 260000, 340000, 350000, 360000, 370000 et 380000. Il faut y ajouter :
- g1-r4, pour l'écran G1 et Meine Daten ;
- g2-r5 ;
- f3f4-r5.

## Points de fusion pour l'intégrateur
- Fiche aufbewahrung : à fusionner avec A+3 (pensive-fermat) et D4 (tagesbericht-uebergabe.md).
- Commentaire 260000:138 et 370000:17 ; fiche R-c en français.
- VERTRAG-STUFE-A : décrire les sections vorschlag et zielgespraeche.
- Meine Daten : reporter la section Aufträge dans MeineDatenStufen.
- Listes `ohne` : remettre 260000 et 270000 dans les bancs une fois D1 dans les migrations.
